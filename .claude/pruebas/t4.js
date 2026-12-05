const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
for (const [k,i] of [[0,0],[1,2]]) {
const r=await p.evaluate(i=>{const g=window.__game,D=window.__doors.doors,d=D[i],m=d.btns[0];const V=g.V3;
 const bp=m.position; const dir=new V(bp.x-d.x,0,bp.z-d.z); // desde la puerta hacia el botón
 // pararse frente al botón, del lado del pasillo
 const side=d.ax==='H'?new V(0,0,Math.sign(bp.z-d.z)):new V(Math.sign(bp.x-d.x),0,0);
 const pos=bp.clone().addScaledVector(side,1.3).add(d.ax==="H"?new V(0.9,0,0):new V(0,0,-0.9)); pos.y=d.y0; const yaw=Math.atan2(-(bp.x-pos.x),-(bp.z-pos.z));
 g.placeAt(pos,yaw);g.input.yaw=yaw;g.input.pitch=0.1;return [bp.x,bp.y,bp.z,d.ax];},i);
await p.waitForTimeout(900);await p.screenshot({path:`btn${k}.png`});console.log(JSON.stringify(r));}
await b.close();})();
