// Stable V1.0.1 category IDs. Fixed feet positions use the existing RPG movement grid.
export const stations = [
  {id:'alphabet-quest', name:'Misi Pengembara Huruf', art:'misi-pengembara-huruf', x:113, stopX:212, y:495, size:180, href:'../../books/ali-abu-misi-mencari-merah/', detail:'Ali & Abu · Misi Mencari Merah'},
  {id:'number-quest', name:'Dunia Nombor', art:'dunia-nombor', x:285, stopX:369, y:365, size:153},
  {id:'science-quest', name:'Sains', art:'sains', x:430, stopX:361, y:207, size:126},
  {id:'english-quest', name:'English Quest', art:'english-quest', x:570, stopX:639, y:207, size:126},
  {id:'earth-quest', name:'Bumi Kita', art:'bumi-kita', x:715, stopX:631, y:365, size:153},
  {id:'knowledge-garden', name:'Knowledge Garden', art:'knowledge-garden', x:887, stopX:788, y:495, size:180, href:'../../world/index.html?zone=garden', detail:'Taman Ilmu · Misi alam'}
];
export const objects = stations.map(s=>[s.id,s.name,s.x,s.y]);
// Project the walkable grid into the lower part of the supplied 1672 × 941 hall.
export const floorY = y => 357 + (y-155)*0.41;
export const gridY = y => 155 + (y-357)/0.41;

// Stop alongside the illustration so that the approaching avatar leaves its centre visible.
export function approach(station){
  return {x:station.stopX,y:station.y+40};
}
