// Shared finish action. Readers retain ownership of their progress format.
window.bindBookFinish = function(button, remaining, persist, catalog){
 button.addEventListener('click',async()=>{
  const left=remaining();
  const status=document.getElementById('finish-status');
  if(left){status.textContent='Baki '+left+' halaman untuk menamatkan bacaan.';return;}
  try{persist();}catch{
   status.textContent='Bacaan selesai dalam sesi ini. Kemajuan tidak dapat disimpan. ';
   const back=document.createElement('a');back.href=catalog;back.textContent='Kembali ke rak buku';status.append(back);return;
  }
  if(document.fullscreenElement){try{await document.exitFullscreen();}catch{}}
  const url=new URL(catalog,location.href);url.searchParams.set('selesai','1');location.assign(url);
 });
};
