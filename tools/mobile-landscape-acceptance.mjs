// Isolated Chromium contexts and synthetic progress only; no school services are contacted.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fresh,collision} from '../js/state.mjs';
import {books,missions,zones} from '../data/content.mjs';
import {targets} from '../js/world.mjs';
const base=process.env.BASE_URL||'http://127.0.0.1:4194/smartlibverse/';
let server;
if(!process.env.BASE_URL){server=spawn(process.execPath,['tools/serve-test.mjs'],{env:{...process.env,PORT:'4194'},stdio:['ignore','pipe','inherit']});await once(server.stdout,'data');}
const output='test-results/mobile-landscape';await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true}),results=[];
const seed={...fresh(),profile:{nickname:'Penguji responsif',avatar:'perempuan',easy:false},opened:books.map(b=>b.id),read:books.map(b=>b.id),quizzes:books.map(b=>b.id),nature:['tree','flower','butterfly'],rewards:missions.map(m=>m.id),secretBook:true,visited:zones.map(z=>z.id),customPreserved:'landscape-regression'};
async function contextFor(surface,{width=390,height=844,zone='library',api='denied',touch=true}={}){
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,deviceScaleFactor:1});
 const first=zones.find(z=>z.id===zone).objects[0],state={...seed,location:{zone,x:first[2],y:first[3]+68}};
 await context.addInitScript(({state,api})=>{
  if(!sessionStorage.getItem('landscape-seeded')){localStorage.setItem('smartlibverse_demo_v1',JSON.stringify(state));localStorage.setItem('smartlibverse_foyer_playable_demo_v1',JSON.stringify({x:823,y:812,avatar:'female'}));sessionStorage.setItem('landscape-seeded','yes');}
  if(api==='real')return;
  const calls=[];window.screenApiCalls=calls;let active=null;
  Object.defineProperty(document,'fullscreenElement',{configurable:true,get:()=>active});
  Object.defineProperty(Element.prototype,'requestFullscreen',{configurable:true,value:api==='unsupported'?undefined:async function(){calls.push('fullscreen');if(api==='denied')throw new DOMException('Denied','NotAllowedError');active=this;document.dispatchEvent(new Event('fullscreenchange'));}});
  Object.defineProperty(document,'exitFullscreen',{configurable:true,value:async()=>{calls.push('exit');active=null;document.dispatchEvent(new Event('fullscreenchange'));}});
  Object.defineProperty(screen.orientation,'lock',{configurable:true,value:api==='unsupported'?undefined:async value=>{calls.push(value);if(api==='denied')throw new DOMException('Denied','NotSupportedError');}});
  Object.defineProperty(screen.orientation,'unlock',{configurable:true,value:()=>calls.push('unlock')});
 },{state,api});
 const page=await context.newPage(),errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(`${r.status()} ${r.url()}`);});
 await page.goto(surface==='foyer'?base:new URL('world/index.html',base).href);
 await page.waitForFunction(()=>!!window.SMARTLIBverseScreen&&(!!window.SMARTLIBverseQA||window.SMARTLIBverseWorldQA?.inspect().backgroundStatus==='ready'));
 await frames(page);
 return {context,page,errors,bad,surface,state};
}
async function frames(page,count=5){await page.evaluate(count=>new Promise(resolve=>{function frame(){if(--count<=0)resolve();else requestAnimationFrame(frame);}requestAnimationFrame(frame);}),count);}
async function position(page){return page.evaluate(()=>{const s=window.SMARTLIBverseQA?.getState()||window.SMARTLIBverseWorldQA.inspect().position;return {x:s.x,y:s.y};});}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
async function progress(page){return page.evaluate(()=>{const {location,...s}=JSON.parse(localStorage.getItem('smartlibverse_demo_v1'));return s;});}
async function verifyScreen(page,surface,insets={left:0,right:0,top:0,bottom:0}){
 await frames(page);
 const measured=await page.evaluate(({surface,insets})=>{
  const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const ids=surface==='foyer'?['#foyerJoystick','#interactBtn','#worldMapBtn','#toggleQuest','#game-fullscreen-toggle','.game-more>summary']:['#joystick','#interact','#run','#map-button','.game-viewport-tools [data-menu="missions"]','#game-fullscreen-toggle','.game-more>summary'];
  const controls=ids.map(id=>({id,...rect(document.querySelector(id))})),canvas=document.querySelector('#world'),r=rect(canvas);
  const state=window.SMARTLIBverseQA?.getState()||window.SMARTLIBverseWorldQA.inspect().position;
  const point=(window.SMARTLIBverseQA||window.SMARTLIBverseWorldQA).project(state.x,state.y);
  return {width:innerWidth,height:innerHeight,overflowX:document.documentElement.scrollWidth>innerWidth,overflowY:document.documentElement.scrollHeight>innerHeight,bodyOverflow:getComputedStyle(document.body).overflow,controls,canvas:{...r,pixelWidth:canvas.width,pixelHeight:canvas.height},point,ids:[...document.querySelectorAll('[id]')].map(n=>n.id)};
 },{surface,insets});
 assert.equal(measured.overflowX,false);assert.equal(measured.overflowY,false);assert.equal(measured.bodyOverflow,'hidden');
 assert.equal(new Set(measured.ids).size,measured.ids.length,'No duplicate IDs from reparented controls');
 for(const r of measured.controls){assert(r.width>=44&&r.height>=44,`${r.id}: target >=44px`);assert(r.x>=insets.left-.5&&r.y>=insets.top-.5&&r.right<=measured.width-insets.right+.5&&r.bottom<=measured.height-insets.bottom+.5,`${r.id} must fit safe viewport: ${JSON.stringify(r)}`);}
 assert(Math.abs(measured.canvas.width/measured.canvas.height-measured.canvas.pixelWidth/measured.canvas.pixelHeight)<.003,'Canvas must not stretch');
 assert(measured.point.x>=measured.width*.3-1&&measured.point.x<=measured.width*.7+1,'Avatar stays between corner controls');assert(Math.abs(measured.point.y-measured.height*.7)<2);
 for(const r of measured.controls.slice(0,surface==='foyer'?2:3)){const p=measured.point;assert(r.right<p.x-24||r.x>p.x+24||r.y>p.y+4||r.bottom<p.y-90,'Controls do not cover avatar');}
 await page.evaluate(()=>scrollTo(100,500));assert.deepEqual(await page.evaluate(()=>[scrollX,scrollY]),[0,0]);return measured;
}
async function checkClean(run){assert.deepEqual(run.errors,[]);assert.deepEqual(run.bad,[]);await run.context.close();}
async function rotate(page,width,height){const before=await position(page);await page.setViewportSize({width,height});await frames(page);assert(distance(before,await position(page))<.01,'Rotation preserves authored player coordinates');}
async function touchMove(page,surface,{cancel=false,rotateWhileHeld=false}={}){
 const id=surface==='foyer'?'#foyerJoystick':'#joystick',box=await page.locator(id).boundingBox(),cdp=await page.context().newCDPSession(page);
 const x=box.x+box.width/2,y=box.y+box.height/2,point=(x,y)=>[{x,y,id:1}];const before=await position(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point(x,y)});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:point(x+box.width*.32,y)});await frames(page,14);
 const moved=await position(page);assert(distance(before,moved)>4,'Actual touch joystick moves avatar');
 if(rotateWhileHeld){await page.setViewportSize({width:568,height:320});await frames(page);}
 await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});await frames(page,3);const stopped=await position(page);await frames(page,12);assert(distance(stopped,await position(page))<.01,'Touch release/cancel/resize must stop movement');await cdp.detach();
}
async function menus(page,surface){
 await page.locator(surface==='foyer'?'#worldMapBtn':'#map-button').click();await page.locator(surface==='foyer'?'#overlay.open':'#panel[open]').waitFor();
 await page.locator(surface==='foyer'?'#dialog button':'#close-panel').first().click();
 await page.locator(surface==='foyer'?'#toggleQuest':'.game-viewport-tools [data-menu="missions"]').click();await page.locator(surface==='foyer'?'#overlay.open':'#panel[open]').waitFor();await page.locator(surface==='foyer'?'#dialog button':'#close-panel').first().click();
 await page.locator('.game-more>summary').click();await page.locator(surface==='foyer'?'#chooseAvatar':'.game-more [data-menu="profile"]').click();await page.locator(surface==='foyer'?'#overlay.open':'#panel[open]').waitFor();await page.locator(surface==='foyer'?'#dialog button':'#close-panel').first().click();
 assert.equal(await page.locator('.game-more').getAttribute('open'),null);await frames(page);
}
try{
 for(const surface of ['foyer','world']){
  const run=await contextFor(surface),{page}=run,originalProgress=await progress(page);
  assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().immersive),false);await page.locator('#game-enter-fullscreen').waitFor({state:'visible'});
  await page.screenshot({path:`${output}/${surface}-portrait-390.png`,fullPage:true});await page.screenshot({path:`${output}/${surface}-portrait-390.jpg`,fullPage:true,quality:85});
  await rotate(page,844,390);await verifyScreen(page,surface);await page.screenshot({path:`${output}/${surface}-landscape-844.png`});await page.screenshot({path:`${output}/${surface}-landscape-844.jpg`,quality:85});
  await touchMove(page,surface);await touchMove(page,surface,{cancel:true});await touchMove(page,surface,{rotateWhileHeld:true});await verifyScreen(page,surface);
  await menus(page,surface);
  await page.locator('#world').focus();const keyStart=await position(page);await page.keyboard.down('d');await frames(page,10);await page.keyboard.up('d');assert(distance(keyStart,await position(page))>2,'Keyboard still works in immersive mode');
  await page.locator('.game-more>summary').click();
  if(surface==='foyer'){
   await page.locator('#movementMode').click();const direction=page.locator('.dpad [data-dir="left"]'),box=await direction.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);assert.equal(await direction.evaluate(n=>n.classList.contains('pressed')),false);
   await page.locator('.game-more>summary').click();await page.locator('#movementMode').click();
   await page.locator('.game-more>summary').click();await page.locator('.foyer-assist>summary').click();await page.locator('[data-hotspot="libra"]').click();await page.getByRole('heading',{name:'🤖 LIBRA AI',exact:true}).waitFor({timeout:15000});await page.getByRole('button',{name:'Tutup',exact:true}).click();
  }else{
   await page.locator('.game-more [data-menu="awards"]').click();await page.getByRole('button',{name:'Pratonton Sijil Permainan',exact:true}).click();await page.getByText('Sijil Permainan Demo · Bukan rekod NILAM rasmi',{exact:true}).waitFor();await page.locator('#close-panel').click();
   await page.locator('.game-more>summary').click();await page.locator('.assist>summary').click();await page.locator('#destinations button').nth(1).click();await page.waitForFunction(()=>{const p=SMARTLIBverseWorldQA.inspect().position;return Math.hypot(p.x-500,p.y-314)<6;});await frames(page,10);
  }
  for(const [width,height]of [[740,280],[667,375],[932,430],[844,390]]){await rotate(page,width,height);await verifyScreen(page,surface);}
  const insets={left:34,right:28,top:12,bottom:20};await page.evaluate(insets=>{for(const [side,value]of Object.entries(insets))document.body.style.setProperty(`--game-safe-${side}`,`${value}px`);},insets);await verifyScreen(page,surface,insets);await page.screenshot({path:`${output}/${surface}-safe-area-844.png`});
  await page.evaluate(()=>{for(const side of ['left','right','top','bottom'])document.body.style.removeProperty(`--game-safe-${side}`);});
  // Tap-to-walk goes through the current inverse camera transform and existing route/collision engine.
  let target;
  if(surface==='foyer'){await page.evaluate(()=>SMARTLIBverseQA.setPosition(823,812));await frames(page);target={x:900,y:800};}
  else{const from=await position(page),ts=targets({location:{zone:'library'}});target=[{x:from.x+155,y:from.y+95},{x:from.x+155,y:from.y+120},{x:from.x+160,y:from.y-100}].find(p=>!collision(p.x,p.y,zones.find(z=>z.id==='library').objects)&&ts.every(t=>distance(t,p)>125&&(!t.object||distance({x:t.object[2],y:t.object[3]},p)>125)));assert(target,'Safe free-floor test target');}
  const tap=await page.evaluate(p=>(window.SMARTLIBverseQA||window.SMARTLIBverseWorldQA).project(p.x,p.y),target);await page.touchscreen.tap(tap.x,tap.y);
  await page.waitForFunction(p=>{const s=window.SMARTLIBverseQA?.getState()||window.SMARTLIBverseWorldQA.inspect().position;return Math.hypot(s.x-p.x,s.y-p.y)<9;},target,{timeout:15000});await frames(page,10);
  assert.deepEqual(await progress(page),originalProgress,'Resizing, menus, fullscreen and movement must preserve XP, avatar and historical progress');
  await rotate(page,390,844);assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().immersive),false);
  assert.equal(await page.locator(surface==='foyer'?'.actions #worldMapBtn':'.world-top #map-button').count(),1,'Original control restored in portrait');
  await page.reload();await page.waitForFunction(()=>!!window.SMARTLIBverseScreen);assert.deepEqual(await progress(page),originalProgress,'Reload preserves progress');
  results.push({check:'touch, rotation, pointer mapping, menus and saved progress',surface,passed:true});await checkClean(run);
 }
 // Confirm every educational zone retains reachable interaction, running and menu controls.
 for(const zone of zones.filter(z=>z.id!=='plaza')){
  const run=await contextFor('world',{width:844,height:390,zone:zone.id}),{page}=run;await verifyScreen(page,'world');
  await page.locator('#interact').click();
  if(zone.id==='library'){
   // The first shelf is Cerita: it now opens the real catalogue rather than
   // the legacy story dialog. Exercise its return link in landscape too.
   await page.waitForURL(new URL('library/flipbooks/cerita-bergambar/index.html',base).href);
   await page.getByRole('heading',{name:'Cerita Bergambar',exact:true}).waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.getByRole('link',{name:'Portal Cerita / Virtual Library',exact:true}).click();
   await page.waitForFunction(()=>window.SMARTLIBverseWorldQA?.inspect().backgroundStatus==='ready');
  }else{await page.locator('#panel[open]').waitFor();await page.locator('#close-panel').click();}
  await page.locator('#run').click();assert.equal(await page.locator('#run').getAttribute('aria-pressed'),'true');await page.locator('#run').click();
  await rotate(page,568,320);await verifyScreen(page,'world');await page.screenshot({path:`${output}/${zone.id}-short-568.png`});results.push({check:'six learning zones and interaction',zone:zone.id,passed:true});await checkClean(run);
 }
 // LIBRA remains reachable with the original hotspot and interaction handler.
 const libra=await contextFor('foyer',{width:844,height:390});await libra.page.evaluate(()=>SMARTLIBverseQA.setPosition(533,724));await frames(libra.page);await libra.page.locator('#interactBtn').click();await libra.page.getByRole('heading',{name:'🤖 LIBRA AI',exact:true}).waitFor();await libra.page.getByRole('button',{name:'Tutup',exact:true}).click();await checkClean(libra);results.push({check:'LIBRA hotspot interaction',passed:true});
 for(const surface of ['foyer','world'])for(const api of ['unsupported','denied','supported']){
  const run=await contextFor(surface,{api}),{page}=run,before=await progress(page);await page.locator('#game-enter-fullscreen').click();await page.waitForFunction(()=>!SMARTLIBverseScreen.inspect().pending);
  const state=await page.evaluate(()=>SMARTLIBverseScreen.inspect());assert.equal(state.immersive,true);assert.equal(state.nativeFullscreen,api==='supported');assert.deepEqual(state.apiOutcome,{fullscreen:api==='supported'?'granted':api,orientation:api==='supported'?'granted':api});
  await page.getByText('Sila putar telefon secara melintang.',{exact:true}).waitFor();await verifyScreen(page,surface);
  if(api==='denied')await page.screenshot({path:`${output}/${surface}-portrait-fullscreen-fallback.png`});
  await rotate(page,844,390);await verifyScreen(page,surface);await page.locator('#game-fullscreen-toggle').click();await frames(page);
  assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().requested),false);assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().nativeFullscreen),false);
  if(api==='supported')assert.deepEqual(await page.evaluate(()=>screenApiCalls),['fullscreen','landscape','unlock','exit']);
  await rotate(page,390,844);assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().immersive),false);assert.deepEqual(await progress(page),before);
  if(api==='supported'){await page.locator('#game-enter-fullscreen').click();await page.waitForFunction(()=>!SMARTLIBverseScreen.inspect().pending);await page.evaluate(()=>document.exitFullscreen());await frames(page);assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().requested),false,'Browser-initiated fullscreen exit restores portrait');}
  results.push({check:'Fullscreen/orientation fallback and exit',surface,api,passed:true});await checkClean(run);
 }
 for(const [width,height,touch]of [[1366,768,false],[820,980,true],[1024,768,true]])for(const surface of ['foyer','world']){
  const run=await contextFor(surface,{width,height,touch}),{page}=run;assert.equal(await page.evaluate(()=>SMARTLIBverseScreen.inspect().immersive),false);assert.equal(await page.locator('#game-enter-fullscreen').isVisible(),false);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);results.push({check:'Desktop/tablet original layout',surface,width,height,passed:true});await checkClean(run);
 }
 const actual=await contextFor('foyer',{api:'real'});await actual.page.locator('#game-enter-fullscreen').click();await actual.page.waitForFunction(()=>!SMARTLIBverseScreen.inspect().pending);const actualApi=await actual.page.evaluate(()=>SMARTLIBverseScreen.inspect());await actual.page.locator('#game-fullscreen-toggle').click();await frames(actual.page);assert.equal(await actual.page.evaluate(()=>SMARTLIBverseScreen.inspect().requested),false);await checkClean(actual);
 const report={base,results,actualHeadlessChromiumApi:actualApi.apiOutcome,physicalDeviceTested:false,note:'Viewports, touch and safe insets are automated simulations; API cases are mocked except the separately recorded native Chromium attempt.'};
 await writeFile(`${output}/results.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();server?.kill();}
