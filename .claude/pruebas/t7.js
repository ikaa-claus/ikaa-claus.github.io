const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|WebSocket|net::/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const g=window.__game,E=window.__eco,D=window.__doors;
 const se=D.doors.find(d=>d.safeExit); g.save.gems=10000;
 for(const b of E.armBtns){b.onPress();b.onPress();}
 const s=g.save; return {safeExit: se?[se.x,se.z,se.ax]:null, ndoors:D.doors.length, gems:s.gems, flags:['gun','pack','shoes','light','bigpack','magnet','goldgun','shield','turbo','ammo'].map(k=>k+':'+s[k])};});
console.log(JSON.stringify(r));
const shot=async(n,v)=>{await p.evaluate(v=>{const g=window.__game;g.placeAt(new g.V3(v[0],0,v[1]),v[2]);g.input.yaw=v[2];g.input.pitch=v[3]||0;},v);await p.waitForTimeout(900);await p.screenshot({path:n});};
await shot('s_east.png',[2.2,-26,-Math.PI/2,0.1]);
await shot('s_north.png',[3,-25.5,0,0.15]);
const se=await p.evaluate(()=>{const d=window.__doors.doors.find(d=>d.safeExit);return d?[d.x,d.z]:null});
if(se) await shot('s_door.png',[se[0]-6,se[1],-Math.PI/2,0]);
await shot('s_exit.png',[-2,-15,-Math.PI/2,0]);
console.log('ERRS',errs);
await b.close();})();
