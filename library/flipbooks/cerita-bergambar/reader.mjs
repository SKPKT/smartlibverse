import {loadBook,assetUrl,readProgress,saveProgress,isLocalReview} from './shared.mjs';
const $=id=>document.getElementById(id),slug=new URL(location.href).searchParams.get('book')||'';
let book,page=-1,lastFocus=null;
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const reviewSuffix=isLocalReview()?'&review=1':'';
if(isLocalReview())document.querySelector('.back-link').href='index.html?review=1';
function setImage(img,path,alt){img.alt=alt;img.src=assetUrl(path);img.onerror=()=>{img.removeAttribute('src');img.alt='Imej belum dimuat naik: '+alt;};}
function openSign(word){lastFocus=document.activeElement;const d=$('signDialog');$('signTitle').textContent='BIM: '+word;
 setImage($('signBig'),'assets/bim/'+word+'.webp','Isyarat BIM '+word);if(d.showModal)d.showModal();else d.setAttribute('open','');$('closeSign').focus();}
function closeSign(){const d=$('signDialog');if(!d.open)return;if(d.close)d.close();else d.removeAttribute('open');lastFocus?.focus?.();}
$('closeSign').addEventListener('click',closeSign);$('signDialog').addEventListener('click',e=>{if(e.target===$('signDialog'))closeSign();});
function renderKeywords(text,words){const root=$('storyText');root.replaceChildren();
 const aliases=new Map(words.map(w=>[w.toLowerCase(),w]));if(aliases.has('jalan'))aliases.set('berjalan','jalan');
 const parts=text.split(/([A-Za-zÀ-ÿ]+)/g);
 for(const part of parts){const match=aliases.get(part.toLowerCase());if(!match){root.append(document.createTextNode(part));continue;}
 const button=make('button',part,'keyword');button.type='button';button.setAttribute('aria-label','Lihat isyarat '+match);button.addEventListener('click',()=>openSign(match));root.append(button);}
}
function showPage(n){page=Math.min(book.pages.length-1,Math.max(n,0));const p=book.pages[page],final=page===book.pages.length-1;
 $('coverStage').hidden=true;$('pageStage').hidden=false;
 $('storyHeading').textContent=p.heading;renderKeywords(p.text,p.bimVocabulary);
 setImage($('storyImage'),p.image,'Ilustrasi cerita '+p.heading);
 const list=$('signList');list.replaceChildren();
 for(const word of p.bimVocabulary){const btn=make('button',undefined,'sign-card');btn.type='button';btn.setAttribute('aria-label','Perbesar isyarat '+word);
 const box=make('span',undefined,'sign-visual'),image=make('img');setImage(image,'assets/bim/'+word+'.webp','Isyarat '+word);
 box.append(image);btn.append(box,make('strong',word));btn.addEventListener('click',()=>openSign(word));list.append(btn);}
 list.scrollLeft=0;$('pagePosition').textContent=(page+1)+' / '+book.pages.length;
 $('prevPage').disabled=page===0;$('nextPage').textContent=final?'Selesai Baca · Kuiz ›':'Seterusnya ›';
 $('summary').hidden=!final;
 const saved=readProgress(slug).visited,visited=Array.isArray(saved)?saved:[];saveProgress(slug,{visited:[...new Set([...visited,page+1])].filter(Number.isInteger).sort((a,b)=>a-b),lastPage:page+1});
 window.scrollTo({top:0,behavior:'instant'});
}
$('startBook').onclick=()=>showPage(0);$('prevPage').onclick=()=>showPage(page-1);
$('nextPage').onclick=()=>{if(page<book.pages.length-1){showPage(page+1);return;}
 saveProgress(slug,{readComplete:true,finishedReadingAt:new Date().toISOString()});
 location.assign('quiz.html?book='+encodeURIComponent(slug)+reviewSuffix);};
document.addEventListener('keydown',e=>{if($('signDialog').open||['BUTTON','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight'&&page>=0&&page<book.pages.length-1)showPage(page+1);if(e.key==='ArrowLeft'&&page>0)showPage(page-1);});
try{const result=await loadBook(slug);book=result.book;$('bookTitle').textContent=book.title;$('coverTitle').textContent=book.title;
 $('bookCredit').textContent='Penulis: '+book.author+' · '+book.pages.length+' halaman';document.title=book.title+' — SMARTLIBverse';
 setImage($('coverImage'),book.cover,'Kulit '+book.title);
 $('summaryText').textContent=book.summary100Words;$('moralText').textContent=book.moralValues.join(' · ');
 if(result.entry.status!=='published')$('status').textContent='Pratonton draf untuk semakan guru.';}
catch{$('coverStage').hidden=true;$('status').textContent='Buku belum diterbitkan atau gagal dimuatkan. Sila kembali ke Cerita Bergambar.';}
