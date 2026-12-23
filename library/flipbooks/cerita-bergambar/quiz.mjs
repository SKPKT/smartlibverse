import {loadBook,readProgress,saveProgress,isLocalReview} from './shared.mjs';
const $=id=>document.getElementById(id),slug=new URL(location.href).searchParams.get('book')||'',root=$('quizPanel');
const catalogHref='index.html'+(isLocalReview()?'?review=1':'');
document.querySelector('.back-link').href=catalogHref;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;root.append(n);return n;};
const link=(label,href)=>{const a=el('a',label,'back-link');a.href=href;return a;};
try{
 const {book}=await loadBook(slug);$('quizTitle').textContent='Kuiz · '+book.title;
 if(!readProgress(slug).readComplete){el('p','Sila baca semua halaman dahulu.');link('Baca Buku','reader.html?book='+encodeURIComponent(slug)+(isLocalReview()?'&review=1':''));}
 else{let step=0,selected=null,answered=false;
  function render(){root.replaceChildren();
   if(step>=book.comprehensionQuiz.length){saveProgress(slug,{quizCompleted:true});
    el('h2','Tahniah! Bacaan selesai.');el('p','Tiada markah diberikan. Kamu boleh kembali ke Plaza Mula.');
    const plaza=el('button','Kembali ke Plaza Mula');plaza.onclick=()=>location.assign('../../../index.html');
    const again=el('button','Cuba Lagi');again.onclick=()=>{step=0;render();};
    link('Cerita Bergambar',catalogHref);return;}
   selected=null;answered=false;const q=book.comprehensionQuiz[step];
   el('p','Soalan '+(step+1)+' / '+book.comprehensionQuiz.length);el('h2',q.question);
   const opts=el('div',undefined,'choices');q.options.forEach((answer,i)=>{const b=document.createElement('button');b.textContent=answer;b.type='button';
    b.onclick=()=>{selected=i;[...opts.children].forEach((o,j)=>o.setAttribute('aria-pressed',String(i===j)));};opts.append(b);});
   const feedback=el('p');feedback.setAttribute('role','status');const actions=el('div',undefined,'actions');
   function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;actions.append(b);return b;}
   const check=action('Semak',()=>{if(answered){step++;render();return;}if(selected===null){feedback.textContent='Pilih jawapan dahulu.';return;}
    if(selected===q.correctIndex){answered=true;feedback.textContent='Betul!';check.textContent='Soalan seterusnya';}else feedback.textContent='Cuba lagi atau tekan Lihat Jawapan.';});
   action('Lihat Jawapan',()=>{feedback.textContent='Jawapan: '+q.options[q.correctIndex];answered=true;check.textContent='Soalan seterusnya';});
   action('Langkau',()=>{step++;render();});
  }render();
 }
}catch{el('p','Kuiz belum tersedia. Sila kembali ke katalog.');link('Cerita Bergambar','index.html');}
