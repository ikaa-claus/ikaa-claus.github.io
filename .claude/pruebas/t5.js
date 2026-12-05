const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
await p.evaluate(()=>{const g=window.__game,D=window.__doors.doors,d=D[0],m=d.btns[0];const V=g.V3;
 const pos=m.position.clone().add(new V(0.9,0,-1.0)); pos.y=0; const yaw=Math.atan2(-(m.position.x-pos.x),-(m.position.z-pos.z));
 g.placeAt(pos,yaw);g.input.yaw=yaw;
 const hp=new V(); g.camera.getWorldPosition(hp); const dd=m.position.clone().sub(hp); g.input.pitch=Math.atan2(dd.y,Math.hypot(dd.x,dd.z));});
await p.waitForTimeout(500);
await p.keyboard.press('KeyF'); await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const d=window.__doors.doors[0];return {open:d.open};});
console.log('tras golpe',JSON.stringify(r));
// cerrar en el monstruo: el monstruo no cruza
console.log('ERRS',JSON.stringify(errs));
await b.close();})();
