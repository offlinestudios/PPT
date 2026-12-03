const assert=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom');
(async()=>{
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'http://localhost/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
 w.eval(w.document.head.querySelector('script').textContent);
 assert.ok(w.document.documentElement.classList.contains('map-enhancement-pending'));
 w.matchMedia=()=>({matches:true});w.performance.getEntriesByType=()=>[{name:'first-contentful-paint'}];w.requestIdleCallback=cb=>cb();w.DecompressionStream=undefined;
 const events={};w.maplibregl={Map:class{on(n,f){events[n]=f}once(n,f){events[n]=f}resize(){}fitBounds(){}getCanvas(){return w.document.createElement('canvas')}},Marker:class{setLngLat(){return this}addTo(){return this}}};
 w.eval(fs.readFileSync('js/map-desktop.js','utf8'));await new Promise(r=>setTimeout(r,10));events.load();
 assert.ok(w.document.documentElement.classList.contains('map-enhancement-pending'),'keep fallback hidden until fitted map renders');
 assert.equal(w.document.querySelector('.map-hero').classList.contains('maplibre-ready'),false);
 events.idle();assert.ok(w.document.querySelector('.map-hero').classList.contains('maplibre-ready'));
 assert.equal(w.document.documentElement.classList.contains('map-enhancement-pending'),false);dom.window.close();
 console.log('PASS: fallback hidden from first paint; 3D revealed only after fitted map finishes rendering.');
})();
