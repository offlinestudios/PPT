const assert=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom');
(async()=>{
 for(const file of ['canadian-passport-photos.html','passport-photos.html']){
  const dom=new JSDOM(fs.readFileSync(file,'utf8'),{url:'https://www.passportphototoronto.com/'+file,runScripts:'outside-only'}),w=dom.window,d=w.document,main=d.querySelector('main'),markup=main.innerHTML;
  for(const script of d.querySelectorAll('script[src^="js/landing-"]'))w.eval(fs.readFileSync(script.getAttribute('src').split('?')[0],'utf8'));
  assert.equal(d.querySelector('main'),main);assert.equal(main.innerHTML,markup,'hydration must not repaint content');assert.equal(d.querySelectorAll('#visit iframe').length,0);
  const choice=d.querySelector('select#document');if(choice){choice.value='german-passport';choice.dispatchEvent(new w.Event('change'));assert.match(d.querySelector('#requirements').textContent,/light-grey/);}
  assert.equal(d.querySelectorAll('link[rel=stylesheet][href^="css/"]').length,0);
  dom.window.close();
 }
 for(const studio of ['mccaul','carlton']){
  const id=studio==='carlton'?'LV053D3F53X24':'L7T8SMADNB80P',url='https://square.site/appointments/buyer/widget/5fkwsauqjb7usp/'+id;
  for(const inline of [false,true]){
   const dom=new JSDOM(inline?'<div class="booker"><iframe src="'+url+'"></iframe></div>':'<body></body>',{url:'https://www.passportphototoronto.com/scheduling.html?studio='+studio,runScripts:'outside-only'}),w=dom.window,payloads=[];
   w.fetch=async(_url,options)=>{payloads.push(JSON.parse(options.body));return {ok:true,status:202}};
   w.eval(fs.readFileSync('js/redesign.js','utf8'));
   if(!inline)w.document.dispatchEvent(new w.CustomEvent('ppt:booking-open',{detail:{studio,url,surface:'booking_modal'}}));
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(payloads.length,1);assert.equal(payloads[0].event,'square_booking_page_view');assert.equal(payloads[0].square_booking_url,url);assert.equal(payloads[0].matching_strategy,'time_window_approximation');
   w.document.dispatchEvent(new w.CustomEvent('ppt:booking-open',{detail:{studio,url,surface:'booking_modal'}}));await new Promise(resolve=>setImmediate(resolve));assert.equal(payloads.length,1,'repeat opening should deduplicate');dom.window.close();
  }
 }
 console.log('PASS: static content preserved, hub requirements work, no discarded map, accepted booking event once per studio for modal and inline entry.');
})();
