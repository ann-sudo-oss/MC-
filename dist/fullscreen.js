(()=>{
 const button=document.createElement('button');button.id='atlas-fullscreen';button.textContent='⛶ 全屏';button.title='进入全屏 / Esc 退出';
 document.querySelector('.header-right')?.prepend(button);
 button.addEventListener('click',async()=>{
  try{if(document.fullscreenElement){await document.exitFullscreen();return}if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();return}}
  catch{}
  document.body.classList.toggle('atlas-expanded');button.textContent=document.body.classList.contains('atlas-expanded')?'退出展开':'⛶ 全屏';
 });
 document.addEventListener('fullscreenchange',()=>{button.textContent=document.fullscreenElement?'退出全屏':'⛶ 全屏'});
})();
