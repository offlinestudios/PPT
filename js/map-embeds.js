/* Native lazy iframes can load thousands of pixels ahead on 4G. Wait until
   the visitor actually approaches the map, keeping booking and first paint free. */
(()=>{
 const maps=[...document.querySelectorAll('iframe[data-deferred-map-src]')];
 const load=frame=>{frame.src=frame.dataset.deferredMapSrc;frame.removeAttribute('data-deferred-map-src');};
 if(!('IntersectionObserver' in window)){maps.forEach(load);return;}
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){load(entry.target);observer.unobserve(entry.target);}}),{rootMargin:'150px'});
 maps.forEach(frame=>observer.observe(frame));
})();
