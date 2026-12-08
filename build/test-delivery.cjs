const fs=require('fs'),path=require('path'),assert=require('assert/strict'),cp=require('child_process'),{JSDOM}=require('jsdom');
const root=path.join(__dirname,'..'),manifest=require('./image-delivery.json');let count=0;
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){
 const d=new JSDOM(fs.readFileSync(path.join(root,f),'utf8')).window.document;
 for(const img of d.querySelectorAll('img[data-original-src]')){
  const item=manifest[img.dataset.originalSrc]||{variants:[require('./jpeg-delivery.json')[img.dataset.originalSrc]]};assert(item,f+' image manifest missing');
  for(const v of item.variants)assert(fs.existsSync(path.join(root,v.src)),v.src+' missing');
  if(manifest[img.dataset.originalSrc])assert.equal(img.getAttribute('srcset'),item.variants.map(v=>`${v.src} ${v.width}w`).join(', '));
 }
 if(!d.body.classList.contains('unified-site'))continue;
 d.querySelector('.map-preview')?.remove();
 const original=new JSDOM(cp.execFileSync('git',['show','6786531:'+f],{cwd:root,encoding:'utf8'})).window.document;
 const visible=doc=>{const body=doc.body.cloneNode(true);body.querySelectorAll('script,style').forEach(e=>e.remove());return body.textContent;};
 assert.equal(visible(d),visible(original),f+' visible copy changed');
 const links=doc=>[...doc.querySelectorAll('a')].map(a=>[a.textContent,a.getAttribute('href'),a.getAttribute('data-book-studio')]);
 assert.deepEqual(links(d),links(original),f+' navigation/booking destinations changed');
 const images=doc=>[...doc.images].map(i=>[i.getAttribute('data-original-src')||i.getAttribute('src'),i.alt,i.getAttribute('width'),i.getAttribute('height')]);
 assert.deepEqual(images(d),images(original),f+' image content or dimensions changed');
 const localScripts=doc=>[...doc.querySelectorAll('script[src]')].map(s=>s.getAttribute('src').split('?')[0]).filter(s=>!s.includes('googletagmanager.com/gtag/js'));
 const expected=localScripts(original).filter(s=>!d.body.hasAttribute('data-static-landing')||!['js/landing-choices.js','js/landing-refinements.js',...(!d.querySelector('select#document')?['js/landing-catalog.js','js/landing-requirements.js']:[])].includes(s)).map(s=>d.body.hasAttribute('data-static-landing')&&s==='js/landing-app.js'?'js/landing-hydrate.js':s);
 if(d.querySelector('iframe[data-deferred-map-src]'))expected.push('js/map-embeds.js');
 assert.deepEqual(localScripts(d),expected,f+' script ordering changed');
 count++;
}
console.log('PASS: '+count+' pages retain identical copy, image content/dimensions, links, booking targets and script order. Responsive assets exist.');
