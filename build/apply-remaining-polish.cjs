const fs=require('fs'),path=require('path');
module.exports=function(d,file){
 const main=d.querySelector('main'),page=main?.querySelector('.page');if(!page)return;
 const area=!!page.querySelector('.split .info-card')&&file.startsWith('passport-photos-')&&!d.body.hasAttribute('data-photo-service');
 const utility=['jobs.html','refund-policy.html','trusted-vendors.html','digital-photo-payment.html','sitemap.html'].includes(file);
 if(!area&&!utility&&file!=='document-services.html'&&file!=='location-second.html')return;
 d.body.classList.add('remaining-page');if(area)d.body.classList.add('area-page');if(file==='document-services.html')d.body.classList.add('document-page');if(utility)d.body.classList.add('utility-page');
 if(!d.querySelector('link[href^="css/remaining-polish.css"]'))d.body.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="css/remaining-polish.css?v=2">');
 main.querySelectorAll('[style]').forEach(e=>e.removeAttribute('style'));
 if(area){const hero=page.querySelector('.hero-col [data-book]');if(hero)hero.outerHTML='<a class="btn" href="#studio-options">Choose your studio</a>';main.querySelector('.cta-band')?.remove();d.querySelector('.sticky-bar')?.remove();d.body.classList.remove('has-sticky-bar');const map=page.querySelector(':scope > .map-box');if(map&&!map.parentElement.classList.contains('area-map')){const details=d.createElement('details');details.className='area-map';details.innerHTML='<summary>View McCaul Street on the map</summary>';map.replaceWith(details);details.append(map);}}
 if(file==='document-services.html'&&!page.classList.contains('document-revised')){page.classList.add('document-revised');page.querySelector('.detail-side')?.remove();page.querySelector('.studio-panel')?.remove();page.querySelector('.s-reviews')?.remove();const hero=page.querySelector('.s-hero [data-book]');if(hero)hero.outerHTML='<a class="btn" href="#studio-options">Choose your studio</a>';d.querySelector('.sticky-bar')?.remove();d.body.classList.remove('has-sticky-bar');}
 if(file==='jobs.html'){const c=page.querySelector('.info-card');c.children[0].className='utility-title';c.children[1].className='utility-meta';}
 if(file==='trusted-vendors.html')page.querySelectorAll('.info-card').forEach(c=>{c.children[0].className='utility-eyebrow';c.children[1].className='utility-title';});
 if(file==='digital-photo-payment.html'){d.querySelector('.payment-security-note i')?.remove();d.body.classList.add('payment-page');page.querySelector('.pay-card>span').className='utility-title';page.querySelector('.both-studios')?.remove();}
 if(file==='sitemap.html'){const col=page.querySelector('.sitemap-col');if(!col.querySelector('[href="location-carlton.html"]'))col.insertAdjacentHTML('beforeend','<a href="location-mccaul.html">McCaul Street studio</a><a href="location-carlton.html">Carlton Street studio</a>');}
 main.querySelectorAll('a[href="index.html"]').forEach(a=>a.href='landing-map.html');
};
if(require.main===module){const {JSDOM}=require('jsdom'),root=path.join(__dirname,'..');let n=0;for(const file of fs.readdirSync(root).filter(f=>f.endsWith('.html')&&!f.startsWith('test-'))){const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'));module.exports(dom.window.document,file);if(dom.window.document.body.classList.contains('remaining-page')){fs.writeFileSync(path.join(root,file),dom.serialize());n++;}}console.log('Updated '+n+' remaining pages');}
