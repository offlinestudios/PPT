/* Capture attribution immediately; let the first screen paint before third-party downloads. */
(()=>{
 let ready=false;const queue=[];
 window.pptAfterContent=fn=>{if(ready)fn();else queue.push(fn);};
 const flush=()=>{if(ready)return;ready=true;queue.splice(0).forEach(fn=>fn());};
 ['pointerdown','keydown'].forEach(event=>addEventListener(event,flush,{once:true,passive:true}));
 document.addEventListener('DOMContentLoaded',()=>{
  const images=[...document.images].filter(img=>!img.complete&&img.loading!=='lazy'&&img.getBoundingClientRect().top<innerHeight);
  const imageReady=img=>new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});});
  Promise.race([Promise.all(images.map(imageReady)),new Promise(resolve=>setTimeout(resolve,1500))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if('requestIdleCallback' in window)requestIdleCallback(flush,{timeout:800});else setTimeout(flush,0);
  })));
  document.querySelectorAll('script[data-after-content-src]').forEach(node=>window.pptAfterContent(()=>{const script=document.createElement('script');script.async=true;script.src=node.dataset.afterContentSrc;node.replaceWith(script);}));
 });
})();
