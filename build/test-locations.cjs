const assert=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom');
for(const slug of ['mccaul','carlton']){
 const file='location-'+slug+'.html';const d=new JSDOM(fs.readFileSync(file,'utf8')).window.document;
 assert(!/noindex/.test(d.querySelector('meta[name=robots]')?.content||''));
 const graph=JSON.parse(d.querySelector('#location-seo-graph').textContent)['@graph'];
 const studio=graph.find(x=>x['@id'].endsWith(file+'#studio'));
 assert.equal(studio['@type'],'LocalBusiness');assert(d.body.textContent.includes(studio.address.postalCode));
 assert(d.querySelector('main [data-book]'));if(slug==='carlton'){assert.equal(d.querySelector('main [data-book]').dataset.bookStudio,'carlton');assert(d.body.textContent.includes('Buzz 507'));assert.equal(studio.telephone,'+1-437-244-3755');}
}
console.log('PASS: both location pages are indexable, have matching business schema and location-specific booking.');
