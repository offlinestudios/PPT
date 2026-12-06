(()=>{
 const el=document.querySelector('#carlton-open-status');if(!el)return;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'});
 function update(){const p=Object.fromEntries(fmt.formatToParts(new Date()).map(x=>[x.type,x.value]));const weekend=['Sat','Sun'].includes(p.weekday);const start=weekend?12:9,end=weekend?18:19;const now=Number(p.hour)*60+Number(p.minute);const open=now>=start*60&&now<end*60;let next=now<start*60?(start===12?'noon today':'9 am today'):(['Fri','Sat'].includes(p.weekday)?'noon tomorrow':'9 am tomorrow');el.textContent=open?'Open now · Until '+(end===18?'6 pm':'7 pm'):'Closed · Opens '+next;el.dataset.open=String(open);el.title='Regular studio hours in Toronto time; holiday hours may differ.';}
 update();setInterval(update,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
})();
