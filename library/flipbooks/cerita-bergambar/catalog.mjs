import {readRegistry,publicReady,isLocalReview,progressCount,assetUrl} from './shared.mjs';
const grid=document.getElementById('catalog'),status=document.getElementById('status'),filters=document.getElementById('filters'),kind=document.getElementById('kind');
const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
try{
 const data=await readRegistry();filters.hidden=!data.showCategoryFilters;
 const list=data.books.filter(b=>publicReady(b)||isLocalReview());
 function render(){grid.replaceChildren();
  for(const b of list.filter(b=>filters.hidden||kind.value==='all'||b.bimEnabled)){
   const card=make('article',undefined,'book-card'),cover=make('a',undefined,'cover-link');
   cover.href='reader.html?book='+encodeURIComponent(b.slug)+(isLocalReview()?'&review=1':'');
   const img=make('img',undefined,'book-cover');img.src=assetUrl(b.cover);img.alt='Kulit buku '+b.title;img.loading='lazy';
   img.onerror=()=>cover.replaceChildren(make('span','Kulit buku belum dimuat naik.'));
   cover.append(img);card.append(cover,make('h2',b.title),make('p','Cerita Bergambar · '+b.pageCount+' halaman'));
   if(b.bimEnabled)card.append(make('span','BIM','bim-chip'));
   card.append(make('small','Penulis: '+b.author));
   card.append(make('p',progressCount(b.slug,b.pageCount)+'/'+b.pageCount+' halaman'));
   if(!publicReady(b))card.append(make('small','PRATONTON DRAF'));
   const read=make('a','Baca Buku','read-link');read.href=cover.href;card.append(read);grid.append(card);
  }status.textContent=grid.childElementCount+' buku';
  if(!grid.children.length)grid.append(make('p','Belum ada buku diterbitkan.','empty-state'));
 }
 kind.addEventListener('change',render);render();
}catch{status.textContent='Katalog tidak dapat dimuatkan. Sila cuba semula.';}