// Stable V1.0.1 category IDs. Fixed feet positions use the existing RPG movement grid.
export const stations = [
  {id:'alphabet-quest', name:'Misi Pengembara Huruf', art:'misi-pengembara-huruf', x:114, y:530, size:141, href:'../../books/ali-abu-misi-mencari-merah/', detail:'Ali & Abu · Misi Mencari Merah'},
  {id:'number-quest', name:'Dunia Nombor', art:'dunia-nombor', x:247, y:365, size:115},
  {id:'science-quest', name:'Sains', art:'sains', x:355, y:207, size:91},
  {id:'english-quest', name:'English Quest', art:'english-quest', x:645, y:207, size:91},
  {id:'earth-quest', name:'Bumi Kita', art:'bumi-kita', x:753, y:365, size:115},
  {id:'knowledge-garden', name:'Knowledge Garden', art:'knowledge-garden', x:886, y:530, size:141, href:'../../world/index.html?zone=garden', detail:'Taman Ilmu · Misi alam'}
];
export const objects = stations.map(s=>[s.id,s.name,s.x,s.y]);
// Project the walkable grid into the lower part of the supplied 1672 × 941 hall.
export const floorY = y => 357 + (y-155)*0.41;
export const gridY = y => 155 + (y-357)/0.41;
