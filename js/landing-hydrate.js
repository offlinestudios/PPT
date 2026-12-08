/* Enhance the pre-rendered page without replacing its content or loading a discarded map. */
(() => {
 'use strict';
 const documentChoice=document.querySelector('#document');
 documentChoice?.addEventListener('change',()=>{
  const key=documentChoice.value,requirements=document.querySelector('#requirements');
  if(requirements&&window.renderPhotoRequirements){
   requirements.innerHTML=window.renderPhotoRequirements(key,'Both');
   if(['french-passport','german-passport'].includes(key))requirements.querySelector('h3')?.insertAdjacentHTML('afterend','<p class="country-background-note">We use a light-grey background for your '+(key==='french-passport'?'French':'German')+' passport photo.</p>');
  }
 });
 const modal=document.querySelector('#sample-dialog'),trigger=document.querySelector('.sample-zoom-trigger'),sample=document.querySelector('#sample-image');
 if(!modal||!trigger||!sample)return;
 const image=modal.querySelector('img'),output=modal.querySelector('output');let zoom=1;
 const setZoom=value=>{zoom=Math.max(1,Math.min(3,value));image.style.width=(zoom*100)+'%';output.textContent=Math.round(zoom*100)+'%';modal.querySelector('[data-zoom="out"]').disabled=zoom===1;modal.querySelector('[data-zoom="in"]').disabled=zoom===3;};
 trigger.addEventListener('click',()=>{image.src=sample.currentSrc||sample.src;image.alt=sample.alt;setZoom(1);modal.showModal();modal.querySelector('.zoom-close').focus();});
 modal.querySelector('.zoom-close').addEventListener('click',()=>modal.close());
 modal.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>setZoom(button.dataset.zoom==='reset'?1:zoom+(button.dataset.zoom==='in'?.5:-.5))));
 modal.addEventListener('close',()=>trigger.focus());
})();
