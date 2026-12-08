/* Shared visible studio information; also applied during static generation. */
function applyStudioContent(d){
 const service=d.body.hasAttribute('data-photo-service');const main=d.querySelector('main');if(!main)return;
 const cards=`<section class="both-studios" id="studio-options" aria-labelledby="both-studios-title"><h2 id="both-studios-title">Choose your studio</h2><div class="both-studio-grid"><article><h3>McCaul Street</h3><address>63 McCaul St<br>Toronto, ON M5T 2W7</address><p>Inside Offline Studios</p><a href="tel:+14169862677">(416) 986-2677</a><div class="both-actions"><a class="btn button" href="scheduling.html" data-book>Book McCaul</a><a class="studio-directions" href="https://www.google.com/maps/dir/?api=1&destination=63+McCaul+St,+Toronto" target="_blank" rel="noopener">Directions</a></div><p class="studio-small">Walk-ins welcome.</p></article><article><h3>Carlton Street</h3><address>27 Carlton St, Unit 507<br>Toronto, ON M5B 1L4</address><p>Buzz <strong>507</strong> after 5 pm on weekdays and on weekends</p><a href="tel:+14372243755">(437) 224-3755</a><div class="both-actions"><a class="btn button" href="scheduling.html?studio=carlton" data-book data-book-studio="carlton">Book Carlton</a><a class="studio-directions" href="https://www.google.com/maps/dir/?api=1&destination=27+Carlton+St,+Toronto" target="_blank" rel="noopener">Directions</a></div><p class="studio-small">Book online with Square.</p></article></div><p class="both-hours">Both studios: Mon–Fri, 9 am–7 pm · Sat–Sun, noon–6 pm</p></section>`;
 if(service){
  const panel=d.querySelector('.selector');if(panel){
   panel.querySelector('h2').textContent='Book your visit';
   panel.querySelectorAll('.choices,.spec,.option-intro,.price-note,label:not([for])').forEach(e=>e.hidden=true);
   const documentLabel=panel.querySelector('label[for="document"]');if(documentLabel)documentLabel.textContent='Photo requirements (optional)';
   if(!panel.querySelector('.booking-price-summary'))panel.querySelector('h2').insertAdjacentHTML('afterend','<p class="booking-price-summary">Prints or digital <strong>$24.99</strong> · Both <strong>$39.99</strong><br><span>CAD + tax. Choose your service in the booking window.</span></p>');
  }
  const included=d.querySelector('#included');if(included){included.querySelector('.eyebrow')?.remove();included.querySelector('h2').textContent='Included with your visit';}

  const intro=d.querySelector('.arrival-visit');if(intro)intro.innerHTML='<a class="arrival-address" href="#visit">Two Toronto studios<span>McCaul Street · Carlton Street</span></a><div class="arrival-availability"><strong>Same hours at both studios</strong><span>Mon–Fri 9–7 · Sat–Sun noon–6</span></div>';
  const visit=d.querySelector('#visit');if(visit&&!visit.querySelector('.both-studios')){visit.className='section studio-visit';visit.innerHTML=cards;}
  const selector=d.querySelector('.selector');if(selector&&!d.querySelector('#booking-studio')){const book=selector.querySelector('[data-book]');if(book)book.insertAdjacentHTML('beforebegin','<div class="booking-studio-field"><label for="booking-studio">Your studio</label><select id="booking-studio"><option value="mccaul">McCaul Street · 63 McCaul St</option><option value="carlton">Carlton Street · Unit 507</option></select><p id="studio-booking-status" aria-live="polite">Booking at 63 McCaul St.</p></div>');}
  const lead=d.querySelector('.closing-cta p');if(lead)lead.textContent='Choose McCaul Street or Carlton Street. The same photo services, prices and opening hours at both studios.';
 }else if(!d.body.classList.contains('payment-page')&&!main.querySelector('.both-studios')&&!main.querySelector('.contact-studios')&&!main.querySelector('.location-grid')&&!main.querySelector('.map-hero')&&!main.querySelector('#locations')){
  const host=main.querySelector('.page')||main;host.insertAdjacentHTML('beforeend',cards);
 }
 // Pricing leads to the studio choice instead of assuming McCaul.
 main.querySelectorAll('.tier [data-book]').forEach(b=>{const a=d.createElement('a');a.className=b.className;a.href='#studio-options';a.textContent='Choose your studio';b.replaceWith(a);});
 // Explicit labels avoid silently sending Carlton customers to McCaul booking.
 main.querySelectorAll('[data-book]').forEach(e=>{if(!e.dataset.bookStudio&&!e.closest('.selector')&&!e.closest('.both-studios')&&!e.closest('.map-hero')&&!e.closest('.contact-studios')&&!e.closest('.location-grid')){e.setAttribute('aria-label','Book an appointment at McCaul Street');if(!e.querySelector('svg'))e.textContent='Book McCaul';}});
}
if(typeof module!=='undefined'&&module.exports)module.exports=applyStudioContent;
else {if(!document.body.hasAttribute('data-static-landing'))applyStudioContent(document);const select=document.querySelector('#booking-studio');if(select){
 const targets=()=>[...document.querySelectorAll('.selector [data-book],.sticky [data-book],.closing-cta [data-book]')];
 const update=()=>{const key=select.value,carlton=key==='carlton';targets().forEach(e=>{e.textContent=carlton?'Book Carlton':'Book McCaul';e.setAttribute('aria-label','Book an appointment at '+(carlton?'Carlton Street':'McCaul Street'));e.dataset.bookStudio=key;e.setAttribute('href','scheduling.html?studio='+key);e.removeAttribute('aria-disabled');});document.querySelector('#studio-booking-status').textContent=carlton?'27 Carlton St, Unit 507 · Buzz 507 after 5 pm on weekdays and on weekends.':'Booking at 63 McCaul St.';const dir=document.querySelector('.sticky a:not([data-book])');if(dir)dir.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(carlton?'27 Carlton St, Toronto':'63 McCaul St, Toronto');};
 const requestedStudio=new URLSearchParams(location.search).get('studio');if(requestedStudio==='carlton'||requestedStudio==='mccaul')select.value=requestedStudio;
 select.addEventListener('change',update);update();
}}
