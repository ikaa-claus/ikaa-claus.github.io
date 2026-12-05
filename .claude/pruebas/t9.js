const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
await p.evaluate(()=>{const g=window.__game,E=window.__eco; g.save.gems=20000; for(const b of E.armBtns){b.onPress();b.onPress();}
 for(let k=0;k<7;k++) E.inv.pack.push(k%4);
 g.placeAt(new g.V3(3,0,-25),0); g.input.yaw=0; g.input.pitch=-0.5;
 E.holdItem(1,{kind:'pack',obj:E.packHeld}); E.packHeld.position.set(-0.2,0.08,-0.22); E.packHeld.rotation.set(0.9,0,0);});
await p.waitForTimeout(900); await p.screenshot({path:'pack.png'});
await p.evaluate(()=>{const g=window.__game;g.placeAt(new g.V3(-16.8,0,-6.95),Math.PI/2);g.input.yaw=Math.PI/2;g.input.pitch=0.05;});
await p.waitForTimeout(900); await p.screenshot({path:'locker.png'});
await b.close();})();
