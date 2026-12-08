(() => {
 const desktop = matchMedia('(min-width: 701px)');
 const host = document.createElement('div'); host.id = 'desktop-map'; host.setAttribute('aria-label','Interactive 3D map of Toronto studios');
 document.querySelector('.map-experience').prepend(host);
 let map, loading, dataURL, loadTimer;
 const hero=document.querySelector('.map-hero');
 const fallback=()=>{document.documentElement.classList.remove('map-enhancement-pending');hero.classList.remove('maplibre-ready');clearTimeout(loadTimer);if(dataURL){URL.revokeObjectURL(dataURL);dataURL=null;}};
 async function mapData(){
  const source=desktop.matches?'data/toronto-desktop-fast.geojson':'data/toronto-studios-fast.geojson';
  if(!('DecompressionStream' in window))return source;
  try{
   const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);
   let response;try{response=await fetch(source+'.gz',{signal:controller.signal});if(!response.ok)throw new Error('Map data unavailable');const bytes=await response.arrayBuffer();const header=new Uint8Array(bytes);let blob=new Blob([bytes],{type:'application/json'});if(header[0]===31&&header[1]===139)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();dataURL=URL.createObjectURL(blob);return dataURL;}finally{clearTimeout(timer);}
  }catch{return source;}
 }
 function afterBooking(){return new Promise(resolve=>{const dialog=document.querySelector('.appointment-dialog');if(dialog?.open)dialog.addEventListener('close',resolve,{once:true});else resolve();});}
 const pins = [];
 const studioBounds=[[-79.39045,43.65235],[-79.3810642,43.6613489]];
 const camera=()=>({padding:desktop.matches?{left:innerWidth*.43,right:150,top:170,bottom:180}:{left:65,right:65,top:135,bottom:60},maxZoom:15.7,pitch:48,bearing:-18,duration:0});
 function frame() {
  if (!map) return;
  map.resize();
  map.fitBounds(studioBounds,camera());
 }
 async function start() {
  
  if (map || loading) return;
  loading = true;
  let abandoned=false;
  try {
   const dataPromise=mapData();
   dataPromise.then(()=>{if(abandoned&&dataURL){URL.revokeObjectURL(dataURL);dataURL=null;}});
   if (!window.maplibregl) {
    const css=document.createElement('link');css.rel='stylesheet';css.href='js/vendor/maplibre-gl.css';document.head.append(css);
    await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='js/vendor/maplibre-gl.js';script.async=true;script.fetchPriority='low';const timer=setTimeout(()=>reject(new Error('Map load timed out')),12000);script.onload=()=>{clearTimeout(timer);resolve();};script.onerror=()=>{clearTimeout(timer);reject(new Error('Map load failed'));};document.head.append(script);});
   }
   
   const sourceData=await dataPromise;
   await afterBooking();
   loadTimer=setTimeout(()=>{fallback();if(map){map.remove();map=null;}},15000);
   map = new maplibregl.Map({container:host,pixelRatio:Math.min(devicePixelRatio||1,desktop.matches?2:1.5),attributionControl:false,bounds:studioBounds,fitBoundsOptions:camera(),pitch:48,bearing:-18,minZoom:13,cooperativeGestures:true,maxZoom:17, maxBounds:[[-79.417,43.640],[-79.36,43.674]],scrollZoom:false,dragRotate:false,touchPitch:false,style:{version:8,light:{anchor:'viewport',color:'#ffffff',intensity:.45,position:[1.5,200,40]},sources:{toronto:{type:'geojson',data:sourceData}},layers:[
    {id:'land',type:'background',paint:{'background-color':'#edf2f5'}},
    {id:'water',type:'fill',source:'toronto',filter:['==','kind','water'],paint:{'fill-color':'#c9dde8'}},
    {id:'road-outline',type:'line',source:'toronto',filter:['==','kind','road'],paint:{'line-color':'#d2dde5','line-width':['interpolate',['linear'],['zoom'],14,5,17,20]},layout:{'line-cap':'round','line-join':'round'}},
    {id:'roads',type:'line',source:'toronto',filter:['==','kind','road'],paint:{'line-color':'#ffffff','line-width':['interpolate',['linear'],['zoom'],14,3,17,16]},layout:{'line-cap':'round','line-join':'round'}},
    {id:'buildings',type:'fill-extrusion',source:'toronto',filter:['==','kind','building'],paint:{'fill-extrusion-color':'#d5dfe6','fill-extrusion-height':['get','height'],'fill-extrusion-opacity':.85,'fill-extrusion-base':0}}
   ]}});
   map.on('load',()=>{
    if (!map) return;
    if(dataURL){URL.revokeObjectURL(dataURL);dataURL=null;}
    // Camera is fitted before source tiles load: avoid rendering the map twice.
    [['mccaul',[-79.39045,43.65235]],['carlton',[-79.3810642,43.6613489]]].forEach(([key,coord])=>{
     const original=document.querySelector('.map-plane [data-studio="'+key+'"]');
     const pin=original.cloneNode(true);pin.removeAttribute('style');pin.className='desktop-studio-pin '+key;
     pin.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();document.dispatchEvent(new CustomEvent('studio-select',{detail:{key,trigger:pin}}));});
     pins.push(new maplibregl.Marker({element:pin,anchor:'center'}).setLngLat(coord).addTo(map));
     pin.setAttribute('role','link');
    });
    [['McCaul Street',[-79.394,43.6558]],['Carlton Street',[-79.3767,43.6622]],['Yonge Street',[-79.3802,43.6556]]].forEach(([name,coord])=>{
     const label=document.createElement('span');label.className='desktop-road-label';label.textContent=name;
     pins.push(new maplibregl.Marker({element:label}).setLngLat(coord).addTo(map));
     label.removeAttribute('tabindex');label.removeAttribute('role');label.setAttribute('aria-hidden','true');
    });
    // Reveal only after the fitted camera and building geometry have rendered.
    map.once('idle',()=>{
     clearTimeout(loadTimer);
     hero.classList.add('maplibre-ready');
     document.documentElement.classList.remove('map-enhancement-pending');
     document.dispatchEvent(new CustomEvent('map-ready'));
    });
   });
   map.on('error',()=>{if(map && !map.loaded())fallback();});
   map.getCanvas().addEventListener('webglcontextlost',fallback);
  } catch(error) {abandoned=true;fallback();if(map){map.remove();map=null;}console.warn('3D map unavailable; geographic fallback retained.');}
  finally {loading=false;}
 }
 let resizeQueued=false,lastWidth=innerWidth;
 window.addEventListener('resize',()=>{if(resizeQueued)return;resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;if(!map)return;map.resize();if(innerWidth!==lastWidth){lastWidth=innerWidth;frame();}});});
 // Start the enhancement after content is painted; booking never waits for it.
 let scheduled=false;
 function schedule(){if(scheduled)return;scheduled=true;const launch=()=>afterBooking().then(start);if('requestIdleCallback' in window)requestIdleCallback(launch,{timeout:800});else setTimeout(launch,50);}
 if(performance.getEntriesByType('paint').some(e=>e.name==='first-contentful-paint'))schedule();
 else if('PerformanceObserver' in window){try{const observer=new PerformanceObserver(list=>{if(list.getEntries().some(e=>e.name==='first-contentful-paint')){observer.disconnect();schedule();}});observer.observe({type:'paint',buffered:true});setTimeout(()=>{observer.disconnect();schedule();},1000);}catch{requestAnimationFrame(()=>setTimeout(schedule,50));}}
 else requestAnimationFrame(()=>setTimeout(schedule,50));
})();
