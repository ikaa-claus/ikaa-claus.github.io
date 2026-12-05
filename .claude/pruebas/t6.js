const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const g=window.__game,E=window.__eco,o={};
 g.save.gems=2000; for(const b of E.armBtns){E.armPress(b.item,b);E.armPress(b.item,b);}
 g.placeAt(new g.V3(3,0,-15),0); g.input.yaw=0; g.camera.updateMatrixWorld(true);
 const H=g.head||null;
 const hd=new g.V3(); g.camera.getWorldPosition(hd);
 const behind=hd.clone().add(new g.V3(0.15,-0.1,0.2));
 o.zone=E.handZone(behind);
 o.grabPack=E.grabFrom(0,behind); o.h=E.inv.hand.map(h=>h&&h.kind);
 E.packHeld.updateMatrixWorld(true);
 const gs=new g.V3(-0.085,0.07,0.03); E.packHeld.localToWorld(gs);
 o.slot=E.nearPackSlot(gs); o.takeGun=E.grabFrom(1,gs); o.h2=E.inv.hand.map(h=>h&&h.kind);
 g.save.mag=3; E.stowItem(1,gs.clone()); o.reloading=E.gun.reloadT>0; o.h3=E.inv.hand.map(h=>h&&h.kind);
 const ps=new g.V3(0.085,0.07,0.03); E.packHeld.localToWorld(ps);
 o.takePhone=E.grabFrom(1,ps); o.h4=E.inv.hand.map(h=>h&&h.kind); o.phoneVis=E.phone.obj.visible;
 E.stowItem(1,ps.clone()); E.stowItem(0,behind.clone()); o.h5=E.inv.hand.map(h=>h&&h.kind);
 return o;});
await p.waitForTimeout(1500);
await p.waitForTimeout(2500);const r2=await p.evaluate(()=>({mag:window.__game.save.mag,ammo:window.__game.save.ammo,rt:window.__eco.gun.reloadT,st:window.__game.state}));
console.log(JSON.stringify(r),JSON.stringify(r2),errs);
await b.close();})();
