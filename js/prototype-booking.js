/* Keep booking usable independently of map startup or Square's response time. */
(()=>{
 const dialog=document.querySelector('.appointment-dialog');
 const frame=dialog.querySelector('iframe'),status=dialog.querySelector('.appointment-loading'),backup=dialog.querySelector('.appointment-backup');
 let opener,timer,loaded=false,started=0;
 function waiting(){
  clearTimeout(timer);
  if(status)status.hidden=loaded;
  if(backup)backup.hidden=true;
  if(!loaded)timer=setTimeout(()=>{if(dialog.open&&backup)backup.hidden=false;},Math.max(0,8000-(Date.now()-started)));
 }
 frame.addEventListener('load',()=>{if(!frame.getAttribute('src'))return;loaded=true;clearTimeout(timer);if(status)status.hidden=true;if(backup)backup.hidden=true;});
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href="scheduling.html"]');
  if(!link||link.getAttribute('aria-disabled')==='true'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();opener=link;
  if(!frame.getAttribute('src')){started=Date.now();frame.src='https://square.site/appointments/buyer/widget/5fkwsauqjb7usp/L7T8SMADNB80P';}
  dialog.showModal();waiting();document.body.classList.add('appointment-open');dialog.querySelector('button').focus();
 });
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{clearTimeout(timer);document.body.classList.remove('appointment-open');opener?.focus();});
})();
