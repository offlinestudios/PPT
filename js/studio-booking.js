/* One location-aware booking controller for every local site entry point. */
(() => {
 'use strict';
 const studios={
  mccaul:{id:'L7T8SMADNB80P',name:'McCaul Street',address:'63 McCaul St, Toronto, ON M5T 2W7'},
  carlton:{id:'LV053D3F53X24',name:'Carlton Street',address:'27 Carlton St, Unit 507, Toronto, ON M5B 1L4 · Buzz 507 after 5 pm on weekdays and on weekends'}
 };
 const widget=key=>'https://square.site/appointments/buyer/widget/5fkwsauqjb7usp/'+studios[key].id;
 const booking=key=>'https://book.squareup.com/appointments/5fkwsauqjb7usp/location/'+studios[key].id+'/services';
 const modal=document.querySelector('.appointment-dialog,.book-overlay');
 let opener,timer,active,loaded=false,started=0,background=[];
 const isDialog=modal?.tagName==='DIALOG';
 let frame=modal?.querySelector('iframe');
 const closeButton=modal?.querySelector('.appointment-close,.book-close,button');
 const heading=modal?.querySelector('.book-head .t,h2');
 let feedback;
 if(modal){
  modal.querySelectorAll('.appointment-loading,.appointment-backup').forEach(el=>el.remove());
  feedback=document.createElement('div');feedback.className='studio-booking-feedback';
  feedback.innerHTML='<p class="booking-address"></p><p role="status" aria-live="polite"></p><a target="_blank" rel="noopener">Open booking in a new tab</a>';
  (modal.querySelector('.book-frame')||frame).before(feedback);
 }
 function wait(){
  clearTimeout(timer);
  const status=feedback.querySelector('[role=status]');
  status.textContent=loaded?'Appointments may take a moment to appear below.':'Loading available appointments… One moment.';
  if(!loaded)timer=setTimeout(()=>{status.textContent='Still loading? Open booking in a new tab.';},Math.max(0,8000-(Date.now()-started)));
 }
 function open(key,trigger){
  if(!studios[key]||!modal)return;
  opener=trigger;const studio=studios[key];
  modal.setAttribute('aria-label','Book at '+studio.name);
  if(heading)heading.textContent='Book at '+studio.name;
  feedback.querySelector('.booking-address').textContent=studio.address;
  feedback.querySelector('a').href=booking(key);
  if(active!==key){
   // A new frame prevents late events from the previous studio clearing loading feedback.
   const fresh=frame.cloneNode(false);fresh.removeAttribute('src');frame.replaceWith(fresh);frame=fresh;
   active=key;loaded=false;started=Date.now();frame.title='Book at '+studio.name+' — Square';frame.loading='eager';
   frame.addEventListener('load',()=>{if(frame!==fresh)return;loaded=true;clearTimeout(timer);feedback.querySelector('[role=status]').textContent='Appointments may take a moment to appear below.';});
   frame.src=widget(key);
  }
  if(isDialog){if(!modal.open)modal.showModal();document.body.classList.add('appointment-open');}
  else{document.body.classList.add('book-open');background=[...document.body.children].filter(el=>el!==modal&&!el.inert&&!/^(SCRIPT|STYLE)$/.test(el.tagName));background.forEach(el=>el.inert=true);}
  wait();closeButton?.focus();
  document.dispatchEvent(new CustomEvent('ppt:booking-open',{detail:{studio:key,url:widget(key),surface:'booking_modal'}}));
 }
 function cleanup(){clearTimeout(timer);document.body.classList.remove('book-open','appointment-open');background.forEach(el=>el.inert=false);background=[];opener?.focus();}
 function close(){if(isDialog&&modal.open)modal.close();else cleanup();}
 modal?.addEventListener('close',cleanup);
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-book],a[href^="scheduling.html"]');
  if(!trigger||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||trigger.getAttribute('aria-disabled')==='true'||trigger.disabled)return;
  const key=trigger.dataset.bookStudio||new URL(trigger.href||location.href,location.href).searchParams.get('studio')||'mccaul';
  if(!studios[key]||!modal)return;
  e.preventDefault();e.stopImmediatePropagation();open(key,trigger);
 },true);
 closeButton?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();close();},true);
 modal?.addEventListener('click',e=>{if(e.target.classList.contains('book-backdrop'))close();if(isDialog&&e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
 document.addEventListener('keydown',e=>{
  if(!modal||!(isDialog?modal.open:document.body.classList.contains('book-open')))return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
  if(e.key==='Tab'&&!isDialog){const nodes=[...modal.querySelectorAll('button,a[href],iframe')].filter(el=>!el.disabled);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 },true);
 const select=document.querySelector('#schedule-studio');let inline=document.querySelector('.booker iframe');
 if(select&&inline){
  const params=new URLSearchParams(location.search);select.value=studios[params.get('studio')]?params.get('studio'):'mccaul';
  const status=document.createElement('p');status.className='schedule-loading';status.setAttribute('role','status');status.setAttribute('aria-live','polite');inline.parentElement.before(status);
  let loadingTimer;
  const update=()=>{
   const key=select.value;document.querySelector('#schedule-address').textContent=studios[key].address;document.querySelector('#schedule-fallback').href=booking(key);
   clearTimeout(loadingTimer);status.textContent='Loading available appointments…';
   const fresh=inline.cloneNode(false);fresh.removeAttribute('src');inline.replaceWith(fresh);inline=fresh;
   fresh.title='Book at '+studios[key].name+' — Square';fresh.loading='eager';fresh.setAttribute('aria-busy','true');
   fresh.addEventListener('load',()=>{if(inline!==fresh)return;clearTimeout(loadingTimer);status.textContent='Appointments may take a moment to appear below.';fresh.removeAttribute('aria-busy');});
   loadingTimer=setTimeout(()=>{status.textContent='Still loading? Use the link above to open booking in a new tab.';},8000);
   fresh.src=widget(key);const url=new URL(location.href);url.searchParams.set('studio',key);history.replaceState(null,'',url);
   document.dispatchEvent(new CustomEvent('ppt:booking-open',{detail:{studio:key,url:widget(key),surface:'inline_scheduler'}}));
  };
  select.addEventListener('change',update);update();
 }
})();
