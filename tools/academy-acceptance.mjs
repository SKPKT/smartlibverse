import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {stations,floorY} from '../library/discovery/stations.mjs';
import {fresh} from '../js/state.mjs';

const base=new URL(process.env.BASE_URL||'http://127.0.0.1:4192/smartlibverse/');
const out='docs/academy-preview';
await mkdir(out,{recursive:true});
const browser=await chromium.launch(),issues=[];
try{
 for(const [width,height] of [[360,800],[800,360],[1280,720]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000});
  await context.route('https://fonts.**',r=>r.abort());
  const page=await context.newPage();
  page.on('pageerror',e=>issues.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base.origin)&&r.status()>=400)issues.push(r.url());});
  await page.goto(new URL('library/discovery/',base).href);
  await page.evaluate(save=>{save.profile.avatar='perempuan';localStorage.setItem('smartlibverse_demo_v1',JSON.stringify(save));},fresh());
  await page.reload();await page.waitForLoadState('networkidle');
  const hall=page.locator('#hall'), box=await hall.boundingBox();
  assert(Math.abs(box.width/box.height-1672/941)<.016,JSON.stringify(box));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await page.locator('#materials > *').count(),6);
  await page.screenshot({path:out+'/hall-'+width+'.jpg',quality:83,fullPage:true});
  await page.getByRole('button',{name:'Skrin penuh',exact:true}).click();
  await page.waitForFunction(()=>!!document.fullscreenElement);
  await page.getByRole('button',{name:'Keluar skrin penuh'}).click();
  const pos=await hall.boundingBox();
  const s=stations.find(s=>s.id==='science-quest');
  const x=pos.x+pos.width*s.x/1000,y=pos.y+pos.height*(floorY(s.y)-s.size*.45)/(1000*941/1672);
  if(width<1000)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  await page.waitForFunction(()=>document.querySelector('#hint').textContent==='Sains · Tekan Interaksi');
  await page.getByRole('button',{name:'Interaksi',exact:true}).click();await page.getByRole('dialog').waitFor();
  assert.equal(await page.locator('#station-info h2').textContent(),'Sains');await page.keyboard.press('Escape');
  for(const s of stations.filter(s=>!s.href)){
   const entry=page.locator('[data-id="'+s.id+'"]');await entry.click();assert.equal(await page.locator('#station-info h2').textContent(),s.name);
   await page.getByRole('button',{name:'Tutup'}).click();
  }
  const before=await page.evaluate(()=>localStorage.getItem('smartlibverse_demo_v1'));
  await page.locator('[data-id="alphabet-quest"]').click();
  const child=page.frameLocator('#game');await child.locator('#bookMenu').click();
  await child.locator('[data-page="3"]').last().click();
  await page.waitForFunction(()=>document.querySelector('#game').src.includes('halaman-3'));
  if(width===800){await child.locator('#fullscreenBtn').click();await page.waitForFunction(()=>!!document.fullscreenElement);}
  await child.locator('#bookMenu').click();await child.getByRole('link',{name:'Kembali ke SMARTLIB Academy'}).click();
  await page.locator('[data-id="alphabet-quest"]').click();await page.waitForFunction(()=>document.querySelector('#game').src.includes('halaman-3'));
  await child.locator('#bookMenu').click();await child.getByRole('link',{name:'Kembali ke Plaza'}).click();
  await page.waitForURL(base.href);assert.equal(await page.evaluate(()=>localStorage.getItem('smartlibverse_demo_v1')),before);
  await page.goto(new URL('library/discovery/',base).href);
  await page.getByRole('link',{name:/Knowledge Garden/}).click();await page.waitForFunction(()=>document.getElementById('zone-name')?.textContent==='Taman Ilmu');
  if(width===800){await page.locator('#game-fullscreen-toggle').click();await page.waitForFunction(()=>!!document.fullscreenElement);}
  await page.locator('#map-button').click();await page.getByRole('dialog').getByRole('button',{name:'Kembali ke SMARTLIB Academy'}).click();
  await page.waitForURL('**/library/discovery/');await page.getByRole('link',{name:/Knowledge Garden/}).click();await page.waitForURL('**/world/index.html?zone=garden');await page.waitForFunction(()=>document.getElementById('zone-name')?.textContent==='Taman Ilmu');await page.locator('#map-button').click();await page.getByRole('dialog').getByRole('button',{name:'Kembali ke Plaza'}).click();
  await page.waitForURL(base.href);
  if(width===1280){await page.waitForLoadState('networkidle');await page.locator('#world').screenshot({path:out+'/plaza.jpg',quality:85});}
  console.log('PASS Academy',width,height);await context.close();
 }
 const ctx=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true});
 const p=await ctx.newPage();await p.goto(base.href);await p.waitForFunction(()=>!!window.SMARTLIBverseQA);
 await p.locator('#movementMode').click();
 for(const [x,y,title,ids] of [[549,600,'Portal Cerita',['library','story']],[840,605,'Portal Penemuan',['academy','secret']],[1125,605,'Portal Cabaran',['edu','trophy']]]){
   for(const input of ['keyboard','joystick','tap']){
     await p.evaluate(([x,y])=>window.SMARTLIBverseQA.setPosition(x,y+50),[x,y]);
     await p.locator('#world').focus();
     if(input==='tap'){
       await p.locator('#world').scrollIntoViewIfNeeded();
       const anchor=await p.evaluate(x=>window.SMARTLIBverseQA.project(x,407),x);
       await p.touchscreen.tap(anchor.x,anchor.y);
     }else{
       if(input==='keyboard'){
         await p.keyboard.down('ArrowUp');await p.waitForFunction(y=>window.SMARTLIBverseQA.getState().y<y,y+44);
         await p.keyboard.up('ArrowUp');await p.keyboard.press('e');
       }else{
         const joy=p.locator('#foyerJoystick');await joy.scrollIntoViewIfNeeded();
         const rect=await joy.boundingBox(),cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
         const cdp=await ctx.newCDPSession(p);
         await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
         await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx,y:cy-rect.height*.4}]});
         await p.waitForFunction(y=>window.SMARTLIBverseQA.getState().y<y,y+44);
         await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
         await p.locator('#interactBtn').click();
       }
     }
     await p.getByRole('heading',{name:'✨ '+title}).waitFor();
     assert.deepEqual(await p.locator('#dialog [data-zone]').evaluateAll(nodes=>nodes.map(n=>n.dataset.zone)),ids);
     await p.getByRole('button',{name:'Tutup',exact:true}).click();
     console.log('PASS',title,input);
   }
 }
 await ctx.close();
 assert.deepEqual(issues,[]);
}finally{await browser.close();}
