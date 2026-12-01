const {test}=require('node:test'),assert=require('node:assert/strict');
test('Phone presentation follows touch capability and viewport size without reclassifying desktop/tablet',async()=>{
 const {phoneLayout}=await import('../js/game-viewport.mjs');
 assert.deepEqual(phoneLayout(390,844,true),{phone:true,landscape:false});assert.deepEqual(phoneLayout(844,390,true),{phone:true,landscape:true});assert.equal(phoneLayout(568,280,true).phone,true);assert.equal(phoneLayout(844,390,false).phone,false);assert.equal(phoneLayout(1024,768,true).phone,false);
});
test('Fullscreen/orientation are requested in sequence and denied or absent APIs remain usable',async()=>{
 const {requestGameScreen}=await import('../js/game-viewport.mjs'),calls=[];
 assert.deepEqual(await requestGameScreen({async requestFullscreen(){calls.push('fullscreen');}},{async lock(value){calls.push(value);}}),{fullscreen:'granted',orientation:'granted'});assert.deepEqual(calls,['fullscreen','landscape']);
 assert.deepEqual(await requestGameScreen({async requestFullscreen(){throw Error('Denied');}},{async lock(){throw Error('Unsupported');}}),{fullscreen:'denied',orientation:'denied'});
 assert.deepEqual(await requestGameScreen({},{}),{fullscreen:'unsupported',orientation:'unsupported'});
});
test('Wide/short canvas keeps uniform scene scale; pointer mapping round-trips after rotation and camera movement',async()=>{
 const {worldViewport,clientToWorld,worldToClient}=await import('../js/canvas-view.mjs');
 for(const [width,height]of [[390,390],[844,390],[568,240],[932,430],[1280,870]])for(const focus of [true,false])for(const position of [{x:55,y:155},{x:500,y:510},{x:945,y:625}]){
  const rect={left:44,top:7,width,height},view=worldViewport(width,height,position,focus);
  assert(Math.abs(view.width/view.height-width/height)<.003);if(focus){const point=worldToClient(position.x,position.y,rect,view);assert(point.x>=rect.left+width*.3-1e-8&&point.x<=rect.left+width*.7+1e-8);assert(Math.abs(point.y-(rect.top+height*.7))<1e-8);}
  const target={x:position.x,y:position.y},client=worldToClient(target.x,target.y,rect,view);if(client.x>=rect.left&&client.x<=rect.left+width&&client.y>=rect.top&&client.y<=rect.top+height){const actual=clientToWorld(client.x,client.y,rect,view);assert(actual);assert(Math.abs(actual.x-target.x)<1e-8);assert(Math.abs(actual.y-target.y)<1e-8);}
 }
 const rect={left:0,top:0,width:844,height:390},v=worldViewport(844,390,{x:500,y:510});assert(v.width>1000,'No 1000px clamp that stretches wide scenes');assert.equal(clientToWorld(0,0,rect,v),null,'Letterbox is not a walk destination');assert.equal(clientToWorld(-1,30,rect,v),null);
});
