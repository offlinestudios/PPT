(() => {
 const documentSelect=document.querySelector('#photo-document'),studioSelect=document.querySelector('#journey-studio');
 const catalog=window.PHOTO_CATALOG || {};
 Object.entries(catalog).forEach(([key,item])=>{const option=document.createElement('option');option.value=key;option.textContent=item.name;documentSelect.append(option);});
 let studio='mccaul';
 function update(){
  const item=catalog[documentSelect.value];
  document.querySelector('.finder-inputs fieldset').hidden=!item;
  const format=document.querySelector('[name="photo-format"]:checked').value;
  const description={prints:'Two prints',digital:'Digital file',both:'Prints + digital'}[format];
  const price=format==='both'?'39.99':'24.99';
  
  document.querySelector('.finder-result').hidden=false;
  document.querySelectorAll('[data-document]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.document===documentSelect.value)));
  document.querySelector('.finder-grid').classList.add('has-document');
  document.querySelector('#journey-document').textContent=item?item.name+' photos':'Choose your studio.';
  document.querySelector('#journey-format').textContent=item?description+' · $'+price+' CAD + tax':'Photos from $24.99 CAD + tax.';
  const req=document.querySelector('#journey-requirements');req.href=item?item.file:'services.html';req.hidden=!item;req.textContent=item?'View '+item.name+' requirements':'Explore photo requirements';
  const carlton=studio==='carlton';studioSelect.value=studio;
  document.querySelector('#journey-arrival').textContent=carlton?'27 Carlton St, Unit 507 · Buzz 507':'63 McCaul St · Inside Offline Studios · Walk-ins welcome';
  const next=document.querySelector('#journey-next');next.href='scheduling.html?studio='+studio;next.dataset.bookStudio=studio;next.removeAttribute('aria-disabled');next.textContent='Book an appointment';
  document.querySelector('#journey-booking-note').textContent='Confirm your service and appointment time in Square.';
  document.querySelector('#journey-directions').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(carlton?'27 Carlton St Toronto':'63 McCaul St Toronto');
  document.querySelector('#final-studio').value=studio;const finalBook=document.querySelector('#final-book');finalBook.textContent='Book an appointment';finalBook.href='scheduling.html?studio='+studio;finalBook.dataset.bookStudio=studio;finalBook.removeAttribute('aria-disabled');document.querySelector('#final-booking-note').textContent=(carlton?'Carlton Street':'McCaul Street')+' · Book online with Square.';
  document.querySelector('#journey-status').textContent=(item?item.name+'. ':'')+(carlton?'Carlton Street':'McCaul Street')+' studio selected.';
 }
 document.addEventListener('studio-changed',e=>{studio=e.detail.key;update();});
 studioSelect.addEventListener('change',()=>{studio=studioSelect.value;document.dispatchEvent(new CustomEvent('studio-select',{detail:{key:studio,trigger:studioSelect}}));update();});
 document.querySelectorAll('[data-document]').forEach(button=>button.addEventListener('click',()=>{documentSelect.value=button.dataset.document;update();}));
 documentSelect.addEventListener('change',update);document.querySelectorAll('[name="photo-format"]').forEach(input=>input.addEventListener('change',update));
 document.querySelector('#final-studio').addEventListener('change',e=>{studio=e.target.value;document.dispatchEvent(new CustomEvent('studio-select',{detail:{key:studio,trigger:e.target}}));update();});
 update();
})();
(() => {
 const wide=matchMedia('(min-width:701px)');
 const update=()=>document.querySelectorAll('.footer-group').forEach(group=>group.open=wide.matches);
 wide.addEventListener('change',update);update();
})();
