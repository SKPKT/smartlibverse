import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {stations,approach,floorY} from '../library/discovery/stations.mjs';

const base=new URL(process.env.BASE_URL||'http://127.0.0.1:4192/smartlibverse/');
const url=new URL('library/discovery/',base).href;
const browser=await chromium.launch();
try {
 for(const width of [640,720,780,800]){
  const heights=width===800?[360,400]:[360];
  for(const height of heights){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:3,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.url().startsWith(base.origin)&&r.status()>=400)errors.push(r.url());});
   // Observe actual draw calls in this isolated browser, including the decoded asset and live camera.
   await page.addInitScript(()=>{
    window.framesDrawn={};const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
     if(this.canvas.id==='hall'&&image.src){
      const key=image.src.split('/').pop(),mat=this.getTransform();
      const [x,y,w,h]=args.slice(-4),ratio=this.canvas.clientWidth/this.canvas.width;
      window.framesDrawn[key]={x:(x*mat.a+mat.e)*ratio,y:(y*mat.d+mat.f)*ratio,
       w:w*mat.a*ratio,h:h*mat.d*ratio,sx:mat.a,sy:mat.d,top:mat.f};
     }
     return draw.call(this,image,...args);
    };
   });
   await page.goto(url);await page.locator('#full').click();
   const full=async()=>{await page.waitForFunction(()=>document.fullscreenElement&&document.querySelector('#hall').clientWidth===innerWidth&&document.querySelector('#hall').clientHeight===innerHeight);};
   await full();
   await page.waitForFunction(()=>Object.keys(window.framesDrawn).length===8);
   const scene=await page.evaluate(()=>window.framesDrawn['hall-background.png']);
   assert(Math.abs(scene.sx/scene.sy-1)<.002);
   assert(scene.x<=.01&&scene.y<=.01&&scene.w+scene.x>=width-.01&&scene.h+scene.y>=height-.01);
   for(const s of stations){
    const target=await page.evaluate(key=>{
     const art=window.framesDrawn[key];
     return {unobstructed:document.elementFromPoint(art.x+art.w/2,art.y+art.h/2)?.id==='hall',...art};
    },s.art+'.png');
    assert(target.unobstructed,s.name+' is behind the HUD');
    assert(target.x>=-1&&target.x+target.w<=width+1,s.name+' clipped at starting position');
   }
   for(const id of ['#stick','#interact','#full','#stations-open','header nav a']){
    const r=await page.locator(id).boundingBox();assert(r&&r.width>=44&&r.height>=44&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,id);
   }
   await page.locator('#stations-open').click();assert.equal(await page.locator('#station-picker [data-id]').count(),6);
   await page.locator('#station-picker [data-id="science-quest"]').click();await page.locator('#station-info[open]').waitFor();
   await page.locator('#station-info button').click();await page.locator('#picker-close').click();
   if(width===800&&height===360){
    const rotation=await context.newCDPSession(page);
    for(const [w,h] of [[360,800],[width,height]]){
     await rotation.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,screenWidth:w,screenHeight:h,mobile:true,deviceScaleFactor:3,screenOrientation:{type:w>h?'landscapePrimary':'portraitPrimary',angle:w>h?90:0}});
     await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h]);await full();
    }

    const prior=await page.evaluate(()=>window.framesDrawn['hall-background.png'].x);
    const stick=await page.locator('#stick').boundingBox();
    const cdp=await context.newCDPSession(page),cx=stick.x+stick.width/2,cy=stick.y+stick.height/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+20,y:cy}]});
    await page.waitForFunction(x=>Math.abs(window.framesDrawn['hall-background.png'].x-x)>3,prior);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
   }
   if(width===800){
    // On both physical-pixel equivalents, walk to each painted object and use its real interaction.
    for(const station of stations){
     await page.waitForFunction(k=>window.framesDrawn[k]?.w>0,station.art+'.png');
     const sprite=await page.evaluate(k=>window.framesDrawn[k],station.art+'.png');
     await page.touchscreen.tap(sprite.x+sprite.w/2,sprite.y+sprite.h*.52);
     await page.waitForFunction(name=>document.querySelector('#hint').textContent.startsWith(name+' ·'),station.name);
     // Wait for the final assisted step before the next input.
     await page.waitForFunction(({x,y})=>{
       const avatar=Object.entries(window.framesDrawn).find(([k])=>k.startsWith('avatar_'))?.[1],bg=window.framesDrawn['hall-background.png'];
       return avatar&&Math.abs(avatar.x+avatar.w/2-(bg.x+x*bg.w/1000))<2&&Math.abs(avatar.y+avatar.h*405/420-(bg.y+y*bg.w/1000))<2;
     },{x:approach(station).x,y:floorY(approach(station).y)});
     await page.locator('#interact').click();
     if(station.href){
      await page.waitForURL(new URL(station.href,url).href);
      await page.goto(url);await page.locator('#full').click();await full();
     }else{
      assert.equal(await page.locator('#station-info[open] h2').textContent(),station.name);await page.locator('#station-info button').click();
     }
    }
   }
   await page.locator('#full').click();await page.waitForFunction(()=>!document.fullscreenElement&&!document.documentElement.classList.contains('immersive'));
   assert.equal(await page.locator('#station-list [data-id]').count(),6);
   await page.getByRole('link',{name:'Kembali ke Plaza'}).click();await page.waitForURL(base.href);
   assert.deepEqual(errors,[]);await context.close();console.log('PASS immersive',width,height);
  }
 }
 const page=await browser.newPage({viewport:{width:800,height:360},hasTouch:true});
 await page.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new DOMException('Denied','NotAllowedError'));});
 await page.goto(url);await page.locator('#full').click();
 await page.waitForFunction(()=>!document.fullscreenElement&&document.documentElement.classList.contains('immersive'));
 await page.locator('#stations-open').click();await page.keyboard.press('Escape');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.documentElement.classList.contains('immersive'));
 await page.close();console.log('PASS denied fullscreen and keyboard return');
}finally{await browser.close();}
