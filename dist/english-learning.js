(()=>{
 const rates=[.65,1,1.35];let rateIndex=1,active=null;
 const supported='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
 const label=()=>['慢速','正常','快速'][rateIndex];
 function speak(text,button){
  if(!supported){document.querySelector('#toast').textContent='此浏览器不支持英文朗读。';return}
  speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=rates[rateIndex];active=button;
  utterance.onend=utterance.onerror=()=>{if(active===button)button.classList.remove('playing')};
  button?.classList.add('playing');speechSynthesis.speak(utterance);
 }
 document.addEventListener('click',event=>{
  const speed=event.target.closest('[data-pronounce-speed]');
  if(speed){rateIndex=(rateIndex+1)%rates.length;document.querySelectorAll('[data-pronounce-speed]').forEach(x=>x.textContent='语速：'+label());return}
  const target=event.target.closest('[data-pronounce]');
  if(target){event.preventDefault();speak(target.dataset.pronounce,target)}
 });
 document.addEventListener('keydown',event=>{const t=event.target.closest?.('[data-pronounce]');if(t&&(event.key==='Enter'||event.key===' ')){event.preventDefault();speak(t.dataset.pronounce,t)}});
 function decorateDetail(){
  const subtitle=document.querySelector('.detail-heading .subtitle');
  if(!subtitle||subtitle.dataset.learning)return;
  const text=subtitle.textContent.trim();if(!text)return;
  subtitle.dataset.learning='true';subtitle.textContent='';
  const word=document.createElement('span');word.className='pronounce detail-pronounce';word.tabIndex=0;word.setAttribute('role','button');word.dataset.pronounce=text;word.setAttribute('aria-label','朗读英文 '+text);word.textContent=text+' 🔊';
  const hint=document.createElement('span');hint.className='learning-hint';hint.textContent='点击英文朗读';
  const speed=document.createElement('button');speed.type='button';speed.className='speed-control';speed.dataset.pronounceSpeed='true';speed.textContent='语速：'+label();
  subtitle.append(word,hint,speed);
 }
 new MutationObserver(decorateDetail).observe(document.documentElement,{childList:true,subtree:true});decorateDetail();
 function renderStudy(query=''){
  const root=document.querySelector('#english-study-list');if(!root)return;
  const terms=(window.atlasData||[]).filter(item=>!query||[item.en,item.name,item.key].join(' ').toLowerCase().includes(query.toLowerCase())).slice(0,160);
  root.innerHTML='';
  for(const item of terms){
   const row=document.createElement('button');row.type='button';row.className='study-term';row.dataset.pronounce=item.en;row.setAttribute('aria-label','朗读 '+item.en);
   const english=document.createElement('strong');english.textContent=item.en+' 🔊';
   const chinese=document.createElement('span');chinese.textContent=item.name+' · '+item.category;
   row.append(english,chinese);root.append(row);
  }
  const count=document.querySelector('#english-study-count');if(count)count.textContent=`${terms.length} 个英文词汇${terms.length===160?'（继续搜索可缩小范围）':''}`;
 }
 function openStudy(){const dialog=document.querySelector('#english-study');if(!dialog)return;renderStudy();dialog.showModal();document.querySelector('#english-study-search')?.focus()}
 document.addEventListener('click',event=>{if(event.target.closest('#english-learning-open'))openStudy();if(event.target.closest('#english-study-close'))document.querySelector('#english-study')?.close()});
 document.addEventListener('input',event=>{if(event.target.id==='english-study-search')renderStudy(event.target.value)});
 window.addEventListener('atlas-data-ready',()=>renderStudy());
 window.addEventListener('pagehide',()=>supported&&speechSynthesis.cancel());
 window.atlasEnglish={speak,getRate:label,setRate(value){rateIndex=rates.indexOf(value);if(rateIndex<0)rateIndex=1;}};
})();
