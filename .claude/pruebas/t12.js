const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
await p.evaluate(()=>{const g=window.__game;g.placeAt(new g.V3(5.2,0,-14.5),Math.PI);g.input.yaw=Math.PI;g.input.pitch=0.05; window.__eco.rfxBegin();
 window.__hits=0; window.__iv=setInterval(()=>{const R=window.__eco.RFX; if(R.lit>=0&&!R.red){window.__eco.rfxHit(R.lit);window.__hits++;}},50); window.__eco.RFX.t=6;});
await p.waitForTimeout(2500); await p.screenshot({path:'rfx.png'});
await p.waitForFunction(()=>!window.__eco.RFX.on,null,{timeout:120000});
console.log(await p.evaluate(()=>JSON.stringify({on:window.__eco.RFX.on,score:window.__eco.RFX.score,best:window.__game.save.rfxBest,gems:window.__game.save.gems,hits:window.__hits})), errs);
await b.close();})();
