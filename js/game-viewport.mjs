// Shared, opt-in game presentation for the foyer and learning worlds; no saved-data writes.
export function phoneLayout(width,height,coarse){return {phone:coarse&&Math.min(width,height)<=600,landscape:width>height};}
export async function requestGameScreen(target,orientation){
 const result={fullscreen:'unsupported',orientation:'unsupported'};
 if(typeof target?.requestFullscreen==='function'){try{await target.requestFullscreen();result.fullscreen='granted';}catch{result.fullscreen='denied';}}
 if(typeof orientation?.lock==='function'){try{await orientation.lock('landscape');result.orientation='granted';}catch{result.orientation='denied';}}
 return result;
}
export function mountGameViewport(win=window,doc=document){
 const surface=doc.body?.dataset.gameSurface;if(!['foyer','world'].includes(surface)||doc.getElementById('game-screen-entry'))return null;
 const root=doc.documentElement,foyer=surface==='foyer',query=s=>doc.querySelector(s),shell=query(foyer?'.app':'.game-shell');
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const button=(text,id)=>{const b=el('button',text);b.type='button';b.id=id;return b;};
 const entry=el('section',null,'game-screen-entry');entry.id='game-screen-entry';entry.setAttribute('aria-label','Mod permainan telefon');
 const enter=button('⛶ Main Skrin Penuh','game-enter-fullscreen'),intro=el('p','Untuk paparan permainan melintang, tekan butang ini dan putar telefon.');entry.append(enter,intro);
 shell.insertBefore(entry,query(foyer?'.mainlayout':'main'));
 const tools=el('div',null,'game-viewport-tools');tools.setAttribute('role','group');tools.setAttribute('aria-label','Peta, misi dan skrin penuh');
 const toggle=button('⛶ Main Skrin Penuh','game-fullscreen-toggle');toggle.setAttribute('aria-pressed','false');
 const more=el('details',null,'game-more'),summary=el('summary','☰ Menu'),morePanel=el('div',null,'game-more-panel');summary.setAttribute('aria-label','Menu permainan dan navigasi bantuan');more.append(summary,morePanel);
 tools.append(toggle,more);shell.append(tools);
 const status=el('p',null,'game-screen-status');status.id='game-screen-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');shell.append(status);
 const slots=[];
 function slot(selector,parent,before=null){const node=query(selector);if(!node)return;const marker=doc.createComment('game viewport: '+selector);node.before(marker);slots.push({node,marker,parent,before});}
 slot(foyer?'#worldMapBtn':'#map-button',tools,toggle);slot(foyer?'#toggleQuest':'.bottom-nav [data-menu="missions"]',tools,toggle);
 for(const selector of foyer?['#chooseAvatar','#spriteLab','#movementMode','.foyer-assist']:['.bottom-nav [data-menu="inventory"]','.bottom-nav [data-menu="collection"]','.bottom-nav [data-menu="profile"]','.hud [data-menu="awards"]','#home','#help','.assist','.world-info'])slot(selector,morePanel);
 let requested=false,pending=false,locked=false,hadNative=false,immersive=false,phone=false,landscape=false,frame=0,lastWidth=win.innerWidth,lastHeight=win.innerHeight,outcome=null;
 const coarse=win.matchMedia('(any-pointer: coarse)'),narrow=win.matchMedia('(max-width: 600px), (max-height: 600px)');
 const reset=()=>win.dispatchEvent(new win.CustomEvent('gameinputreset'));
 function layout(){
  frame=0;let width=win.innerWidth,height=win.innerHeight;
  const typing=doc.activeElement?.matches?.('input,textarea,select,[contenteditable="true"]');
  if(typing&&width===lastWidth&&height<lastHeight*.8)height=lastHeight;else{lastWidth=width;lastHeight=height;}
  ({phone,landscape}=phoneLayout(width,height,coarse.matches));
  const native=doc.fullscreenElement===root,next=(phone&&landscape)||requested||native;
  root.style.setProperty('--game-viewport-height',`${win.visualViewport?.height||win.innerHeight}px`);
  root.style.setProperty('--game-viewport-width',`${win.visualViewport?.width||win.innerWidth}px`);
  doc.body.classList.toggle('game-phone',phone);doc.body.classList.toggle('game-landscape',phone&&landscape);
  doc.body.classList.toggle('game-immersive',next);root.classList.toggle('game-viewport-locked',next);
  if(next!==immersive){reset();immersive=next;more.open=false;for(const s of slots){if(next)s.parent.insertBefore(s.node,s.before);else s.marker.after(s.node);}
   if(next&&foyer&&query('#foyerJoystick')?.hidden)query('#movementMode').click();
   win.scrollTo(0,0);
  }
  enter.disabled=toggle.disabled=pending;toggle.textContent=requested||native?(native?'⛶ Keluar Skrin Penuh':'⛶ Keluar Mod Penuh'):'⛶ Main Skrin Penuh';toggle.setAttribute('aria-pressed',String(requested||native));
  status.textContent=phone&&requested&&!landscape?'Sila putar telefon secara melintang.':phone&&requested&&outcome?.fullscreen!=='granted'?'Mod melintang aktif. Skrin penuh pelayar tidak tersedia.':'';
  if(!phone)status.textContent='';
  if(!next&&doc.activeElement===toggle)enter.focus({preventScroll:true});
  win.dispatchEvent(new win.CustomEvent('gameviewportchange',{detail:{phone,landscape,immersive}}));
 }
 function resize(){reset();if(!frame)frame=win.requestAnimationFrame(layout);}
 async function exit(){
  if(pending)return;requested=false;more.open=false;reset();
  if(locked){try{win.screen.orientation.unlock();}catch{}locked=false;}
  if(doc.fullscreenElement===root){try{await doc.exitFullscreen();}catch{}}
  layout();
 }
 async function enterMode(){
  if(pending)return;pending=true;requested=true;reset();layout();
  outcome=await requestGameScreen(root,win.screen?.orientation);locked=outcome.orientation==='granted';pending=false;hadNative=doc.fullscreenElement===root;
  if(!requested&&locked){try{win.screen.orientation.unlock();}catch{}locked=false;}layout();
 }
 enter.addEventListener('click',enterMode);toggle.addEventListener('click',()=>requested||doc.fullscreenElement===root?exit():enterMode());
 function fullscreenChanged(){const native=doc.fullscreenElement===root;if(hadNative&&!native){requested=false;if(locked){try{win.screen.orientation.unlock();}catch{}locked=false;}}hadNative=native;resize();}
 doc.addEventListener('fullscreenchange',fullscreenChanged);doc.addEventListener('fullscreenerror',resize);
 win.addEventListener('resize',resize);win.addEventListener('orientationchange',resize);win.screen?.orientation?.addEventListener?.('change',resize);
 win.visualViewport?.addEventListener('resize',resize);win.visualViewport?.addEventListener('scroll',resize);coarse.addEventListener?.('change',resize);narrow.addEventListener?.('change',resize);
 more.addEventListener('toggle',()=>{doc.body.classList.toggle('game-menu-open',more.open);reset();});
 more.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false;});
 doc.addEventListener('pointerdown',e=>{if(more.open&&!more.contains(e.target))more.open=false;});
 win.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(more.open){more.open=false;e.preventDefault();return;}if(query('#overlay.open,dialog[open]'))return;if(requested&&!doc.fullscreenElement){e.preventDefault();exit();}},{capture:true});
 win.addEventListener('pagehide',()=>{reset();if(locked){try{win.screen.orientation.unlock();}catch{}}});
 const api={enter:enterMode,exit,inspect:()=>({phone,landscape,immersive,requested,pending,nativeFullscreen:doc.fullscreenElement===root,orientationLocked:locked,apiOutcome:outcome})};
 win.SMARTLIBverseScreen=api;layout();return api;
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 if(document.readyState==='complete')mountGameViewport();else document.addEventListener('DOMContentLoaded',()=>mountGameViewport(),{once:true});
}
