const assert=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom');
(async()=>{
 const dom=new JSDOM(fs.readFileSync('location-carlton.html','utf8'),{url:'https://www.passportphototoronto.com/location-carlton.html',runScripts:'outside-only'}),w=dom.window;
 const sent=[];w.fetch=async(_,options)=>{sent.push(JSON.parse(options.body));return {ok:true}};
 w.eval(fs.readFileSync('js/redesign.js','utf8'));
 for(const [studio,id] of [['mccaul','L7T8SMADNB80P'],['carlton','LV053D3F53X24']]){
  w.document.dispatchEvent(new w.CustomEvent('ppt:booking-open',{detail:{studio,url:'https://square.site/appointments/buyer/widget/5fkwsauqjb7usp/'+id,surface:'booking_modal'}}));
  await new Promise(resolve=>setImmediate(resolve));
 }
 const views=sent.filter(x=>x.event==='square_booking_page_view');
 assert(views.some(x=>x.square_booking_url.endsWith('L7T8SMADNB80P')));
 assert(views.some(x=>x.square_booking_url.endsWith('LV053D3F53X24')));
 const sheet=w.document.querySelector('#carlton-service-dialog');sheet.showModal=()=>sheet.open=true;sheet.close=()=>{sheet.open=false;sheet.dispatchEvent(new w.Event('close'))};
 w.eval(fs.readFileSync('js/studio-booking.js','utf8'));w.eval(fs.readFileSync('js/carlton-services.js','utf8'));
 w.document.querySelector('[data-service=pr]').click();assert(sheet.open);assert.match(sheet.querySelector('h2').textContent,/PR/);
 sheet.querySelector('[data-book]').click();assert(!sheet.open);assert(w.document.body.classList.contains('book-open'));assert.match(w.document.querySelector('.book-overlay iframe').src,/LV053D3F53X24$/);
 w.close();console.log('PASS: switching studios records both destinations; service sheet hands off to Carlton booking.');
})().catch(e=>{console.error(e);process.exit(1)});
