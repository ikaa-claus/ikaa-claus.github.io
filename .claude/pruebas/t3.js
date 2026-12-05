const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|WebSocket|net::/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
const info=await p.evaluate(()=>{const D=window.__doors.doors;return D.map(d=>[d.f,d.ax,d.n,d.a,d.b,d.s,+d.x.toFixed(1),+d.z.toFixed(1)]);});
console.log('DOORS',info.length,JSON.stringify(info));
// primera puerta del piso 1: mirar desde un lado
const d0=Math.max(0,info.findIndex(d=>d[0]===0));
const view=await p.evaluate(i=>{const g=window.__game,D=window.__doors.doors,d=D[i];const V=g.V3;
 const off=d.ax==='H'?new V(-1.5,0,(d.b-d.a+1)+2.5):new V((d.b-d.a+1)+2.5,0,1.5);
 const pos=new V(d.x+off.x,d.y0,d.z+off.z); const yaw=Math.atan2(-(d.x-pos.x),-(d.z-pos.z));
 g.placeAt(pos,yaw);g.input.yaw=yaw;g.input.pitch=0.05;return [pos.x,pos.z,yaw];},d0);
await p.waitForTimeout(900);await p.screenshot({path:'d_open.png'});
const r=await p.evaluate(i=>{const T=window.__doors;T.toggleDoor(i,true);const d=T.doors[i];return {open:d.open,walk:d.cells.map(([r,c])=>T.walk[d.f][r*60+c])};},d0);
console.log(JSON.stringify(r));
await p.waitForTimeout(2500);await p.screenshot({path:'d_closed.png'});
await p.evaluate(()=>{const g=window.__game;g.placeAt(new g.V3(30,0,0),0);g.input.yaw=0.5;g.input.pitch=0;});await p.waitForTimeout(800);await p.screenshot({path:'d_hall.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,8)));
await b.close();})();
