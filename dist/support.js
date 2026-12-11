// A donation link is shown only after the site owner supplies their payment page.
(async()=>{
 try{
  const response=await fetch('support.json?v=1');if(!response.ok)return;
  const config=await response.json();if(!config.url)return;
  const url=new URL(config.url);if(url.protocol!=='https:'||url.username||url.password)return;
  const button=document.createElement('button');button.className='support-trigger';button.textContent='♡ '+(config.label||'打赏支持');
  const dialog=document.createElement('dialog');dialog.className='support-dialog';dialog.setAttribute('aria-labelledby','support-title');
  const close=document.createElement('button');close.className='support-close';close.setAttribute('aria-label','关闭打赏');close.textContent='×';close.onclick=()=>dialog.close();
  const title=document.createElement('h2');title.id='support-title';title.textContent='支持这本图鉴';
  const description=document.createElement('p');description.textContent='如果这本图鉴帮到了你，可以自愿打赏支持作者。浏览图鉴无需付费。';
  const recipient=document.createElement('p');recipient.className='support-recipient';recipient.textContent='收款方：'+(config.recipient||'图鉴作者');
  const link=document.createElement('a');link.className='support-pay';link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent='前往打赏页面 ↗';
  const note=document.createElement('small');note.textContent='将在 '+url.hostname+' 打开收款页面，金额由你决定。';
  dialog.append(close,title,description,recipient,link,note);document.body.append(dialog);document.querySelector('.side-divider').before(button);
  button.onclick=()=>dialog.showModal();dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
 }catch{ /* A missing payment configuration must not interrupt the atlas. */ }
})();
