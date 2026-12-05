const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|WebSocket|net::/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
const ev=(f,a)=>p.evaluate(f,a);
const shot=async(n,v)=>{await ev(v=>{const g=window.__game;g.placeAt(new g.V3(v[0],0,v[1]),v[2]);g.input.yaw=v[2];g.input.pitch=v[3]||0;},v);await p.waitForTimeout(700);await p.screenshot({path:n});};
await shot('a_arm.png',[-2,-13.2,Math.PI,0.1]);
await shot('a_sell.png',[4.6,-17.0,0,0.15]);
// lógica
const r=await ev(()=>{const g=window.__game,E=window.__eco,out={};
 g.save.gems=1000;
 const gunB=E.armBtns[0], ammoB=E.armBtns[1], packB=E.armBtns[2];
 E.armPress(gunB.item,gunB);E.armPress(gunB.item,gunB);
 E.armPress(ammoB.item,ammoB);E.armPress(ammoB.item,ammoB);
 E.armPress(packB.item,packB);E.armPress(packB.item,packB);
 out.afterBuy={gems:g.save.gems,gun:g.save.gun,mag:g.save.mag,ammo:g.save.ammo,pack:g.save.pack};
 // agarrar cristales
 const q=g.crystals.find(c=>c.alive&&c.f===0); E.takeCrystal(q,1); const q2=g.crystals.find(c=>c.alive&&c.f===0); E.takeCrystal(q2,0);
 out.hands=E.inv.hand.map(h=>h&&h.kind);
 // vender una soltándola en el embudo
 const before=g.save.gems; E.stowItem(1,E.HOP.clone()); out.sold=g.save.gems-before;
 // soltarla en el piso y que caiga
 E.stowItem(0,new g.V3(0,1.5,-15)); out.loose=E.loose.length;
 return out;});
console.log(JSON.stringify(r));
await p.waitForTimeout(1500);
const r2=await ev(()=>{const E=window.__eco;return {looseY:E.loose[0]&&E.loose[0].m.position.y};});
console.log(JSON.stringify(r2));
// pistola en pantalla: Q y disparar a un monstruo
const r3=await ev(async()=>{const g=window.__game,E=window.__eco;const m=g.monsters[0];
 g.placeAt(new g.V3(m.g.position.x, m.g.position.y, m.g.position.z+4),0); g.input.yaw=0; g.input.pitch=-0.05;
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));
 return {held:E.inv.hand.map(h=>h&&h.kind), mpos:[m.g.position.x,m.g.position.z]};});
await p.waitForTimeout(300);
const r4=await ev(()=>{const g=window.__game,E=window.__eco;const m=g.monsters[0];
 // apuntar al monstruo
 const cam=g.camera; const hp=new g.V3(); cam.getWorldPosition(hp); const t=m.g.position.clone(); t.y+=1.0*m.t.s;
 const d=t.sub(hp); g.input.yaw=Math.atan2(-d.x,-d.z); g.input.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));
 return 1;});
await p.waitForTimeout(300);
const r5=await ev(()=>{const g=window.__game,E=window.__eco;const m=g.monsters[0];E.shoot();return {mag:g.save.mag,frozen:m.frozen,ko:E.isKo(m)};});
console.log(JSON.stringify(r3),JSON.stringify(r5));
await p.waitForTimeout(1200);
await p.screenshot({path:'a_ko.png'});
// celular
await ev(()=>{const g=window.__game;g.placeAt(new g.V3(0,0,-15),0);g.input.yaw=0;g.input.pitch=0;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}));});
await p.waitForTimeout(600); await p.screenshot({path:'a_phone.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,10)));
await b.close();})();
