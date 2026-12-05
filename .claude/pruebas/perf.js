const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}});
await p.goto('http://localhost:8765/index.html?pantalla');
await p.waitForFunction(()=>document.getElementById('ldMsg').textContent.includes('TOCA'),null,{timeout:90000});
await p.click('#loader');await p.waitForTimeout(1500);
for (const v of [[3,-15,0],[3,-15,Math.PI],[20,10,0],[40,30,1.5]]) {
 await p.evaluate(v=>{const g=window.__game;g.placeAt(new g.V3(v[0],0,v[1]),v[2]);g.input.yaw=v[2];},v);
 await p.waitForTimeout(800);
 console.log(v, await p.evaluate(()=>{const R=window.__r; const i=R.info.render; let n=0,lights=0,mats=new Set(); window.__sc.traverse(o=>{if(o.isMesh&&o.visible){n++; mats.add(o.material)} if(o.isLight)lights++;}); return {calls:i.calls,tris:i.triangles,meshes:n,mats:mats.size,lights,progs:R.info.programs.length,geos:R.info.memory.geometries,tex:R.info.memory.textures};}));
}
await b.close();})();
