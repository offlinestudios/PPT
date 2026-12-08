const assert=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom');
(async()=>{for(const interaction of [false,true]){const dom=new JSDOM('<body></body>',{runScripts:'outside-only',url:'https://www.passportphototoronto.com/'}),w=dom.window;let ran=0,idle;w.requestAnimationFrame=fn=>fn();w.requestIdleCallback=fn=>idle=fn;
w.eval(fs.readFileSync('build/after-content.js','utf8'));w.pptAfterContent(()=>ran++);assert.equal(ran,0);
await new Promise(resolve=>setImmediate(resolve));assert.equal(ran,0);assert(idle);
if(interaction)w.dispatchEvent(new w.Event('pointerdown'));else idle();assert.equal(ran,1);idle();assert.equal(ran,1);w.pptAfterContent(()=>ran++);assert.equal(ran,2);w.close();}
console.log('PASS: third-party loaders wait for first paint/idle, start immediately on interaction, and run only once.');})();
