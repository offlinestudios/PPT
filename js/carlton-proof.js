(()=>{
 const dialog=document.querySelector('#carlton-proof-dialog');if(!dialog)return;
 const reviews=JSON.parse(document.querySelector('#carlton-review-data').textContent);
 const titles={passport:'Canadian passport photo reviews',pr:'Canadian PR photo reviews',citizenship:'Citizenship photo reviews',visa:'Visa photo reviews',all:'Customer reviews',samples:'Photo samples'};
 let opener;
 const content=dialog.querySelector('.proof-content');
 function paragraph(text,tag='p'){const el=document.createElement(tag);el.textContent=text;return el;}
 document.querySelectorAll('[data-proof]').forEach(button=>button.addEventListener('click',event=>{
 event.preventDefault();opener=button;const key=button.dataset.proof;
 dialog.querySelector('h2').textContent=titles[key];content.replaceChildren();
 if(key==='samples'){
 content.append(paragraph('Printed and digital examples from our McCaul Street studio.'));
 const grid=document.createElement('div');grid.className='proof-samples';
 for(const [src,alt] of [['studio-scan-1-delivery.webp','Printed photo and stamped back'],['passport-sample-18-delivery.webp','Digital portrait sample'],['passport-sample-19-delivery.webp','Digital portrait sample']]){const img=document.createElement('img');img.src='images/'+src;img.alt=alt;img.loading='lazy';grid.append(img);}content.append(grid);
 }else{
 content.append(paragraph('Reviews of Passport Photo Toronto. These experiences are not specific to the Carlton studio.'));
 if(key==='visa')content.append(paragraph('One customer mentions US visas; the other reviews describe visa photos without specifying a country.'));
 for(const review of key==='all'?Object.values(reviews).flat():reviews[key]){const item=document.createElement('figure');item.className='proof-review';if(review.category)item.append(paragraph(review.category));item.append(paragraph(review.quote,'blockquote'),paragraph(review.name+' · '+review.date,'figcaption'));content.append(item);}
 }
 dialog.showModal();document.body.classList.add('service-details-open');dialog.querySelector('button').focus();
 }));
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{document.body.classList.remove('service-details-open');opener?.focus();});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 window.addEventListener('click',event=>{if(dialog.open&&event.target.closest('#carlton-proof-dialog [data-book]'))dialog.close();},true);
})();
