const fs=require('fs'),path=require('path');
module.exports=function(d){
 if(!d.body.classList.contains('unified-site'))return;
 d.querySelector('.appointment-head p')?.remove();
 // Upgrade existing Carlton controls in-place, preserving their layout and labels.
 for(const old of d.querySelectorAll('button[disabled],a[aria-disabled="true"]')){
  if(!/book|appointment/i.test(old.textContent))continue;
  const a=d.createElement('a');for(const attr of old.attributes)if(!['disabled','aria-disabled','type'].includes(attr.name))a.setAttribute(attr.name,attr.value);
  a.innerHTML=old.innerHTML;a.href='scheduling.html?studio=carlton';a.dataset.book='';a.dataset.bookStudio='carlton';a.setAttribute('aria-label','Book an appointment at Carlton Street');old.replaceWith(a);
 }
 for(const p of d.querySelectorAll('p')){
  if(/Online booking for Carlton Street is being updated|The Carlton Square booking link is being updated/.test(p.textContent))p.textContent='Book your Carlton Street appointment online. Buzz 507 after 5 pm on weekdays and on weekends.';
 }
 const clean=text=>text
  .replace(/Carlton’s online booking is being updated; call \(437\) 244-3755 to ask about your visit\./g,'Book Carlton online through its studio page.')
  .replace(/Book McCaul online; Carlton online booking coming soon\./gi,'Book either studio online.')
  .replace(/Carlton Street online booking is coming soon\./gi,'Book either studio online.')
  .replace(/(?:Carlton )?[Oo]nline booking (?:is )?(?:coming soon|being updated)\./g,'Book your appointment online.')
  .replace(/Call (?:us|the studio) (?:while online booking is being updated|before visiting to confirm availability)\./g,'Book your appointment online.')
  .replace(/Call ahead while online booking is being updated\./g,'Book your appointment online.');
 const walker=d.createTreeWalker(d.body,4);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){if(n.parentElement.closest('script,style'))continue;n.nodeValue=clean(n.nodeValue);}
 for(const meta of d.querySelectorAll('meta[content]'))meta.content=clean(meta.content);
 for(const address of d.querySelectorAll('address'))if(/27 Carlton/.test(address.textContent)&&!address.textContent.includes('M5B 1L4'))address.innerHTML=address.innerHTML.replace(/Toronto, ON(?! M5B)/g,'Toronto, ON M5B 1L4');
 for(const script of d.querySelectorAll('script[type="application/ld+json"]')){try{const data=JSON.parse(script.textContent);const visit=o=>{if(!o||typeof o!=='object')return;if(o.streetAddress&&/27 Carlton/.test(o.streetAddress))o.postalCode='M5B 1L4';for(const k of Object.keys(o)){if(typeof o[k]==='string')o[k]=clean(o[k]);else visit(o[k]);}};visit(data);script.textContent=JSON.stringify(data);}catch{}}
 for(const a of d.querySelectorAll('a[href^="scheduling.html"]')){
  const carlton=a.dataset.bookStudio==='carlton'||a.getAttribute('href').includes('studio=carlton');
  a.dataset.book='';if(carlton)a.dataset.bookStudio='carlton';
 }
 const footer=d.querySelector('.enterprise-footer a[href="scheduling.html"]');if(footer&&!d.querySelector('.enterprise-footer [data-book-studio="carlton"]'))footer.insertAdjacentHTML('afterend','<a href="scheduling.html?studio=carlton" data-book data-book-studio="carlton">Book Carlton</a>');
 for(const script of d.querySelectorAll('script[src]'))if(/\/(prototype-booking|booking-feedback)\.js/.test(script.src))script.remove();
 if(!d.querySelector('script[src^="js/studio-booking.js"]')){const script=d.createElement('script');script.src='js/studio-booking.js?v=1';script.defer=true;d.head.append(script);}
 if(!d.querySelector('link[href^="css/studio-booking.css"]')){const css=d.createElement('link');css.rel='stylesheet';css.href='css/studio-booking.css?v=1';d.head.append(css);}
 if(d.querySelector('.booker')){
  const page=d.querySelector('main .page');page.querySelector('h1').textContent='Book your appointment';page.querySelector('.lede').textContent='Choose your studio, then select your service and appointment time.';
  if(!d.querySelector('#schedule-studio')){page.querySelector('.split').insertAdjacentHTML('beforebegin','<div class="schedule-location"><label for="schedule-studio">Your studio</label><select id="schedule-studio"><option value="mccaul">McCaul Street · 63 McCaul St</option><option value="carlton">Carlton Street · 27 Carlton St, Unit 507</option></select><p id="schedule-address">63 McCaul St, Toronto, ON M5T 2W7</p><a id="schedule-fallback" href="https://book.squareup.com/appointments/5fkwsauqjb7usp/location/L7T8SMADNB80P/services" target="_blank" rel="noopener">Open booking in a new tab</a></div>');}
  const split=page.querySelector('.split,.schedule-calendar');split.querySelector('.hero-col')?.remove();split.className='schedule-calendar';page.querySelectorAll(':scope > section.info-card').forEach(el=>el.remove());d.querySelector('.booker iframe').removeAttribute('src');
 }
};
if(require.main===module){const {JSDOM}=require('jsdom'),root=path.join(__dirname,'..');for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){const dom=new JSDOM(fs.readFileSync(path.join(root,f),'utf8'));module.exports(dom.window.document);fs.writeFileSync(path.join(root,f),dom.serialize());dom.window.close();}}
