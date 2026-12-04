import {assetUrl,isLocalReview} from './model.mjs';
import {visitedPages,legacyKomposProgress} from './progress.mjs';
const base=new URL('../',import.meta.url),records=window.SMARTLIB_CATALOG;
const grid=document.querySelector('#catalog'),search=document.querySelector('#search'),category=document.querySelector('#category');
let storage;try{storage=localStorage;}catch{storage={getItem:()=>null};}
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
const legacyBooks=[
 {id:'roket',title:'ROKET: Keajaiban Ciptaan Allah di Angkasa',category:'Sains',pages:5,cover:'../../books/roket-keajaiban/art/cover-hero.webp',href:'../../books/roket-keajaiban/index.html'},
 {id:'kompos',title:'KOMPOS: Misi Sisa Menjadi Baja',category:'Kelestarian',pages:5,cover:'../../books/kompos/assets/illustrations/kulit-cerita.webp',href:'../../books/kompos/index.html'}
];
const shelf=[...new Map([...legacyBooks,...records].map(book=>[book.id,book])).values()];
function readCount(book){
 if(book.id==='kompos')return legacyKomposProgress(storage);
 if(book.id==='roket'){try{return JSON.parse(storage.getItem('smartlibverse_roket_read_v1'))?.completed?5:0;}catch{return 0;}}
 return visitedPages(storage,book.id,book.pages).length;
}
function render(){
 grid.replaceChildren();
 const query=search.value.trim().toLocaleLowerCase('ms');
 const shown=shelf.filter(b=>(!category.value||category.value===b.category)&&[b.title,b.author,b.series].join(' ').toLocaleLowerCase('ms').includes(query));
 for(const b of shown){
  const card=el('article',null,'book-card');card.dataset.book=b.id;
  const draft=!b.href&&b.status!=='published';
  if(!draft||isLocalReview(new URL(location.href))){
   const href=b.href||('reader.html?book='+b.id+(draft?'&review=1':''));
   const link=el('a',null,'cover-link');link.href=href;link.setAttribute('aria-label','Baca '+b.title);
   const img=el('img',null,'book-cover');img.src=b.href?b.cover:assetUrl(b.id,b.cover,base);img.alt='Kulit buku '+b.title;img.loading='lazy';link.append(img);
   card.append(link,el('h2',b.title),el('p',b.category+' · '+b.pages+' halaman'));
   for(const value of [b.series,b.author&&'Penulis: '+b.author,b.publisher&&'Penerbit: '+b.publisher])if(value)card.append(el('small',value));
   card.append(el('p',readCount(b)+'/'+b.pages+' halaman','book-progress'));
   const read=el('a',draft?'Pratonton draf tempatan':'Baca Buku','read-link');read.href=href;card.append(read);
  }else card.append(el('h2',b.title),el('p',b.reviewReason||'Menunggu semakan'));
  grid.append(card);
 }
 if(!shown.length)grid.append(el('p','Tiada buku sepadan.','empty-state'));
 document.querySelector('#catalog-status').textContent=shown.length+' buku';
}
for(const [input,key] of [[search,'q'],[category,'kategori']]){
 input.value=new URL(location.href).searchParams.get(key)||'';
 input.addEventListener(input===search?'input':'change',()=>{
  const url=new URL(location.href);if(input.value)url.searchParams.set(key,input.value);else url.searchParams.delete(key);
  history.replaceState(null,'',url);render();
 });
}
document.querySelector('form').onsubmit=e=>e.preventDefault();
window.addEventListener('pageshow',render);render();
if(new URL(location.href).searchParams.get('selesai')==='1'){
 const notice=el('p','Bacaan selesai. Kemajuan telah disimpan pada pelayar ini.');
 notice.setAttribute('role','status');grid.before(notice);
}
