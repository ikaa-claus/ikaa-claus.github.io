const {chromium}=require('playwright');
const views=JSON.parse(process.argv[2]); const url=process.argv[3]||'http://localhost:8765/index.html?pantalla';
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|WebSocket|net::/.test(m.text()))errs.push(m.text())});
await p.goto(url);
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
for(const [i,v] of views.entries()){
 await p.evaluate(v=>{const g=window.__game;g.placeAt(new g.V3(v[0],v[1]||0,v[2]),v[3]);g.input.yaw=v[3];g.input.pitch=v[4]||0; if(v[5]) eval(v[5]);},v);
 await p.waitForTimeout(800);
 await p.screenshot({path:`v${i}.png`});
}
console.log('ERRS',JSON.stringify(errs.slice(0,10)));
await b.close();})();
