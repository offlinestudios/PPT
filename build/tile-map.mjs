// Precompute the same geometry so visitors don't parse/tile the entire city.
import fs from 'node:fs';import path from 'node:path';import GeoJSONVT from 'geojson-vt';import vtpbf from 'vt-pbf';
const root=path.resolve(import.meta.dirname,'..'),bounds=[-79.431152,43.628123,-79.343262,43.675818];
const tx=(lng,z)=>Math.floor((lng+180)/360*2**z);
const ty=(lat,z)=>Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*2**z);
const report=[];
for(const [name,source]of [['desktop','toronto-desktop-fast.geojson'],['mobile','toronto-studios-fast.geojson']]){
 const data=JSON.parse(fs.readFileSync(path.join(root,'data',source)));
 const index=new GeoJSONVT(data,{maxZoom:15,tolerance:0,extent:8192,buffer:128});
 let count=0,bytes=0;
 for(let z=12;z<=15;z++){
  // One extra tile beyond the permitted camera bounds covers the pitched horizon.
  for(let x=tx(bounds[0],z)-1;x<=tx(bounds[2],z)+1;x++)for(let y=ty(bounds[3],z)-1;y<=ty(bounds[1],z)+1;y++){
   const tile=index.getTile(z,x,y)||{features:[]};
   const out=vtpbf.fromGeojsonVt({toronto:tile},{version:2,extent:8192});
   const dest=path.join(root,'data/map-tiles',name,String(z),String(x));fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,y+'.pbf'),out);count++;bytes+=out.length;
  }
 }
 report.push({name,features:data.features.length,tiles:count,bytes});
}
fs.writeFileSync(path.join(root,'data/map-tiles/manifest.json'),JSON.stringify({bounds,minzoom:12,maxzoom:15,report},null,2)+'\n');console.log(report);
