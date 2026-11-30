// Camera/input geometry only. Authored collision coordinates and artwork stay unchanged.
export function worldViewport(width,height,position,focus=false){
 if(focus){
  // Cover the landscape viewport without stretching the 1000×680 scene. Follow
  // vertically and keep the player in the central 40%, clear of corner controls.
  const h=Math.max(1,Math.min(680,Math.round(1000*Math.max(1,height)/Math.max(1,width)))),w=Math.max(1,Math.round(h*Math.max(1,width)/Math.max(1,height)));
  return {width:w,height:h,left:position.x-Math.max(w*.3,Math.min(w*.7,position.x)),top:position.y-h*.7};
 }
 const w=Math.max(1,Math.round(Math.max(1,width)*680/Math.max(1,height)));
 return {width:w,height:680,left:w>=1000?(1000-w)/2:Math.max(0,Math.min(1000-w,position.x-w/2)),top:0};
}
export function clientToWorld(x,y,rect,view){
 if(rect.width<=0||rect.height<=0||x<rect.left||y<rect.top||x>rect.left+rect.width||y>rect.top+rect.height)return null;
 const point={x:view.left+(x-rect.left)*view.width/rect.width,y:view.top+(y-rect.top)*view.height/rect.height};
 return point.x<0||point.x>1000||point.y<0||point.y>680?null:point;
}
export function worldToClient(x,y,rect,view){return {x:rect.left+(x-view.left)*rect.width/view.width,y:rect.top+(y-view.top)*rect.height/view.height};}
