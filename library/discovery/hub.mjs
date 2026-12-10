import {stations,objects,floorY,gridY,approach} from './stations.mjs';
import {frameHall, scenePoint, sceneWidth, sceneHeight} from './camera.mjs';
import {assistedRoute,collision,move} from '../../js/state.mjs';
import {readProgress} from '../../js/foyer-progress.mjs';

const $=selector=>document.querySelector(selector);
const canvas=$('#hall'), ctx=canvas.getContext('2d'), dialog=$('#station-info'), hint=$('#hint');
const makeImage=src=>{const image=new Image();image.src=src;return image;};
const background=makeImage('../../assets/smartlib-academy/hall-background.png');
let storage;
try{storage=window.localStorage;}catch{}
const {profile}=readProgress(storage);
const avatar=makeImage('../../assets/start-plaza/avatar_'+profile.avatar+'_production_walk4.png');
const state={profile,location:{x:500,y:555}};
const sprites=stations.map(s=>makeImage('../../assets/smartlib-academy/submodules/'+s.art+'.png'));
let immersive=false, lastNearbyId=null;
const picker=$('#station-picker');
function pickerClosed(){ $('#station-list').append($('#materials')); }
picker.addEventListener('close',pickerClosed);
$('#picker-close').onclick=()=>picker.close();
$('#stations-open').onclick=()=>{
  reset();picker.insertBefore($('#materials'),$('#picker-close'));picker.showModal();
};
function currentView(rect){
  return frameHall(rect.width,rect.height,immersive,{x:state.location.x,y:floorY(state.location.y)});
}

const keys=new Set(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let route=[], destination=null, direction=0, last=0, stride=0, walking=false, stickX=0,stickY=0,pointer=null;

function openStation(s){
  if(s.href){location.assign(s.href);return;}
  dialog.querySelector('h2').textContent=s.name;dialog.showModal();reset();
}
dialog.querySelector('button').onclick=()=>dialog.close();
for(const s of stations){
  const entry=document.createElement(s.href?'a':'button');
  entry.dataset.id=s.id;
  if(s.href)entry.href=s.href;else entry.onclick=()=>openStation(s);
  const name=document.createElement('strong'),detail=document.createElement('small');
  name.textContent=s.name;detail.textContent=s.detail||'Akan datang';
  entry.append(name,detail);$('#materials').append(entry);
}
function nearby(){
  const p=state.location;
  let nearest=null,distance=82;
  for(const s of stations){
    const stop=approach(s);
    const d=Math.min(Math.hypot(p.x-stop.x,p.y-stop.y),Math.hypot(p.x-s.x,p.y-stop.y));
    if(d<distance){nearest=s;distance=d;}
  }
  return nearest;
}
function interact(){
  const s=nearby();
  if(s)openStation(s);else hint.textContent='Dekati stesen atau pilih melalui Navigasi stesen.';
}
$('#interact').onclick=interact;
canvas.onpointerup=e=>{
  const r=canvas.getBoundingClientRect();
  const {x,y}=scenePoint(currentView(r),e.clientX-r.left,e.clientY-r.top);
  const s=stations.find(s=>Math.abs(x-s.x)<=s.size/2 && y<=floorY(s.y)+10 && y>=floorY(s.y)-s.size-8);
  const goal=s?approach(s):{x,y:gridY(y)};
  if(collision(goal.x,goal.y,objects))return;
  route=assistedRoute(state.location,goal,objects);destination=s;canvas.focus({preventScroll:true});
};
const directions=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
window.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(dialog.open||picker.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(directions.includes(key)){e.preventDefault();keys.add(key);route=[];destination=null;}
  if(key==='e'&&!e.repeat)interact();
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const stick=$('#stick');
function release(){stickX=stickY=0;pointer=null;stick.firstChild.style.transform='';}
function drag(e){
  if(e.pointerId!==pointer)return;
  const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/20,y=(e.clientY-r.top-r.height/2)/20,n=Math.max(1,Math.hypot(x,y));
  stickX=x/n;stickY=y/n;stick.firstChild.style.transform='translate('+stickX*9+'px,'+stickY*9+'px)';
}
stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);route=[];destination=null;drag(e);};
stick.onpointermove=drag;stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=release;
function reset(){release();keys.clear();route=[];destination=null;last=0;}
window.addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
function setImmersive(on){
  immersive=on;
  lastNearbyId=null;
  document.documentElement.classList.toggle('immersive',on);
  const label=on?'Keluar skrin penuh':'Skrin penuh';
  $('#full').textContent=on?'Keluar':label;
  $('#full').setAttribute('aria-label',label);
  $('#full').setAttribute('aria-pressed',String(on));
  if(picker.open)picker.close();
  hint.textContent=on?'':'Sentuh stesen atau gunakan anak panah untuk bergerak.';
  reset();
}
$('#full').onclick=async()=>{
  if(immersive){
    if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
    setImmersive(Boolean(document.fullscreenElement));
  }else{
    setImmersive(true);
    try{await document.documentElement.requestFullscreen?.();}catch{/* Immersive layout also works within the browser. */}
  }
};
document.addEventListener('fullscreenchange',()=>setImmersive(Boolean(document.fullscreenElement)));
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&immersive&&!document.fullscreenElement&&!dialog.open&&!picker.open)setImmersive(false);
});

function step(dt){
  const p=state.location;
  let dx=stickX+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  let dy=stickY+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  const speed=profile.easy?100:160;
  if(route.length){
    dx=route[0].x-p.x;dy=route[0].y-p.y;
    if(Math.hypot(dx,dy)<1){route.shift();if(!route.length&&destination){hint.textContent=destination.name+' · Tekan Interaksi';destination=null;}return;}
    dt=Math.min(dt,Math.hypot(dx,dy)/speed);
  }
  const x=p.x,y=p.y;move(state,dx,dy,dt,objects);
  const distance=Math.hypot(p.x-x,p.y-y);walking=distance>.001;
  if(walking){direction=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);stride+=distance;}
}
const mini=$('#mini').getContext('2d');
function minimap(){
  mini.fillStyle='#0a1e37';mini.fillRect(0,0,106,46);
  for(const s of stations){
    mini.fillStyle=s.href?'#ffdc91':'#7eb8d3';mini.fillRect(s.x/10,4+(s.y-155)*.07,5,4);
  }
  mini.fillStyle='white';mini.beginPath();mini.arc(state.location.x/10+2,6+(state.location.y-155)*.07,3,0,Math.PI*2);mini.fill();
}
function draw(time){
  minimap();
  const rect=canvas.getBoundingClientRect(), w=rect.width, h=rect.height, ratio=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  if(!w||!h)return;
  const view=currentView(rect);
  const sx=view.scale*canvas.width/w, sy=view.scale*canvas.height/h;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(sx,0,0,sy,-view.left*sx,-view.top*sy);
  if(background.naturalWidth)ctx.drawImage(background,0,0,sceneWidth,sceneHeight);
  const near=nearby(), p=state.location;
  if(immersive&&lastNearbyId!==(near?.id??null)){
    lastNearbyId=near?.id??null;
    hint.textContent=near?near.name+' · Tekan Interaksi':'';
  }
  const layers=stations.map((s,i)=>({y:s.y,paint(){
    const y=floorY(s.y),bob=reduced.matches?0:3*Math.sin(time/570+i);
    if(sprites[i].naturalWidth)ctx.drawImage(sprites[i],s.x-s.size/2,y-s.size+bob,s.size,s.size);
    if(s===near&&!immersive){
      ctx.font='600 16px Urbanist,system-ui';const width=ctx.measureText(s.name).width+20;
      ctx.fillStyle='#0a2045ee';ctx.fillRect(s.x-width/2,y+3,width,23);ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(s.name,s.x,y+20);
    }
  }}));
  layers.push({y:p.y,paint(){
    const h=1.38*(57+(p.y-155)*.075),w=h*256/420,y=floorY(p.y);
    ctx.beginPath();ctx.ellipse(p.x,y,w*.28,4,0,0,2*Math.PI);ctx.fillStyle='#09162d66';ctx.fill();
    if(avatar.naturalWidth){const frame=walking&&!reduced.matches?Math.floor(stride/12)%4:0;ctx.drawImage(avatar,frame*256,direction*420,256,420,p.x-w/2,y-h*405/420,w,h);}
  }});
  layers.sort((a,b)=>a.y-b.y).forEach(item=>item.paint());
}
function frame(time){if(!document.hidden){if(!dialog.open&&!picker.open)step(last?(time-last)/1000:0);draw(time);}last=time;requestAnimationFrame(frame);}
requestAnimationFrame(frame);
