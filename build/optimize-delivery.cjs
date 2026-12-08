// Delivery-only changes: retain markup, CSS order, tracking and booking handlers.
const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const root=path.join(__dirname,'..'),manifest=require('./image-delivery.json'),jpeg=require('./jpeg-delivery.json');
function optimize(d){
 // Convert legacy and dynamically referenced JPEGs as well as main page photos.
 for(const img of d.images){const old=img.getAttribute('data-original-src')||img.getAttribute('src');if(jpeg[old]&&!manifest[old]){img.setAttribute('data-original-src',old);img.src=jpeg[old].src;img.setAttribute('decoding','async');}}
 if(!d.body.classList.contains('unified-site'))return;
 const maps=[...d.querySelectorAll('iframe[src*="www.google.com/maps/embed"],iframe[src*="maps.google.com/maps"],iframe[data-deferred-map-src]')];
 if(maps.length){
  maps.forEach(frame=>{if(frame.hasAttribute('src'))frame.dataset.deferredMapSrc=frame.getAttribute('src');frame.removeAttribute('src');});
  if(!d.querySelector('script[src^="js/map-embeds.js"]')){const script=d.createElement('script');script.src='js/map-embeds.js';script.defer=true;d.body.append(script);}
 }
 // The build already renders service content. Ship handlers, not a second renderer.
 if(d.body.hasAttribute('data-photo-service')){
  d.body.dataset.staticLanding='true';
  const app=d.querySelector('script[src^="js/landing-app.js"]');
  if(app)app.setAttribute('src','js/landing-hydrate.js');
  d.querySelectorAll('script[src^="js/landing-refinements.js"],script[src^="js/landing-choices.js"]').forEach(s=>s.remove());
  if(!d.querySelector('select#document'))d.querySelectorAll('script[src^="js/landing-catalog.js"],script[src^="js/landing-requirements.js"]').forEach(s=>s.remove());
 }
 // Inline the small local stylesheets in their existing cascade order. This
 // avoids 7–11 blocking round trips before mobile first paint; source CSS stays editable.
 for(const el of d.querySelectorAll('link[rel="stylesheet"][href^="css/"],style[data-delivery-css]')){
  const file=el.getAttribute('data-delivery-css')||el.getAttribute('href').split('?')[0];
  const source=fs.readFileSync(path.join(root,file),'utf8').replace(/url\((['"]?)\.\.\//g,'url($1');
  const style=d.createElement('style');style.setAttribute('data-delivery-css',file);style.textContent=source;
  if(el.media)style.setAttribute('media',el.media);el.replaceWith(style);
 }
 // Preserve vendor queues/configuration; postpone only their network loaders.
 let scheduler=d.querySelector('#after-content-loader');
 if(!scheduler){scheduler=d.createElement('script');scheduler.id='after-content-loader';d.head.prepend(scheduler);}
 scheduler.textContent=fs.readFileSync(path.join(__dirname,'after-content.js'),'utf8');
 d.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').forEach(script=>{script.dataset.afterContentSrc=script.getAttribute('src');script.removeAttribute('src');});
 for(const script of d.querySelectorAll('script:not([src])')){
  if(script.textContent.includes('pptAfterContent'))continue;
  if(script.textContent.includes('connect.facebook.net'))script.textContent=script.textContent.replace('s.parentNode.insertBefore(t,s)','window.pptAfterContent(()=>s.parentNode.insertBefore(t,s))');
  if(script.textContent.includes('googletagmanager.com/gtm.js'))script.textContent=script.textContent.replace('f.parentNode.insertBefore(j,f)','window.pptAfterContent(()=>f.parentNode.insertBefore(j,f))');
  if(script.textContent.includes('snap.licdn.com'))script.textContent=script.textContent.replace('s.parentNode.insertBefore(b, s)','window.pptAfterContent(()=>s.parentNode.insertBefore(b, s))');
 }
 // Download local page scripts together and run in document order after parsing.
 d.querySelectorAll('script[src^="js/"]').forEach(s=>{if(!s.hasAttribute('async'))s.setAttribute('defer','');});
 // One gtag loader can configure both existing destinations. Preserve config/event calls.
 const tags=[...d.querySelectorAll('script[src]')].filter(s=>s.getAttribute('src').startsWith('https://www.googletagmanager.com/gtag/js?'));
 tags.slice(1).forEach(s=>s.remove());
 // The shared design already uses system fonts, so these font downloads are unused.
 d.querySelectorAll('link[href*="fonts.googleapis.com"]').forEach(l=>l.remove());
 d.querySelectorAll('link[href*="font-awesome"]').forEach(l=>{l.media='print';l.setAttribute('onload',"this.media='all'");});
 if(!d.querySelector('[class*="fa-"]'))d.querySelectorAll('link[href*="font-awesome"]').forEach(l=>l.remove());
 d.querySelectorAll('script[src^="js/map-desktop.js"]').forEach(s=>s.setAttribute('src','js/map-desktop.js?v=preview-20261208'));
 d.querySelectorAll('link[href^="css/map-home.css"]').forEach(l=>l.href='css/map-home.css?v=preview-20261208');
 d.querySelectorAll('script[src^="js/landing-"],script[src^="js/studio-proof"]').forEach(s=>s.src=s.getAttribute('src').split('?')[0]+'?v=webp-20261208');
 const experience=d.querySelector('.map-experience');
 if(experience&&!d.querySelector('.map-preview')){
  d.querySelectorAll('head script:not([src])').forEach(s=>{if(s.textContent.includes('map-enhancement-pending'))s.remove();});
  const preview=d.createElement('div');preview.className='map-preview';
  preview.innerHTML='<picture><source media="(max-width:700px)" srcset="images/map-preview-mobile.webp"><img src="images/map-preview-desktop.webp" width="1280" height="740" alt="" fetchpriority="high"></picture><button type="button" class="map-activate" aria-controls="desktop-map">Explore interactive map</button>';
  for(const [key,x,y,mx,my]of [['mccaul',52.5,61.081,27.1795,75.625],['carlton',76.5625,39.7297,68.9744,50]]){
   const pin=d.querySelector('.map-plane [data-studio="'+key+'"]').cloneNode(true);pin.className='desktop-studio-pin '+key;pin.setAttribute('style',`--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%`);preview.append(pin);
  }
  for(const [name,x,y]of [['McCaul Street',48.4375,46.7568],['Carlton Street',85.3125,40.1351],['Yonge Street',76.875,57.973]]){const label=d.createElement('span');label.className='desktop-road-label';label.textContent=name;label.setAttribute('style',`left:${x}%;top:${y}%`);preview.append(label);}
  experience.prepend(preview);d.querySelector('.map-hero').classList.add('has-map-preview');
 }
 for(const img of d.querySelectorAll('img')){
  const original=img.getAttribute('data-original-src')||img.getAttribute('src'),entry=manifest[original];if(!entry)continue;
  img.setAttribute('data-original-src',original);
  const variants=entry.variants;
  img.setAttribute('src',variants[variants.length-1].src);
  img.setAttribute('srcset',variants.map(v=>`${v.src} ${v.width}w`).join(', '));
  if(!img.hasAttribute('sizes'))img.setAttribute('sizes',img.getAttribute('loading')==='lazy'?'auto, (max-width:700px) 90vw, 600px':'(max-width:700px) 90vw, 600px');
  if(img.getAttribute('loading')==='lazy'&&!img.getAttribute('sizes').startsWith('auto,'))img.setAttribute('sizes','auto, '+img.getAttribute('sizes'));
  img.setAttribute('decoding','async');
  if(img.parentElement?.classList.contains('split')&&img.parentElement.querySelector('.hero-col')){img.loading='eager';img.setAttribute('fetchpriority','high');img.sizes='(max-width:700px) 90vw, 600px';}
  if(img.classList.contains('location-photo'))img.setAttribute('fetchpriority','high');
 }
 // Discover the first-screen photo before parsing styles and body content.
 d.querySelectorAll('link[data-delivery-preload]').forEach(link=>link.remove());
 const hero=d.querySelector('img.location-photo,.split:has(.hero-col)>img');
 if(hero){const link=d.createElement('link');link.rel='preload';link.as='image';link.href=hero.getAttribute('src');link.setAttribute('data-delivery-preload','');link.setAttribute('fetchpriority','high');for(const [from,to]of [['srcset','imagesrcset'],['sizes','imagesizes']])if(hero.hasAttribute(from))link.setAttribute(to,hero.getAttribute(from));d.head.prepend(link);}
 const charset=d.querySelector('meta[charset]');if(charset)d.head.prepend(charset);
 for(const e of d.querySelectorAll('link[rel=stylesheet][href^="css/"],script[src^="js/"]')){const a=e.tagName==='SCRIPT'?'src':'href',file=e.getAttribute(a).split('?')[0],p=path.join(root,file);if(fs.existsSync(p))e.setAttribute(a,file+'?v='+require('crypto').createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0,10));}
}
module.exports=optimize;
if(require.main===module){require('./update-webp-references.cjs');let n=0;for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){const p=path.join(root,f),html=fs.readFileSync(p,'utf8'),dom=new JSDOM(html);optimize(dom.window.document);const output=dom.serialize();if(output!==html){fs.writeFileSync(p,output);n++;}dom.window.close();}console.log('Optimized '+n+' pages');}
