import * as THREE from 'three';
import { Player, Collider } from './physics.js';
import { buildMaps, buildLobby, lavaAt, waveAt, waveRises, LOBBY, ROOM, PREP, ROUND, VOTE } from './world.js';
import { Bot, axolotl } from './bots.js';
import { Net } from './net.js';
import { levelOf, RATE, isUp, SURVIVE } from './levels.js';
import { makeSky } from './sky.js';
import { Keyboard, cleanName, cleanRoom, lookOf } from './computer.js';
import { startAudio, stopAudio, lavaVolume, thud, tone, siren, setMusic, toggleMusic, musicOn, boing } from './audio.js';

const V = THREE.Vector3, UP = new V(0, 1, 0), clamp = THREE.MathUtils.clamp;
const BOTS = [['Rosa', '#ff9ec4', '#ff4f8b'], ['Chile', '#ff6b57', '#ffc23d'], ['Menta', '#7be0c0', '#ff5f9a'], ['Uva', '#a98bf0', '#ffd98f'], ['Mango', '#ffb52e', '#e5484d'], ['Cielo', '#6db8ff', '#fff4e4'], ['Limón', '#c3e64a', '#3f9e52'], ['Coco', '#f6efe4', '#a98bf0'], ['Mole', '#9b5a3c', '#ffc23d'], ['Chicle', '#ff5fc8', '#6db8ff']].map(([name, skin, gill]) => ({ name, skin, gill }));

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(0.8);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(65, 1, 0.05, 150), rig = new THREE.Group(), inLobby = new THREE.Group(), inMap = new THREE.Group();
scene.fog = new THREE.Fog('#5a2350', 14, 62); 
scene.add(rig, inLobby, inMap, new THREE.HemisphereLight('#fff0dd', '#8a6a92', 2.2)); rig.add(camera);
const sun = new THREE.DirectionalLight('#ffeccc', 2.1); sun.position.set(5, 12, 3); scene.add(sun);
const resize = () => { if (renderer.xr.isPresenting) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 80 : 62; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

// ---------- Materiales: todo recibe el resplandor de la lava según su altura ----------
const U = { detail: { value: 1 }, lavaY: { value: -2 }, time: { value: 0 } };
function lit(opts) {
  const m = new THREE.MeshLambertMaterial(opts);
  m.onBeforeCompile = s => {
    s.uniforms.lavaY = U.lavaY; s.uniforms.detail = U.detail;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float lavaY,detail;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <opaque_fragment>', `${opts.vertexColors ? 'if(detail>.5)outgoingLight*=.86+.26*n3(vW*vec3(3.1,9.,3.1));' : ''}
      outgoingLight+=outgoingLight*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.)*${opts.vertexColors ? '.35' : '.9'};
      if(vW.x<40.)outgoingLight+=vec3(1.,.28,.05)*exp(-max(vW.y-lavaY,0.)*.55)*.6;\n#include <opaque_fragment>`);
  };
  return m;
}
const cache = {}, colorMat = c => cache[c] ??= lit({ color: c });

const wallC = new THREE.Color();
function buildMesh(shapes, parent, tint) {
  const pos = [], col = [], c = new THREE.Color(), n = new V(), A = new V(), B = new V(), C = new V();
  const solid = shapes.filter(s => !s.deco), ao = new Collider(solid), seen = new Map(), P = new V();
  shapes.forEach((s, k) => {
    let g; seen.clear(); ao.near = s.bound === Infinity ? solid : solid.filter(o => o.bound === Infinity || o.c.distanceTo(s.c) < o.bound + s.bound + .9);
    const shade = q => { const key = `${q.x.toFixed(2)},${q.y.toFixed(2)},${q.z.toFixed(2)},${n.x.toFixed(1)},${n.y.toFixed(1)},${n.z.toFixed(1)}`; let v = seen.get(key); if (v === undefined) { v = .5 + .5 * clamp((ao.d(P.copy(q).addScaledVector(n, .7)) + .05) / .7, 0, 1); seen.set(key, v); } return v; };
    if (s.type === 'box') { const seg = x => Math.min(8, Math.ceil(x * 1.3)); g = new THREE.BoxGeometry(s.half.x * 2, s.half.y * 2, s.half.z * 2, seg(s.half.x), seg(s.half.y), seg(s.half.z)).applyQuaternion(s.rot).translate(s.c.x, s.c.y, s.c.z); }
    else if (s.type === 'cyl') g = new THREE.CylinderGeometry(s.r, s.r, s.hh * 2, s.r > 2 ? 40 : s.r > .5 ? 18 : 10, Math.min(12, Math.ceil(s.hh * 0.7))).translate(s.c.x, s.c.y, s.c.z);
    else g = new THREE.CylinderGeometry(s.r, s.r, s.h + 3, 40, Math.ceil(s.h / 2), true).scale(-1, 1, 1).translate(s.c.x, s.h / 2 - 1.5, s.c.z);
    g = g.toNonIndexed(); const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2);
      n.copy(B).sub(A).cross(C.clone().sub(A)).normalize();
      const j = Math.abs(Math.sin((Math.floor(i / 6) + k * 17) * 12.9898) * 43758.5453) % 1;
      if (s.type === 'shell') wallC.set(tint ?? s.color);
      c.set(s.type !== 'shell' && n.y > 0.75 ? s.top : s.color).multiplyScalar(0.88 + j * 0.2); if (s.type === 'shell') c.lerp(wallC, clamp(A.y / s.h, 0, 1) * .6); // la pared se aclara hacia arriba
      for (const q of [A, B, C]) { pos.push(q.x, q.y, q.z); const e = shade(q); col.push(c.r * e, c.g * e, c.b * e); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lit({ vertexColors: true })); parent.add(m); return m;
}
const maps = buildMaps(), lobby = buildLobby();
maps.forEach(m => { m.mesh = buildMesh([...m.shapes, ...m.deco.map(d => ({ ...d, deco: true }))], inMap, m.wallTop ?? m.sky); m.col = new Collider(m.shapes); m.botCol = new Collider(m.shapes); });
buildMesh([...lobby.shapes, ...lobby.deco.map(d => ({ ...d, deco: true }))], inLobby); const lobbyCol = new Collider(lobby.shapes);

const lavaMat = new THREE.ShaderMaterial({
  uniforms: U, fog: false,
  vertexShader: `uniform float time;varying vec2 p;varying float edge;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xz;edge=length(position.xz);q.y+=sin(q.x*1.3+time*1.4)*.07+sin(q.z*1.7-time)*.07;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader: `uniform float time;varying vec2 p;varying float edge;
  vec2 h(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);}
  void main(){vec2 q=p*.75+vec2(sin(p.y*.6+time*.3),cos(p.x*.6+time*.25))*.35,i=floor(q),f=fract(q);float a=9.,b=9.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=.5+.4*sin(time*.5+6.28*h(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}
  float e=b-a;vec3 c=mix(vec3(1.,.93,.45),vec3(1.,.36,.05),smoothstep(0.,.16,e));c=mix(c,vec3(.72,.1,.06),smoothstep(.2,.65,e));float g=.5+.5*sin(p.x*.5+time*.7)*sin(p.y*.45-time*.5);c*=.85+.35*g;c=mix(c,vec3(.32,.05,.07),smoothstep(.45,.95,e)*.6*(1.-g*.6));c+=vec3(1.,.55,.12)*smoothstep(.93,1.,edge)*.8;gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`,
});
const lava = new THREE.Mesh(new THREE.RingGeometry(0, 1, 40, 14).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), lavaMat); lava.frustumCulled = false; // redonda, del tamaño exacto del mapa
 lavaMat.side = THREE.DoubleSide; inMap.add(lava);
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const sky = makeSky(U.time, U.detail); scene.add(sky);
// Burbujas que se inflan y revientan
const BUB = 16, bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6, 0, 6.3, 0, 1.6), new THREE.MeshBasicMaterial({ color: '#ff9a2e', fog: false }), BUB), bub = Array.from({ length: BUB }, (_, i) => ({ t: i / BUB, x: 0, z: 0, r: .2 })); bubbles.frustumCulled = false; inMap.add(bubbles);
// Chispas y estrellas de los golpes
const SPK = 90, sp = new Float32Array(SPK * 3).fill(-99), sc = new Float32Array(SPK * 3), sv = Array.from({ length: SPK }, () => ({ v: new V(), life: 0 })); let sn = 0;
const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .16, map: dot, vertexColors: true, transparent: true, depthWrite: false, fog: false })); sparks.frustumCulled = false; scene.add(sparks);
function burst(p, color, n = 16, speed = 3) { const c = new THREE.Color(color); for (let i = 0; i < n; i++) { const k = sn++ % SPK; sp.set([p.x, p.y, p.z], k * 3); sc.set([c.r, c.g, c.b], k * 3); sv[k].v.set(Math.random() - .5, Math.random() * .8, Math.random() - .5).multiplyScalar(speed * 1.6); sv[k].life = .5 + Math.random() * .4; } sg.attributes.color.needsUpdate = true; }
const M4 = new THREE.Matrix4();
function effects(dt, R) {
  bub.forEach((b, i) => { b.t += dt * (.35 + (i % 5) * .07); if (b.t > 1 || !b.x) { b.t = b.t > 1 ? 0 : b.t; const a = Math.random() * 6.28, r = 3.5 + Math.random() * (R - 4.5); b.x = Math.cos(a) * r; b.z = Math.sin(a) * r; b.r = .12 + Math.random() * .28; } const s = b.r * Math.sin(Math.min(1, b.t * 1.08) * 1.7); M4.makeScale(s, s * .8, s).setPosition(b.x, lavaY - .03, b.z); bubbles.setMatrixAt(i, M4); }); bubbles.instanceMatrix.needsUpdate = true;
  sv.forEach((s, k) => { if (s.life <= 0) return; s.life -= dt; s.v.y -= 7 * dt; if (s.life <= 0) sp[k * 3 + 1] = -99; else { sp[k * 3] += s.v.x * dt; sp[k * 3 + 1] += s.v.y * dt; sp[k * 3 + 2] += s.v.z * dt; } }); sg.attributes.position.needsUpdate = true;
}
// Luz dorada que marca la cima, donde se ganan los puntos
const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: U.time }, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform float time;void main(){gl_FragColor=vec4(1.,.72,.2,pow(1.-y,1.6)*(.3+.06*sin(time*3.)));}' })); inMap.add(beam);
const EMBERS = 140, ep = new Float32Array(EMBERS * 3), eSeed = Float32Array.from({ length: EMBERS * 3 }, Math.random);
const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
const embers = new THREE.Points(eg, new THREE.PointsMaterial({ color: '#ffb347', size: 0.1, fog: false, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); embers.frustumCulled = false; inMap.add(embers);

// ---------- Letreros ----------
function sign(w, h, px = 512) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false }));
  let last = ''; m.write = (lines, bg = '#2a1233') => {
    const key = JSON.stringify([lines, bg]); if (key === last) return; last = key;
    x.clearRect(0, 0, cv.width, cv.height); if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, cv.width, cv.height, px * 0.05); x.fill(); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [t, size, y, color = '#fff4e4', font = '800'] of lines) {
      if (typeof t === 'number') { const w = cv.width * .8, h = size * px, l = cv.width * .1, q = y * cv.height - h / 2; x.fillStyle = '#5b3f78'; x.beginPath(); x.roundRect(l, q, w, h, h / 2); x.fill(); x.fillStyle = color; x.beginPath(); x.roundRect(l, q, Math.max(h, w * t), h, h / 2); x.fill(); continue; } x.font = `${font} ${size * px}px ${font === '400' ? 'Chango' : 'Nunito'},system-ui,sans-serif`; x.fillStyle = color; x.fillText(t, cv.width / 2, y * cv.height, cv.width * 0.93); }
    tex.needsUpdate = true;
  };
  return m;
}
const put = (o, x, y, z, ry = 0) => { o.position.set(LOBBY.x + x, y, z); o.rotation.y = ry; inLobby.add(o); return o; };
const board = put(sign(5.4, 2.2, 1024), 0, 3.7, -ROOM.z + .03), help = put(sign(3, 1.95, 768), ROOM.x - .03, 3.4, -1.2, -Math.PI / 2);
const score = put(sign(3, 2.3, 768), ROOM.x - .03, 3.4, 2.35, -Math.PI / 2);
const wrist = sign(0.17, 0.13, 340), big = sign(2, 0.8, 640); scene.add(wrist, big); wrist.visible = big.visible = false; big.renderOrder = 5; big.material.depthTest = false;
const button = (p, color) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, 0.16, 24), colorMat(color)); b.position.copy(p); inLobby.add(b); return b; };
const tag = (p, w = 1.2) => { const s = sign(w, 0.36, 512); s.position.copy(p).add(new V(0, .52, -.22)); inLobby.add(s); return s; };
const voteBtn = lobby.buttons.map((p, i) => ({ b: button(p, maps[i].color), s: tag(p) }));
const musicBtn = button(lobby.musicBtn, '#ffc23d'), musicTag = tag(lobby.musicBtn);

// ---------- Espejo gigante y pantalla del mapa (pared izquierda) ----------
const MIR = { x: LOBBY.x - ROOM.x + .04, y0: .15, y1: 3.45, z0: -4.3, z1: 5.2 };
const mirrorRT = new THREE.WebGLRenderTarget(1152, 400, { type: THREE.HalfFloatType, samples: 2 }), mapRT = new THREE.WebGLRenderTarget(640, 288, { type: THREE.HalfFloatType });
function screen(z0, z1, y0, y1, tex, flip) {
  const g = new THREE.BufferGeometry(), w = [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  g.setAttribute('position', new THREE.Float32BufferAttribute(w.flatMap(([z, y]) => [MIR.x, y, z]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(flip ? [1, 0, 0, 0, 0, 1, 1, 1] : [0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, fog: false, side: THREE.DoubleSide })); inLobby.add(m);
  const f = new THREE.Mesh(new THREE.BoxGeometry(.06, y1 - y0 + .24, z1 - z0 + .24), colorMat('#ffc23d')); f.position.set(MIR.x - .035, (y0 + y1) / 2, (z0 + z1) / 2); inLobby.add(f); return m;
}
const mirror = screen(MIR.z0, MIR.z1, MIR.y0, MIR.y1, mirrorRT.texture, false); screen(-1.2, 3.4, 3.8, 5.87, mapRT.texture, true);
const mapTag = put(sign(2.2, .5, 512), -ROOM.x + .05, 4.9, -2.75, Math.PI / 2);
const mirCam = new THREE.PerspectiveCamera(), mapCam = new THREE.PerspectiveCamera(62, 640 / 288, .1, 120); mirCam.matrixAutoUpdate = true;

// ---------- Estado ----------
const nice = [946, 953, 486, 659, 962, 379, 593, 748, 837, 499];
let myColor = nice[Math.random() * nice.length | 0], myName = 'AJOLOTE' + (10 + Math.random() * 90 | 0);
try { const c = localStorage.getItem('colorCode'); if (/^\d{3}$/.test(c)) myColor = +c; myName = cleanName(localStorage.getItem('nombre') || myName); } catch {}
const store = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, code = n => String(n).padStart(3, '0');
const G = { phase: 'demo', t: 0, map: 0, round: 0, result: '', top: [], maps };
const me = { hp: 100, playing: false, vote: -1, stun: 0, wins: 0, joined: 0, out: false, pts: 0, xp: 0, banked: true, fly: 0, padT: 0, safe: 0, note: null };
try { me.wins = +localStorage.getItem('coronas') || 0; me.xp = Math.max(0, +localStorage.getItem('puntos') || 0); } catch {}
function bank(extra = 0) { // guarda los puntos de la ronda una sola vez
  if (me.banked) return; me.banked = true; const a = levelOf(me.xp).level; me.xp += Math.floor(me.pts) + extra; store('puntos', me.xp); const b = levelOf(me.xp).level;
  me.note = b > a ? [`¡Nivel ${b}!`, `Ganaste ${Math.floor(me.pts) + extra} puntos`] : [`+${Math.floor(me.pts) + extra} puntos`, `Nivel ${b}`]; me.noteT = 4; if (b > a) [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, .3, .25, 'triangle', .3 + i * .1));
}
const player = new Player(lobbyCol), others = new Map(), bots = BOTS.slice(1, 4).map((l, i) => new Bot(i, l, colorMat)); bots.forEach(b => inMap.add(b.mesh));
let lavaY = -.7; const cur = () => maps[G.map];

const hands = [0, 1].map(k => {
  const g = new THREE.Group(), m = lit({ color: '#ff9ec4' }), ball = new THREE.SphereGeometry(1, 12, 9);
  const add = (p, s) => { const o = new THREE.Mesh(ball, m); o.position.set(...p); o.scale.set(...s); g.add(o); };
  add([0, 0, 0], [0.05, 0.032, 0.055]); [-1, 0, 1].forEach(f => add([f * 0.032, 0, -0.062], [0.016, 0.016, 0.034])); add([(k ? -1 : 1) * 0.052, 0, -0.01], [0.03, 0.015, 0.016]);
  g.visible = false; g.userData.m = m; scene.add(g); return g;
});
let self; // tu ajolote: solo se ve en el espejo
function setColor(c) { myColor = c; if (self) scene.remove(self); const l = lookOf(c); self = axolotl(l.skin, l.gill, colorMat); self.visible = false; scene.add(self); hands.forEach(h => h.userData.m.color.set(l.skin)); }
setColor(myColor);

function pose(mesh, p, yaw, h0, h1) {
  mesh.position.set(p.x, p.y - .62, p.z); mesh.rotation.set(0, yaw, 0); mesh.updateMatrixWorld();
  mesh.userData.arms.forEach((a, i) => { const h = i ? h1 : h0; a.position.copy(mesh.worldToLocal(h.clone())); });
}

// ---------- Otros jugadores ----------
const num = (x, a = -200, b = 200) => Number.isFinite(x) ? clamp(x, a, b) : 0;
function clean(d) { // nunca confiar en lo que llega de la red
  const p = Array.isArray(d.p) ? d.p : []; return { p: Array.from({ length: 10 }, (_, i) => num(p[i])), c: num(d.c, 0, 999) | 0, n: cleanName(d.n), a: d.a ? 1 : 0, z: d.z ? 1 : 0, s: num(d.s, 0, 999) | 0, l: num(d.l, 1, 999) | 0 || 1, h: num(d.h, 0, 100), v: num(d.v ?? -1, -1, maps.length - 1) | 0, r: num(d.r, 0, 1e9) };
}
function setOther(id, d) {
  let o = others.get(id);
  if (o && (o.d.c !== d.c || o.d.n !== d.n || o.d.l !== d.l)) { dropOther(id); o = null; }
  if (!o) {
    const l = lookOf(d.c); o = { mesh: axolotl(l.skin, l.gill, colorMat), head: new V().fromArray(d.p), yaw: d.p[3], hands: [new V().fromArray(d.p, 4), new V().fromArray(d.p, 7)], tag: sign(.7, .16, 256) };
    o.tag.write([[`${d.n}  Nv ${d.l}`, .12, .52]]); scene.add(o.mesh, o.tag); others.set(id, o);
  }
  if (d.z && !o.d?.z && me.seenAll) { boing(clamp(1.1 - o.head.distanceTo(player.head) / 12, 0, .8)); burst(o.head, '#ffe27a'); }
  o.d = d;
}
function dropOther(id) { const o = others.get(id); if (!o) return; scene.remove(o.mesh, o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); others.delete(id); }
const clearOthers = () => [...others.keys()].forEach(dropOther);
function moveOthers(dt) {
  const k = 1 - Math.exp(-14 * dt), t = new V();
  for (const o of others.values()) {
    const p = o.d.p, f = t.fromArray(p).distanceTo(o.head) > 4 ? 1 : k;
    o.head.lerp(t, f); o.yaw += Math.atan2(Math.sin(p[3] - o.yaw), Math.cos(p[3] - o.yaw)) * f;
    o.hands[0].lerp(t.fromArray(p, 4), f); o.hands[1].lerp(t.fromArray(p, 7), f);
    pose(o.mesh, o.head, o.yaw, o.hands[0], o.hands[1]); o.spin = o.d.z ? (o.spin || 0) + dt * 13 : 0; if (o.spin) { o.mesh.rotation.x = Math.sin(o.spin) * .9; o.mesh.rotation.z = Math.cos(o.spin * .8) * .7; } o.tag.position.copy(o.head).setY(o.head.y + .42); o.tag.lookAt(player.head);
  }
}
const myState = () => { const f = facing(), r = x => Math.round(x * 100) / 100, h = player.hands; return { p: [...player.head.toArray(), Math.atan2(-f.x, -f.z), ...h[0].p.toArray(), ...h[1].p.toArray()].map(r), c: myColor, n: myName, a: me.playing ? 1 : 0, z: me.fly > 0 ? 1 : 0, s: Math.floor(me.pts), l: levelOf(me.xp).level, h: Math.round(me.hp), v: me.vote, r: G.round }; };

let room = cleanRoom(new URLSearchParams(location.search).get('sala')) || 'publica';
const net = new Net(room, {
  role() { clearOthers(); },
  left: dropOther,
  guest(id, d) { // soy anfitrión
    if (d.k === 's') setOther(id, clean(d));
    else if (d.k === 'slap') deliverSlap(id, String(d.to), num(d.x, -1, 1), num(d.z, -1, 1), num(d.s ?? 1, .3, 1.6));
    else if (d.k === 'bot') bots[num(d.i, 0, 2) | 0].hit(new V(num(d.x, -1, 1), 0, num(d.z, -1, 1)), num(d.s ?? 1, .3, 1.6));
  },
  host(d) { // soy invitado
    if (d.k === 'slap') return slapped(num(d.x, -1, 1), num(d.z, -1, 1), num(d.s ?? 1, .3, 1.6));
    if (d.k !== 'w' || !Array.isArray(d.o)) return;
    const seen = new Set();
    for (const [id, s] of d.o.slice(0, 12)) if (id !== net.id && s) { seen.add(String(id)); setOther(String(id), clean(s)); }
    for (const id of [...others.keys()]) if (!seen.has(id)) dropOther(id);
    if (d.phase !== G.phase || d.round !== G.round) enter(d.phase === 'round' ? 'round' : 'lobby', num(d.map, 0, maps.length - 1) | 0, num(d.round, 0, 1e9), String(d.result ?? '').slice(0, 90), Array.isArray(d.top) ? d.top.slice(0, 6).map(r => [cleanName(r?.[0]), num(r?.[1], 0, 1200) | 0, String(r?.[2]).slice(0, 5)]) : []);
    if (Math.abs(G.t - d.t) > .3) G.t = num(d.t, 0, ROUND);
    (d.b ?? []).slice(0, 3).forEach((b, i) => { bots[i].net = Array.isArray(b) ? b.map(x => num(x)) : null; });
  },
});
const isHost = () => net.role !== 'guest';
const atPc = p => Math.abs(p.x - LOBBY.x + 5.2) < 1.3 && p.z < -3.2 && p.z > -6; // en la computadora no hay manotazos
function deliverSlap(from, to, x, z, s) {
  const a = from === net.id ? player.head : others.get(from)?.head, b = to === net.id ? player.head : others.get(to)?.head;
  if (!a || !b || a.distanceTo(b) > 2.6 || atPc(b)) return;
  if (to === net.id) slapped(x, z, s); else net.to(to, { k: 'slap', x, z, s });
}
function slapped(x, z, s = 1) { // sales volando según la fuerza, rebotas y puedes tumbar a otros
  if (me.fly > .7) return; me.stun = .3 + .15 * s; me.fly = 1.1; me.chain = new Set(); player.bounce = .6; const old = player.vel.clone().multiplyScalar(.4); player.vel.set(x, 0, z); if (player.vel.lengthSq() < .01) player.vel.set(1, 0, 0);
  player.vel.normalize().multiplyScalar(3 + 2.6 * s).add(old).setY(2.4 + 1.3 * s).clampLength(0, 9); boing(1, s); burst(player.head.clone().add(facing().multiplyScalar(.5)), '#ffe27a', 14); buzz(0, 1, 120); buzz(1, 1, 120); }
let sendT = 0;
function sync(dt) {
  if ((sendT += dt) < 1 / 15) return; sendT = 0;
  if (net.role === 'guest') net.toHost({ k: 's', ...myState() });
  else if (net.role === 'host' && net.conns.size) net.toAll({ k: 'w', phase: G.phase, round: G.round, map: G.map, t: +G.t.toFixed(2), result: G.result, top: G.top, o: [[net.id, myState()], ...[...others].map(([id, o]) => [id, o.d])], b: bots.map(b => b.alive ? [b.pos.x, b.pos.y, b.pos.z, b.mesh.rotation.y, b.mesh.rotation.x].map(x => +x.toFixed(2)) : 0) });
}

// ---------- Rondas ----------
const headLocal = new V(0, 1.6, 0), handLocal = [null, null], handQuat = [new THREE.Quaternion(), new THREE.Quaternion()], headQuat = new THREE.Quaternion();
const forward = () => new V(0, 0, -1).applyQuaternion(headQuat), facing = () => forward().applyAxisAngle(UP, player.yaw);
function place(p, face) { const f = forward(), d = face.clone().sub(p); player.teleport(p, headLocal, Math.atan2(-d.x, -d.z) - Math.atan2(-f.x, -f.z)); player.world(headLocal, player.head); }
function toLobby() { me.playing = false; me.stun = 0; player.col = lobbyCol; const p = lobby.spawn(Math.random() * 8 | 0); place(p, p.clone().add(new V(-.35, 0, -1))); pressed = true; }
function enter(phase, map, round, result = '', top = []) {
  if (phase === 'lobby') bank(me.playing && me.hp > 0 && me.up && G.phase === 'round' && G.t >= ROUND - 1 ? SURVIVE : 0);
  if (phase === 'round') { me.pts = 0; bots.forEach(b => { b.pts = 0; }); } else if (top.length && top[0][1] > 0 && top[0][2] === net.id) { me.wins++; store('coronas', me.wins); }
  G.top = phase === 'round' ? [] : top;
  const was = G.phase; Object.assign(G, { phase, map, round, result, t: 0, wave: -1, beep: 99 });
  if (phase === 'round') {
    const n = Math.max(0, 3 - others.size); bots.forEach((b, i) => { b.net = null; if (i < n) b.reset(maps[map], i); else b.state = 'off'; });
    me.vote = -1; me.hp = 100; me.out = false; me.joined = -1; if (renderer.xr.isPresenting) tone(300, 700, .3);
  } else { me.vote = -1; if (was === 'round' && me.playing) toLobby(); }
}
function voteCount() { const n = maps.map(() => 0); if (me.vote >= 0) n[me.vote]++; for (const o of others.values()) if (o.d.v >= 0) n[o.d.v]++; return n; }
const leading = () => { const n = voteCount(), m = Math.max(...n); return m ? n.indexOf(m) : (G.round + 1) % maps.length; };
function stepRules(dt) { // el reloj corre en todos; solo el anfitrión decide
  G.t += dt; const people = 1 + others.size;
  if (G.phase === 'lobby') {
    if (isHost()) {
      if (G.t < VOTE - 6 && voteCount().reduce((a, b) => a + b) >= people) G.t = VOTE - 6;
      if (G.t >= VOTE) { const n = voteCount(), m = Math.max(...n), c = maps.map((_, i) => i).filter(i => m ? n[i] === m : i !== G.map); enter('round', c[Math.random() * c.length | 0], G.round + 1); }
    }
    const left = Math.ceil(VOTE - G.t); if (left <= 3 && left > 0 && left !== G.beep) { G.beep = left; tone(440, 440, .15); }
  } else if (G.phase === 'round') {
    lavaY = lavaAt(G.t, cur());
    const left = Math.ceil(PREP - G.t); if (left <= 5 && left > 0 && left !== G.beep) { G.beep = left; tone(500, 500, .15); }
    const w = waveAt(G.t); if (w !== G.wave) { G.wave = w; if (w >= 0 && waveRises(w)) siren(); }
    if (isHost()) {
            for (const b of bots) {
        b.update(dt, lavaY, cur().botCol, cur().routes); if (b.alive) if (isUp(b.pos.y, lavaY, cur().top)) b.pts = (b.pts || 0) + RATE * dt;
        if (b.state === 'fly' && b.vel.length() > 2) for (const c of bots) if (c !== b && c.alive && c.state !== 'fly' && c.pos.distanceTo(b.pos) < .5) { c.hit(b.vel, .5); b.vel.multiplyScalar(.6); }
      }
      const alive = (me.playing ? 1 : 0) + [...others.values()].filter(o => o.d.a && o.d.r === G.round).length;
      if (G.t >= ROUND || (G.phase === 'round' && renderer.xr.isPresenting && G.t > PREP + 1 && !alive)) {
        const names = [...(me.playing && me.hp > 0 ? [myName] : []), ...[...others.values()].filter(o => o.d.a && o.d.h > 0 && o.d.r === G.round).map(o => o.d.n), ...bots.filter(b => b.alive).map(b => b.look.name)];
        const end = G.t >= ROUND, plus = ok => end && ok ? SURVIVE : 0; if (end) winRound();
        const top = [[myName, Math.floor(me.pts) + plus(me.playing && me.hp > 0 && me.up), net.id], ...[...others].filter(([, o]) => o.d.r === G.round).map(([id, o]) => [o.d.n, o.d.s + plus(o.d.a && o.d.h > 0 && isUp(o.head.y - .62, lavaY, cur().top)), id]), ...bots.filter(b => b.state !== 'off').map((b, i) => [b.look.name.toUpperCase(), Math.floor(b.pts || 0) + plus(b.alive && isUp(b.pos.y, lavaY, cur().top)), 'bot' + i])].sort((a, b) => b[1] - a[1]).slice(0, 6);
        enter('lobby', G.map, G.round, `${top[0][1] ? `Ganó ${top[0][0]} con ${top[0][1]} puntos. ` : ''}${end ? (names.length === 1 ? 'Sobrevivió 1' : `Sobrevivieron ${names.length}`) : 'La lava los atrapó'}`, top);
      }
    } else if (G.t >= ROUND - .15) winRound();
  }
}
let wonRound = -1;
function winRound() { if (!me.playing || me.hp <= 0 || wonRound === G.round) return; wonRound = G.round; [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .35, .25, 'triangle', i * .12)); }

const pulse = [null, null]; let pressed = true, turned = false;
const buzz = (i, s, ms) => { try { pulse[i]?.pulse?.(s, ms); } catch {} };
function readInput(frame) {
  const space = renderer.xr.getReferenceSpace(), vp = frame.getViewerPose(space); if (!vp) return false;
  const t = vp.transform; headLocal.copy(t.position); headQuat.copy(t.orientation); handLocal[0] = handLocal[1] = null;
  for (const s of frame.session.inputSources) {
    const i = s.handedness === 'left' ? 0 : s.handedness === 'right' ? 1 : -1; if (i < 0) continue;
    const pose = frame.getPose(s.gripSpace ?? s.targetRaySpace, space);
    if (pose) { handLocal[i] = new V().copy(pose.transform.position); handQuat[i].copy(pose.transform.orientation); }
    pulse[i] = s.gamepad?.hapticActuators?.[0];
    if (i === 1 && s.gamepad) { const x = s.gamepad.axes[2] ?? 0; if (Math.abs(x) > 0.7 && !turned) { player.turn(-Math.sign(x) * Math.PI / 6, headLocal); turned = true; } else if (Math.abs(x) < 0.4) turned = false; }
  }
  return true;
}
let slapWait = 0;
const knock = (id, d, s) => isHost() ? deliverSlap(net.id, id, d.x, d.z, s) : net.toHost({ k: 'slap', to: id, x: d.x, z: d.z, s }), knockBot = (i, d, s) => isHost() ? bots[i].hit(d, s) : net.toHost({ k: 'bot', i, x: d.x, z: d.z, s });
function stepPlayer(dt) {
  if (G.phase === 'round' && !me.playing && !me.out && me.joined !== G.round && !(performance.now() - pc.last < 4000 && G.t < PREP - 6)) { // si estás escribiendo, espera un poco // entra a la ronda
    me.joined = G.round;
    if (G.t < PREP) { me.playing = true; me.hp = 100; me.pts = 0; me.up = false; me.banked = false; player.col = cur().col; const s = cur().spawns, i = (+net.id.slice(1) || 0) % s.length; place(s[i], cur().routes[i % 2][0]); } else me.out = true;
  }
  me.stun -= dt; if (me.fly > 0 && (me.fly -= dt) <= 0) player.bounce = 0; player.update(dt, headLocal, me.stun > 0 ? [null, null] : handLocal);
  player.hands.forEach((h, i) => { if (h.impact) { thud(h.impact * .8, me.playing ? 300 : 500); buzz(i, h.impact, 35); } });
  if (!me.playing) {
    const near = b => player.hands.some(h => h.live && h.p.distanceTo(b.position) < .3), i = voteBtn.findIndex(x => near(x.b)), m = near(musicBtn);
    if (i < 0 && !m) pressed = false;
    else if (!pressed) { pressed = true; buzz(0, .6, 50); buzz(1, .6, 50); tone(500, 800, .12); if (m) toggleMusic(); else if (G.phase === 'lobby') me.vote = i; }
  } else {
    if ((me.padT -= dt) < 0 && me.fly <= 0) for (const pad of cur().pads) { // trampolines
      if (Math.abs(player.head.y - .62 - pad.p.y) > .3 || Math.hypot(player.head.x - pad.p.x, player.head.z - pad.p.z) > .62) continue;
      player.vel.set((pad.to.x - player.head.x) / pad.T, pad.v.y, (pad.to.z - player.head.z) / pad.T); me.stun = .35; me.padT = .8;
      boing(.5, .3); tone(300, 900, .25, .2); burst(player.head.clone().setY(pad.p.y + .1), '#3df0ff', 16, 3); buzz(0, .8, 80); buzz(1, .8, 80); break;
    }
    const feet = player.head.y - .5;
    if (feet < lavaY) {
      if (!me.wet) { me.wet = true; me.up = false; burst(player.head.clone().setY(lavaY + .1), '#ff7a1e', 24, 4); thud(1, 500); } me.hp -= 22 * dt; me.burn = 1; const deep = clamp((lavaY - feet) / .5, 0, 1); player.vel.y += 17 * deep * dt; player.vel.multiplyScalar(Math.exp(-1.5 * dt)); // flotas y puedes bracear hasta un borde
      player.hands.forEach(h => { if (h.live && !h.touch && h.p.y < lavaY) { const s = h.speed.clone().sub(player.vel); if (s.length() < 12) player.vel.addScaledVector(s.setY(0), -1.6 * dt); } });
      if (Math.random() < dt * 8) { buzz(0, .5, 60); buzz(1, .5, 60); hissBurn(); }
    } else {
      me.wet = false; me.hp = Math.min(100, me.hp + 2 * dt);
      me.up = isUp(player.head.y - .62, lavaY, cur().top); if (me.up) me.pts += RATE * dt;
    }
    if (me.hp <= 0) { me.hp = 0; me.out = true; bank(); tone(400, 50, .8, .35, 'sawtooth'); toLobby(); return; }
  }
  if ((slapWait -= dt) < 0) player.hands.forEach((h, i) => {
    if (!h.live || slapWait > 0 || atPc(h.p) || h.speed.length() < 1.5) return; const c = new V(), d = h.speed.clone().setY(0).normalize();
    const s = clamp(h.speed.length() / 3.2, .5, 1.6), hit = p => { slapWait = .35; boing(.75, s); burst(p, '#ffe27a'); buzz(i, 1, 90); };
    if (me.playing) bots.forEach((b, k) => { if (b.mesh.visible && c.copy(b.mesh.position).setY(b.mesh.position.y + .45).distanceTo(h.p) < .42) { hit(c); knockBot(k, d, s); } });
    for (const [id, o] of others) if (!atPc(o.head) && c.copy(o.head).setY(o.head.y - .15).distanceTo(h.p) < .4) { hit(c); knock(id, d, s); }
  });
  if (me.fly > 0 && player.vel.length() > 2) { // efecto boliche: si vuelas contra alguien, también sale volando
    const d = player.vel.clone().setY(0).normalize(), go = id => { me.chain.add(id); player.vel.multiplyScalar(.55); boing(.7, .5); };
    for (const [id, o] of others) if (!me.chain.has(id) && o.head.distanceTo(player.head) < .55) { go(id); knock(id, d, .6); }
    if (me.playing) bots.forEach((b, k) => { if (b.mesh.visible && !me.chain.has('b' + k) && b.mesh.position.distanceTo(player.head) < .9) { go('b' + k); knockBot(k, d, .6); } });
  }
}

// ---------- Computadora ----------
const pc = { tab: 'COLOR', at: 0, name: '', room: '', msg: '', last: -1e9 }, pcScreen = put(sign(1.55, .95, 1024), -5.2, 1.375, -5.222);
const keyboard = new Keyboard(colorMat, (k, hand) => { buzz(hand, .55, 18); typeKey(k); });
keyboard.group.position.set(LOBBY.x - 5.2, .66, -4.55); keyboard.group.rotation.x = -52 * Math.PI / 180; inLobby.add(keyboard.group);
const nope = () => tone(200, 140, .12, .15, 'square');
function typeKey(k) {
  pc.last = performance.now();
  if (k === 'COLOR' || k === 'NOMBRE' || k === 'SALA') { Object.assign(pc, { tab: k, at: 0, name: '', room: '', msg: '' }); return; }
  if (pc.tab === 'COLOR') {
    if (/^\d$/.test(k)) { const d = code(myColor).split(''); d[pc.at] = k; pc.at = (pc.at + 1) % 3; setColor(+d.join('')); store('colorCode', d.join('')); }
    else if (k === 'BORRAR') pc.at = (pc.at + 2) % 3; else if (k === 'LISTO') { pc.at = 0; pc.msg = '¡Color guardado!'; } else nope();
  } else if (pc.tab === 'NOMBRE') {
    if (k === 'BORRAR') pc.name = pc.name.slice(0, -1);
    else if (k === 'LISTO') { if (!pc.name) return nope(); const n = cleanName(pc.name); pc.msg = n === pc.name ? '¡Nombre guardado!' : 'Ese nombre no se puede usar'; if (n === pc.name) { myName = n; store('nombre', n); tone(600, 900, .15); } else nope(); pc.name = ''; }
    else if (pc.name.length < 12) { pc.name += k; pc.msg = ''; } else nope();
  } else if (k === 'BORRAR') pc.room = pc.room.slice(0, -1);
  else if (k === 'LISTO') { goRoom(cleanRoom(pc.room) || 'publica'); pc.room = ''; }
  else if (k !== 'Ñ' && pc.room.length < 12) { pc.room += k; pc.msg = ''; } else nope();
}
function goRoom(r) {
  tone(600, 900, .15); if (r === room && net.role !== 'solo') { pc.msg = 'Ya estás en esa sala'; return; }
  room = r; clearOthers(); enter('lobby', 0, 0); me.out = false; me.joined = -1; net.enterRoom(r); roomText();
  try { const u = new URL(location.href); if (r === 'publica') u.searchParams.delete('sala'); else u.searchParams.set('sala', r); history.replaceState(null, '', u); } catch {}
}
function drawPc() {
  const blink = U.time.value % 1 < .5 ? '_' : ' ', tabs = ['COLOR', 'NOMBRE', 'SALA'].map(t => t === pc.tab ? `[ ${t} ]` : t).join('     '), L = [[tabs, .042, .09, '#ffc23d']], people = 1 + others.size;
  if (pc.tab === 'COLOR') { const d = code(myColor), s = lookOf(myColor).skin; L.push([[0, 1, 2].map(i => i === pc.at && blink === ' ' ? '\u2007' : d[i]).join('  '), .17, .42, +d[0] + +d[1] * 2 + +d[2] < 7 ? '#fff4e4' : s, '800'], ['rojo      verde      azul', .045, .64, '#8fe3d6'], [pc.msg || 'Escribe 3 números, de 000 a 999', .042, .83]); }
  else if (pc.tab === 'NOMBRE') L.push([pc.name + blink, .1, .42, '#fff4e4'], [`Te llamas ${myName}`, .045, .64, '#8fe3d6'], [pc.msg || 'Inventa un apodo y toca LISTO', .042, .8], ['No uses tu nombre real', .034, .92, '#ff9ec4']);
  else L.push([pc.room + blink, .1, .4, '#fff4e4'], [net.role === 'solo' ? 'Conectando…' : `Estás en ${room === 'publica' ? 'la sala pública' : room.toUpperCase()}: ${people} de 10`, .045, .61, '#8fe3d6'], [pc.msg || 'Escribe un código y toca LISTO', .042, .77], ['Tus amigos escriben el mismo. Vacío: sala pública', .034, .9, '#ff9ec4']);
  pcScreen.write(L, '#241038');
}
const hissBurn = () => thud(.35, 2200);

// ---------- Lo que se ve ----------
const hurt = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 10), new THREE.MeshBasicMaterial({ color: '#ff3b12', transparent: true, opacity: 0, side: THREE.BackSide, depthTest: false, fog: false })); hurt.renderOrder = 9; scene.add(hurt);
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
function writeSigns() {
  const n = voteCount(), people = 1 + others.size, on = net.role === 'solo' ? 'Sin conexión: juegas con ajolotes robot' : `${room === 'publica' ? 'Sala pública' : 'Sala ' + room.toUpperCase()}: ${people} ${people === 1 ? 'jugador' : 'jugadores'}`;
  if (G.phase === 'round') board.write([[me.out ? 'Espera la siguiente ronda' : '¡A jugar!', .07, .22, '#ffc23d', '400'], [`Quedan ${mmss(ROUND - G.t)}`, .06, .5], ['Mira la partida en la pantalla de la izquierda', .033, .72], [on, .03, .88, '#8fe3d6']]);
  else board.write([['Elige el mapa', .085, .2, '#ffc23d', '400'], [`Empieza en ${mmss(VOTE - G.t)}`, .055, .46], [G.result || 'Toca un botón para votar', .034, .67], [`${on}   Coronas: ${me.wins}`, .03, .86, '#8fe3d6']]);
  voteBtn.forEach(({ s }, i) => s.write([[maps[i].name, .1, .34, maps[i].color], [n[i] ? `${n[i]} ${n[i] === 1 ? 'voto' : 'votos'}` : 'Votar', .075, .74, '#fff4e4']], me.vote === i ? '#7a3a8c' : '#2a1233'));
  musicTag.write([['Música', .1, .34], [musicOn ? 'Encendida' : 'Apagada', .08, .74, '#ffc23d']]);
  mapTag.write([[G.phase === 'round' ? 'En vivo' : 'Va ganando', .07, .3, '#8fe3d6'], [maps[G.phase === 'round' ? G.map : leading()].name, .1, .7, '#ffc23d']]);
  { const l = levelOf(me.xp); score.write([[`Nivel ${l.level}`, .085, .12, '#ffc23d', '400'], [l.have / l.need, .035, .24, '#4cc4a4'], [`${l.have} de ${l.need} puntos para subir`, .038, .34], ...(G.top.length ? G.top.slice(0, 5).map(([n, p, id], i) => [`${i + 1}. ${n}   ${p}`, .05, .47 + i * .105, id === net.id ? '#ffc23d' : '#fff4e4']) : [['Solo hay puntos hasta arriba, en la cima', .04, .52], [`+${RATE} por cada segundo en la cima`, .04, .65, '#8fe3d6'], [`+${SURVIVE} si terminas la ronda en la cima`, .04, .78]])]); }
  help.write([['Cómo jugar', .075, .1, '#ffc23d', '400'], ['Empuja el piso hacia atrás para avanzar', .046, .27], ['Golpea hacia abajo para saltar', .046, .4], ['Abraza troncos o empuja dos paredes para trepar', .042, .53], ['Computadora: tu color, tu nombre y salas', .046, .66], ['Los círculos azules son trampolines', .046, .79], ['Stick derecho: girar', .04, .92, '#8fe3d6']]);
}
document.fonts?.load('40px Chango').then(() => [board, help, score, mapTag, musicTag, pcScreen, ...voteBtn.map(x => x.s)].forEach(s => s.write([]))).then(() => keyboard.paint());

// Sombras redondas: ayudan a calcular dónde vas a caer
const shadows = Array.from({ length: 13 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dot, color: '#1a0820', transparent: true, depthWrite: false, fog: false })); m.visible = false; scene.add(m); return m; }), lobbySh = new Collider(lobby.shapes);
function castShadows() {
  const list = []; if (renderer.xr.isPresenting) { list.push([player.head, !me.playing]); for (const o of others.values()) list.push([o.head, !o.d.a]); } bots.forEach(b => { if (b.mesh.visible) list.push([b.mesh.position.clone().setY(b.mesh.position.y + .4), false]); });
  shadows.forEach((m, i) => {
    const e = list[i]; m.visible = false; if (!e || (renderer.xr.isPresenting && e[1] === me.playing)) return; const c = e[1] ? lobbySh : cur().botCol, p = e[0].clone(), y = p.y; c.focus(p, 1);
    let d = 1; for (let k = 0; k < 14 && y - p.y < 7; k++) { if (k === 5) c.focus(p, 4); d = c.d(p); if (d < .02) break; p.y -= Math.min(d, .9); }
    if (d < .02 && (e[1] || p.y > lavaY)) { const h = y - p.y; m.visible = true; m.position.copy(p).setY(p.y + .03); m.scale.setScalar(.75 + h * .12); m.material.opacity = clamp(.75 - h * .09, .12, .7); }
  });
}
function view(lobbySide, map) { // muestra solo una zona a la vez
  inLobby.visible = lobbySide; inMap.visible = !lobbySide; maps.forEach((m, i) => m.mesh.visible = i === map);
  const m = maps[map]; sky.set(lobbySide ? 5 : map); beam.position.set(0, m.top + .02, m.beamZ || 0); beam.scale.set(1.75, 9, 1.75); lava.scale.set(m.R * .996, 1, m.R * .996); scene.fog.color.set(lobbySide ? '#7cc9ea' : m.sky); scene.fog.near = lobbySide ? 40 : m.fog[0]; scene.fog.far = lobbySide ? 90 : m.fog[1];
}
function orbit(cam, m, y, dt) { const a = U.time.value * .12; cam.position.set(Math.cos(a) * (m.R - 1.2), y, Math.sin(a) * (m.R - 1.2)); cam.lookAt(0, y - 3.4, 0); }
let camY = 5, tick = 0;
function renderScreens() {
  const xr = renderer.xr.enabled, old = renderer.getRenderTarget(), vis = [hands[0].visible, hands[1].visible, wrist.visible, big.visible, hurt.visible];
  renderer.xr.enabled = false; [...hands, wrist, big, hurt].forEach(o => o.visible = false);
  if (tick++ % 3 === 0) {
    const i = G.phase === 'round' ? G.map : leading(), m = maps[i], y = G.phase === 'round' ? Math.max(4.5, lavaY + 4.5) : m.top * .45 + 3.5, keep = lava.position.y, kb = bots.map(b => b.mesh.visible);
    if (G.phase !== 'round') { bots.forEach(b => b.mesh.visible = false); lava.position.y = -.7; U.lavaY.value = -9; }
    view(false, i); orbit(mapCam, m, y); renderer.setRenderTarget(mapRT); renderer.render(scene, mapCam);
    lava.position.y = keep; U.lavaY.value = lavaY; bots.forEach((b, k) => b.mesh.visible = kb[k]);
  }
  if (quality < 2 && tick % 2) { renderer.setRenderTarget(old); renderer.xr.enabled = xr; [hands[0].visible, hands[1].visible, wrist.visible, big.visible, hurt.visible] = vis; return; }
  view(true, G.map); const e = player.head, d = Math.max(.12, e.x - MIR.x);
  mirCam.position.set(MIR.x - d, e.y, e.z); mirCam.lookAt(LOBBY.x + 50, e.y, e.z); mirCam.updateMatrixWorld();
  mirCam.projectionMatrix.makePerspective(MIR.z0 - e.z, MIR.z1 - e.z, MIR.y1 - e.y, MIR.y0 - e.y, d, 60, renderer.coordinateSystem); mirCam.projectionMatrixInverse.copy(mirCam.projectionMatrix).invert();
  self.visible = true; mirror.visible = false; renderer.setRenderTarget(mirrorRT); renderer.render(scene, mirCam); self.visible = false; mirror.visible = true;
  renderer.setRenderTarget(old); renderer.xr.enabled = xr;[hands[0].visible, hands[1].visible, wrist.visible, big.visible, hurt.visible] = vis;
}

// Si el visor va lento, baja los efectos poco a poco
let slow = 0, avg = 1 / 72, quality = 2;
function adapt(real) {
  if (real > .2 || quality === 0) return; avg += (real - avg) * .02; slow = avg > 1 / 60 ? slow + real : 0;
  if (slow > 3) { quality--; slow = 0; avg = 1 / 72; if (quality === 1) renderer.xr.setFoveation(1); else U.detail.value = 0; }
}
let before = performance.now(), wasXR = false;
renderer.setAnimationLoop((_, frame) => {
  const now = performance.now(), real = (now - before) / 1000, dt = Math.min(real, 0.05); before = now; U.time.value += dt;
  const xr = renderer.xr.isPresenting;
  if (xr && frame && readInput(frame)) {
    if (!wasXR) { wasXR = true; me.playing = false; me.out = false; enter('lobby', 0, 0); toLobby(); net.start(); }
    adapt(real); stepRules(Math.min(real, 1)); stepPlayer(dt); moveOthers(dt); sync(real);
    rig.position.copy(player.pos); rig.rotation.y = player.yaw;
    const yawQ = new THREE.Quaternion().setFromAxisAngle(UP, player.yaw), f = facing();
    hands.forEach((g, i) => { g.visible = !!handLocal[i] && me.stun <= 0; g.position.copy(player.hands[i].p); g.quaternion.copy(yawQ).multiply(handQuat[i]); });
    pose(self, player.head, Math.atan2(-f.x, -f.z), player.hands[0].p, player.hands[1].p);
    wrist.visible = me.playing && hands[0].visible;
    if (wrist.visible) { const hp = Math.ceil(me.hp); wrist.write([[`Vida ${hp}`, .16, .17, hp > 50 ? '#7be0a0' : hp > 25 ? '#ffc23d' : '#ff7a5c'], [G.t < PREP ? `Lava en ${Math.ceil(PREP - G.t)} s` : `Lava a ${Math.max(0, player.head.y - .5 - lavaY).toFixed(0)} m`, .11, .4, '#ffc23d'], [me.up ? `${Math.floor(me.pts)} puntos` : `Cima a ${Math.max(1, Math.ceil(cur().top - player.head.y + .62))} m`, .12, .63, me.up ? '#ffc23d' : '#8fe3d6'], [mmss(ROUND - G.t), .1, .85]]); wrist.position.copy(player.hands[0].p).add(new V(0, .11, 0)); wrist.lookAt(player.head); }
    let msg = null;
    if (me.playing) { if (G.t < 3) msg = [cur().name, '¡Sube ya!']; else if (PREP - G.t <= 5 && G.t < PREP) msg = [String(Math.ceil(PREP - G.t)), '']; else if (G.wave >= 0 && waveRises(G.wave)) { const u = (G.t - PREP) % ((ROUND - PREP) / 8); if (u < 2.2) msg = [G.wave === 7 ? '¡Última oleada!' : '¡Sube la lava!', '']; } }
    else if (me.note && (me.noteT -= dt) > 0) msg = me.note;
    me.seenAll = true; big.visible = !!msg; if (msg) { const h = f.clone().setY(0).normalize(); big.position.copy(player.head).addScaledVector(h, 2.4).add(new V(0, .5, 0)); big.lookAt(player.head); big.write([[msg[0], msg[0].length < 3 ? .3 : .11, msg[1] ? .35 : .5, '#ffc23d', '400'], [msg[1], .08, .75]], msg[0].length < 3 ? null : '#2a1233d0'); }
    me.burn = Math.max(0, (me.burn ?? 0) - dt * 2); hurt.position.copy(player.head); hurt.material.opacity = me.burn * .38; hurt.visible = me.burn > 0;
    setMusic(me.playing ? 'round' : 'lobby', G.t / ROUND); lavaVolume(me.playing ? clamp(1.1 - (player.head.y - lavaY) / 7, 0.05, 1) : 0);
    bots.forEach(b => { if (!isHost()) { const n = b.net; b.mesh.visible = !!n && G.phase === 'round'; if (n) { b.mesh.position.lerp(new V(n[0], n[1], n[2]), 1 - Math.exp(-14 * dt)); b.mesh.rotation.set(n[4] || 0, n[3] || 0, 0); } } else b.mesh.visible = b.alive && G.phase === 'round'; });
    U.lavaY.value = lava.position.y = lavaY; if (tick % 9 === 0 || G.phase !== 'round') writeSigns();
    keyboard.update(dt, player.hands, !me.playing && me.stun <= 0); castShadows(); effects(dt, cur().R); if (!me.playing) { drawPc(); renderScreens(); } view(!me.playing, G.map); for (const o of others.values()) o.tag.visible = true;
  } else if (!xr) {
    if (wasXR || G.phase === 'demo') { wasXR = false; net.close(); clearOthers(); [...hands, wrist, big, hurt].forEach(h => h.visible = false); enter('round', (G.map + (G.round ? 1 : 0)) % maps.length, G.round + 1); }
    stepRules(dt); if ((G.t > 50 && !G.freeCam) || bots.every(b => !b.alive)) enter('round', (G.map + 1) % maps.length, G.round + 1); lavaY = Math.max(lavaY, -.7);
    bots.forEach(b => b.mesh.visible = b.alive); U.lavaY.value = lava.position.y = lavaY; castShadows(); effects(dt, cur().R); view(false, G.map);
    rig.position.set(0, 0, 0); rig.rotation.y = 0; camY += (Math.max(6.5, lavaY + 5) - camY) * dt; if (!G.freeCam) orbit(camera, cur(), camY);
  }
  for (let i = 0; i < EMBERS; i++) { const a = eSeed[i * 3] * 6.283 + U.time.value * .1, r = 3.3 + eSeed[i * 3 + 1] * 9, h = (eSeed[i * 3 + 2] * 9 + U.time.value * (.5 + eSeed[i * 3])) % 9; ep[i * 3] = Math.cos(a) * r; ep[i * 3 + 1] = lavaY + h; ep[i * 3 + 2] = Math.sin(a) * r; }
  eg.attributes.position.needsUpdate = true; renderer.render(scene, camera);
});

// ---------- Entrar a VR ----------
const btn = document.getElementById('enter');
function roomText() { document.getElementById('room').textContent = room === 'publica' ? 'Sala pública. Para jugar solo con tus amigos, escribe un código en la computadora del lobby.' : `Sala privada: ${room.toUpperCase()}`; }
roomText();
async function setup() {
  let ok = false; try { ok = await navigator.xr?.isSessionSupported('immersive-vr'); } catch {}
  btn.disabled = !ok; btn.textContent = ok ? 'Entrar a VR' : 'Ábrelo en tu Quest para jugar';
}
btn.onclick = async () => {
  btn.disabled = true; startAudio();
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
    s.addEventListener('end', () => { bank(); net.close(); stopAudio(); resize(); setup(); });
    s.addEventListener('visibilitychange', () => { if (s.visibilityState === 'hidden') { net.close(); clearOthers(); } else if (s.visibilityState === 'visible' && !net.active && wasXR) net.start(); });
    await renderer.xr.setSession(s);
    if (s.supportedFrameRates?.includes(90)) s.updateTargetFrameRate?.(90)?.catch(() => {});
  } catch (e) { console.error(e); btn.textContent = 'No se pudo abrir VR. Intenta otra vez'; btn.disabled = false; }
};
addEventListener('pagehide', () => { bank(); net.close(); });
navigator.xr?.addEventListener?.('devicechange', setup); setup();
window.game = { slapped, scene,  keyboard, pc, mine: () => ({ myName, myColor, room }), cam: camera, mirrorRT, G, me, player, others, bots, net, maps, voteBtn, renderer, enter, place, lava: () => lavaY };
