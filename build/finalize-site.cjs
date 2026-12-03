const fs=require('fs'),path=require('path');module.exports=function(d){
if(!d.body.classList.contains('unified-site'))return;
require('./apply-studio-booking.cjs')(d);
d.querySelectorAll('.concept,.prototype-note').forEach(e=>e.remove());
d.querySelectorAll('link[href^="css/site-shell.css"]').forEach(e=>e.href='css/site-shell.css?v=finishing-audit1');
d.querySelectorAll('a[href="landing-map.html"]').forEach(a=>a.setAttribute('href','index.html'));
// Keep search metadata in the document head; retain the first, updated value.
const seen=new Set();d.querySelectorAll('title,meta,link[rel=canonical],script[type="application/ld+json"]').forEach(e=>{let key=e.tagName==='META'?'meta:'+(e.getAttribute('name')||e.getAttribute('property')||e.getAttribute('charset')||e.getAttribute('http-equiv')):e.tagName==='TITLE'?'title':e.tagName==='LINK'?'canonical':null;if(key&&seen.has(key)){e.remove();return;}if(key)seen.add(key);if(e.parentElement!==d.head)d.head.append(e);});
d.querySelectorAll('.unified-header a[href="location.html"]').forEach(a=>a.textContent='Locations');
d.querySelectorAll('.unified-header a[href="blog.html"]').forEach(a=>a.textContent='Blog & guides');
const menu=d.querySelector('.unified-header .site-menu');if(menu){menu.querySelector('summary').innerHTML='<span class="desktop-menu-label">More</span><span class="mobile-menu-label">Menu</span>';menu.querySelectorAll('a').forEach(a=>{if(['about.html','blog.html','contact.html'].includes(a.getAttribute('href')))a.classList.add('desktop-extra');});}
const visit=d.querySelector('.footer-group .footer-links');if(visit&&!visit.querySelector('[href="location.html"]'))visit.insertAdjacentHTML('afterbegin','<a href="location.html">Locations</a>');
const utility=d.querySelector('.footer-bottom nav');if(utility&&!utility.querySelector('[href="passport-photos-chinatown.html"]'))utility.insertAdjacentHTML('beforeend','<a href="passport-photos-chinatown.html">Service areas</a>');
// Production stylesheet order and stable home links.
d.querySelectorAll('.drawer,.drawer-backdrop').forEach(e=>e.remove());
const links=[...d.querySelectorAll('link[rel=stylesheet]')];links.forEach(l=>d.head.append(l));
for(const name of ['forms','site-shell','site-consistency','studio-booking'])d.querySelectorAll('link[href^="css/'+name+'.css"]').forEach(l=>d.head.append(l));
};
if(require.main===module){const {JSDOM}=require('jsdom'),root=path.join(__dirname,'..');for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){const dom=new JSDOM(fs.readFileSync(path.join(root,f),'utf8'));module.exports(dom.window.document);fs.writeFileSync(path.join(root,f),dom.serialize());}}
