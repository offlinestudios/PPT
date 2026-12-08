// Delivery-only changes: retain markup, CSS order, tracking and booking handlers.
const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const root=path.join(__dirname,'..'),manifest=require('./image-delivery.json');
function optimize(d){
 if(!d.body.classList.contains('unified-site'))return;
 // Download local page scripts together and run in document order after parsing.
 d.querySelectorAll('script[src^="js/"]').forEach(s=>{if(!s.hasAttribute('async'))s.setAttribute('defer','');});
 // One gtag loader can configure both existing destinations. Preserve config/event calls.
 const tags=[...d.querySelectorAll('script[src]')].filter(s=>s.getAttribute('src').startsWith('https://www.googletagmanager.com/gtag/js?'));
 tags.slice(1).forEach(s=>s.remove());
 // The shared design already uses system fonts, so these font downloads are unused.
 d.querySelectorAll('link[href*="fonts.googleapis.com"]').forEach(l=>l.remove());
 if(!d.querySelector('[class*="fa-"]'))d.querySelectorAll('link[href*="font-awesome"]').forEach(l=>l.remove());
 d.querySelectorAll('script[src^="js/map-desktop.js"]').forEach(s=>s.setAttribute('src','js/map-desktop.js?v=tiles-20261208'));
 for(const img of d.querySelectorAll('img')){
  const original=img.getAttribute('data-original-src')||img.getAttribute('src'),entry=manifest[original];if(!entry)continue;
  img.setAttribute('data-original-src',original);
  const variants=entry.variants;
  img.setAttribute('src',variants[variants.length-1].src);
  img.setAttribute('srcset',variants.map(v=>`${v.src} ${v.width}w`).join(', '));
  if(!img.hasAttribute('sizes'))img.setAttribute('sizes',img.getAttribute('loading')==='lazy'?'auto, (max-width:700px) 90vw, 600px':'(max-width:700px) 90vw, 600px');
  if(img.getAttribute('loading')==='lazy'&&!img.getAttribute('sizes').startsWith('auto,'))img.setAttribute('sizes','auto, '+img.getAttribute('sizes'));
  img.setAttribute('decoding','async');
  if(img.classList.contains('location-photo'))img.setAttribute('fetchpriority','high');
 }
}
module.exports=optimize;
if(require.main===module){let n=0;for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){const p=path.join(root,f),html=fs.readFileSync(p,'utf8'),dom=new JSDOM(html);optimize(dom.window.document);const output=dom.serialize();if(output!==html){fs.writeFileSync(p,output);n++;}dom.window.close();}console.log('Optimized '+n+' pages');}
