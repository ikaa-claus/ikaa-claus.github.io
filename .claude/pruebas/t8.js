const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+e.stack.split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|WebSocket|net::/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const g=window.__game,E=window.__eco,o={};
 g.save.gems=20000; for(const b of E.armBtns){b.onPress();b.onPress();}
 g.placeAt(new g.V3(2,0,-25),0); g.camera.updateMatrixWorld(true);
 const hd=new g.V3(); g.camera.getWorldPosition(hd);
 const behind=hd.clone().add(new g.V3(0.15,-0.1,0.2));
 o.grab=E.grabFrom(0,behind);
 // fake hand pos: put packHeld in front of the player
 E.packHeld.updateMatrixWorld(true);
 const W=new g.V3(); const sl=['gun','phone','gem','thing:shoes','thing:shield'];
 o.slots=sl.map(k=>{const s=(window.__eco.packSlotsGet?null:null);return k;});
 o.packMax=g.save.pack50;
 // find shield slot via nearPackSlot scanning
 const res={}; const P=E.packHeld; 
 for(let x=-0.3;x<=0.3;x+=0.01) for(let z=-0.15;z<=0.15;z+=0.01){ const v=new g.V3(x,0.06,z); P.localToWorld(v); const k=E.nearPackSlot(v); if(k&&!res[k]) res[k]=[x,z]; }
 o.found=Object.keys(res);
 const sp=res['thing:shield']; const v=new g.V3(sp[0],0.06,sp[1]); P.localToWorld(v);
 const before=g.save.gems, sh=g.save.shield;
 o.take=E.grabFrom(1,v); o.h=E.inv.hand.map(h=>h&&h.kind);
 E.stowItem(1,E.HOP.clone()); o.sold=g.save.gems-before; o.shield=[sh,g.save.shield];
 const gp=res['gun']; const v2=new g.V3(gp[0],0.06,gp[1]); P.localToWorld(v2);
 o.takeGun=E.grabFrom(1,v2); const b2=g.save.gems; E.stowItem(1,E.HOP.clone()); o.gunSold=[g.save.gems-b2,g.save.gun,g.save.goldgun];
 return o;});
console.log(JSON.stringify(r));
await p.evaluate(()=>{const g=window.__game; g.save.owned=['gorra','vaquero','corona','lentes','pl_roja','pl_ikaa','oro']; g.save.hat='corona'; });
await p.evaluate(()=>{const g=window.__game;g.placeAt(new g.V3(-17.2,0,-6.95),Math.PI/2);g.input.yaw=Math.PI/2;g.input.pitch=0.05;});
await p.waitForTimeout(500);
await p.evaluate(()=>{ window.__locker.drawWardrobe(); window.__locker.cellBtns[2].onPress(); window.__locker.drawWardrobe(); });
await p.waitForTimeout(800); await p.screenshot({path:'locker.png'});
console.log('ERRS',errs);
await b.close();})();
