const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{JSDOM}=require('jsdom');
const root=path.join(__dirname,'..'),base='https://www.passportphototoronto.com/';let count=0;const errors=[];
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const pages=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname.slice(1)||'index.html');
for(const file of new Set([...pages,'scheduling.html','digital-photo-payment.html','location-mccaul.html','location-carlton.html'])){
 if(!fs.existsSync(path.join(root,file))){errors.push(file+' missing page');continue;}
 const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:base+file}),d=dom.window.document;
 const check=(pass,msg)=>{if(!pass)errors.push(file+': '+msg);};
 check(d.body.classList.contains('unified-site'),'shared design missing');check(d.querySelector('.unified-header')&&d.querySelector('.enterprise-footer'),'header/footer missing');
 check(d.querySelectorAll('h1').length===1,'must have one H1');check(d.title.length>10,'title missing');check(d.querySelector('meta[name=description]')?.content.length>30,'description missing');check(d.querySelector('link[rel=canonical]'),'canonical missing');check(!/noindex/.test(d.querySelector('meta[name=robots]')?.content||''),'indexed page blocked');
 for(const e of d.querySelectorAll('script[type="application/ld+json"]'))try{JSON.parse(e.textContent)}catch{check(false,'invalid JSON-LD')}
 for(const e of d.querySelectorAll('a[href],img[src],script[src],link[rel=stylesheet]')){
 const ref=e.getAttribute('href')||e.getAttribute('src');if(!ref||/^(mailto:|tel:|data:|javascript:)/.test(ref))continue;const u=new URL(ref,base+file);if(u.origin!==new URL(base).origin)continue;const target=u.pathname.slice(1)||'index.html';check(fs.existsSync(path.join(root,decodeURIComponent(target))),'missing local resource '+ref);
 }
 count++;dom.window.close();
}
assert.deepEqual(errors,[]);console.log(`PASS: ${count} public pages: shared design, headings, metadata, indexability, structured data, local links and assets.`);
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const token of ['map-hero','GTM-55RV84CT','AW-11397258552','G-EFSCQB4RF3','1269166778491566','10022532','js/attribution.js','js/redesign.js'])assert(home.includes(token),'homepage missing '+token);
console.log('PASS: production homepage and existing advertising/analytics integrations.');
