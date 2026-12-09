// All chapters use the same exit controls, including inside native iframe fullscreen.
const menu=document.querySelector('#bookChooser nav');
menu.addEventListener('click',async event=>{
  const link=event.target.closest('a');
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey)return;
  event.preventDefault();
  const chapter=Number(location.pathname.match(/\/halaman-(\d+)\//)?.[1]);
  if(chapter>=1&&chapter<=6){
    try{sessionStorage.setItem('smartlibverse_ali_abu_chapter',String(chapter));}catch{}
  }
  if(document.fullscreenElement)try{await document.exitFullscreen();}catch{}
  window.top.location.href=link.href;
});
