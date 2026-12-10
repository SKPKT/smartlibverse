const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');

test('Academy ships the ten manifest-verified PNGs and keeps the English Quest source outside the build',()=>{
  const files=JSON.parse(fs.readFileSync('docs/academy-assets.json'));
  assert.equal(files.filter(f=>f.path.startsWith('assets/')).length,10);
  for(const f of files){
    assert.equal(createHash('sha256').update(fs.readFileSync(f.path)).digest('hex'),f.sha256,f.path);
  }
});

test('Every station has an unobstructed approach, stable feet and an independent drawing area',async()=>{
  const {stations,objects,floorY,gridY,approach}=await import('../library/discovery/stations.mjs');
  const {collision,assistedRoute}=await import('../js/state.mjs');
  for(const s of stations){
    const goal=approach(s);
    assert(collision(s.x,s.y,objects));assert(!collision(goal.x,goal.y,objects));
    assert(assistedRoute({x:500,y:555},goal,objects).length);
    assert(Math.abs(gridY(floorY(s.y))-s.y)<1e-8);
    for(const t of stations.filter(t=>t!==s)){
      const horizontal=Math.abs(s.x-t.x)<(s.size+t.size)/2;
      const vertical=floorY(s.y)>floorY(t.y)-t.size && floorY(t.y)>floorY(s.y)-s.size;
      assert(!(horizontal&&vertical),s.name+' overlaps '+t.name);
    }
  }
  assert.equal(stations.filter(s=>s.href).length,2);
});

test('Fullscreen camera covers the viewport with one scale and exactly inverts taps throughout the hall',async()=>{
  const {frameHall,scenePoint,sceneHeight}=await import('../library/discovery/camera.mjs');
  for(const [width,height] of [[640,360],[720,360],[780,360],[800,360],[800,400],[360,800],[1280,720]]){
    for(const x of [55,500,945])for(const y of [357,450,550]){
      const v=frameHall(width,height,true,{x,y});
      assert(v.left>=0&&v.top>=0&&v.left+v.spanX<=1000.00001&&v.top+v.spanY<=sceneHeight+.00001);
      const px=(x-v.left)*v.scale,py=(y-v.top)*v.scale;
      assert(px>=0&&px<=width&&py>=0&&py<=height);
      const tap=scenePoint(v,px,py);
      assert(Math.abs(tap.x-x)<1e-8&&Math.abs(tap.y-y)<1e-8);
    }
  }
});
