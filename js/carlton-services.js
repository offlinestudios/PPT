(() => {
 const dialog=document.querySelector('#carlton-service-dialog');
 if(!dialog)return;
 const services=JSON.parse(document.querySelector('#carlton-service-data').textContent);
 let opener;
 document.querySelectorAll('[data-service]').forEach(button=>button.addEventListener('click',()=>{
  const service=services.find(item=>item.key===button.dataset.service);
  if(!service)return;
  opener=button;
  dialog.querySelector('h2').textContent=service.title;
  for(const [selector,key] of [['.service-size','size'],['.service-spec','spec'],['.service-note','note']])dialog.querySelector(selector).textContent=service[key];
  dialog.querySelector('.service-government').href=service.url;
  dialog.showModal();document.body.classList.add('service-details-open');
  dialog.querySelector('.service-dialog-close').focus();
 }));
 dialog.querySelector('.service-dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{document.body.classList.remove('service-details-open');opener?.focus();});
 // The booking controller handles the same click next; close the top-layer sheet first.
 window.addEventListener('click',event=>{if(dialog.open&&event.target.closest('#carlton-service-dialog [data-book]'))dialog.close();},true);
})();
