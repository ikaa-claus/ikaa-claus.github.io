// Mapas y lobby. Medidas en metros; `y` siempre es la parte de abajo de la pieza.
import { Vector3, Quaternion, Euler } from 'three';
import { box, cyl, shell, Collider } from './physics.js';

export const LOBBY = new Vector3(80, 0, 0), ROOM = { x: 7, z: 6, h: 6 };
export const PREP = 15, ROUND = 180, VOTE = 30;
const v = (x, y, z) => new Vector3(x, y, z);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const turn = (yaw, tilt = 0, roll = 0) => new Quaternion().setFromEuler(new Euler(tilt, yaw, roll, 'YXZ'));

class Builder {
  constructor(R, ground, wall, wallH) {
    this.shapes = []; this.deco = []; this.routes = []; this.pads = []; this.R = R; this.wallH = wallH;
    this.shapes.push({ ...shell(v(0, 0, 0), R), color: wall, h: wallH });
    this.disc(0, -1, 0, R + 1, 1, ground, ground);
  }
  box(x, y, z, w, h, d, color, top, yaw = 0, tilt = 0, roll = 0, deco = false) {
    (deco ? this.deco : this.shapes).push({ ...box(v(x, y + h / 2, z), v(w / 2, h / 2, d / 2), turn(yaw, tilt, roll)), color, top: top ?? color }); return v(x, y + h, z);
  }
  disc(x, y, z, r, h, color, top, deco = false) {
    (deco ? this.deco : this.shapes).push({ ...cyl(v(x, y + h / 2, z), r, h / 2), color, top: top ?? color }); return v(x, y + h, z);
  }
  // Camino en espiral: cada vez más angosto y separado, con trampolines cada `every` pasos
  spiral({ a, y, end, R, rise = [.75, .92], gap = [2.05, 2.65], w = [1.55, 1.05], every = 8, jump = 6, make }) {
    const pts = [], y0 = y, mix = ([p, q], k) => p + (q - p) * k; let soft = false;
    for (let i = 0; i < 400; i++) {
      const k = (y - y0) / (end - y0), pad = i % every === every - 1 && y + jump < end - 1.5, wide = pad ? 1.7 : soft ? 2 : mix(w, k), x = Math.cos(a) * R, z = Math.sin(a) * R;
      make(x, y, z, wide, a, i); const p = v(x, y, z); pts.push(p); if (soft) this.pads.at(-1).to = p; soft = pad;
      if (y >= end - .01) break;
      if (pad) { this.pads.push({ p }); this.disc(x, y, z, .62, .05, '#1c6f8c', '#3df0ff', true); this.disc(x, y + .05, z, .34, .03, '#ffffff', '#ffffff', true); }
      a += (pad ? 2.95 : mix(gap, k)) / R; y = pad ? y + jump : Math.min(end, y + mix(rise, k));
    }
    this.routes.push(pts); return { pts, a };
  }
  done(extra) {
    for (const p of this.pads) { p.v = launch(p.p, p.to); p.T = Math.hypot(p.to.x - p.p.x, p.to.z - p.p.z) / Math.hypot(p.v.x, p.v.z); }
    const c = new Collider(this.shapes), spawns = [];
    for (let i = 0; i < 500 && spawns.length < 10; i++) { // lugares libres para aparecer
      const a = i * 2.4, r = 2 + (i * 0.37) % (this.R - 3.5), p = v(Math.cos(a) * r, 0.8, Math.sin(a) * r);
      const open = [1.6, 3, 5].every(y => c.d(v(p.x, y, p.z)) > 0.5);
      if (open && c.d(p) > (i < 250 ? 1.1 : 0.7) && spawns.every(s => s.distanceTo(p) > 1.6)) spawns.push(p);
    }
    return { ...this, spawns, ...extra };
  }
}

// Impulso exacto para caer sobre la siguiente plataforma
export function launch(from, to) {
  const g = 9.8, over = 1.5, up = Math.sqrt(2 * g * (to.y - from.y + over)), T = (up + Math.sqrt(2 * g * over)) / g;
  return v((to.x - from.x) / T, up, (to.z - from.z) / T);
}

function treehouse() {
  const top = 63.75, base = top - 2.75, b = new Builder(16, '#7fc55b', '#2f7d5b', top + 1.5), bark = '#8a5638', wood = '#d79a55';
  b.disc(0, 0, 0, 1.5, base - .3, bark);
  for (let r = 0; r < 2; r++) { // tablones alrededor del tronco
    const { pts, a } = b.spiral({ a: r * Math.PI, y: .7, end: base - .4, R: 4.75, make: (x, y, z, w, a) => {
      b.box(x, y - .25, z, w, .25, w, wood, '#f0bd74', -a); b.box(Math.cos(a) * 2.7, y - .42, Math.sin(a) * 2.7, 2.6, .16, .2, bark, bark, -a, 0, 0, true);
    } });
    pts.push(v(Math.cos(a) * 3.2, base, Math.sin(a) * 3.2));
    const q = a + .75; pts.push(b.box(Math.cos(q) * 2.9, base, Math.sin(q) * 2.9, .95, .95, .95, '#e5604d', '#ff8a66', -q));
    pts.push(b.box(Math.cos(q + .42) * 2.75, base, Math.sin(q + .42) * 2.75, .95, 1.9, .95, '#3f8fc4', '#6bb9e6', -q - .42), v(Math.cos(q + .42) * 1.4, top, Math.sin(q + .42) * 1.4));
  }
  b.disc(0, base - .3, 0, 3.9, .3, wood, '#f0bd74');
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b.box(x * 1.5, base, z * 1.5, .22, 2.5, .22, bark);
  b.box(0, base, -1.5, 2.8, 2.5, .12, wood); b.box(0, base + 2.5, 0, 3.9, .25, 3.9, '#c8443c', '#ff7a5c');
  for (let i = 0; i < 6; i++) { // árboles vecinos
    const a = i * Math.PI / 3 + .5, x = Math.cos(a) * 11.6, z = Math.sin(a) * 11.6, h = 18 + (i * 5 % 6) * 7;
    b.disc(x, 0, z, .5, h, bark); b.disc(x, h, z, 2.1, 1, '#3f9e52', '#62c46a'); b.disc(x, h + 1, z, 1.3, 1, '#4bb05c', '#7ad67c');
    for (let y = 5 + i % 3 * 2; y < h - 4; y += 8) b.disc(x, y, z, 1.7, .7, '#3f9e52', '#62c46a');
    b.disc(x + Math.cos(a + 1.6) * 1.8, 0, z + Math.sin(a + 1.6) * 1.8, .25, 1, '#fff0d8'); b.disc(x + Math.cos(a + 1.6) * 1.8, 1, z + Math.sin(a + 1.6) * 1.8, .85, .35, '#e5484d', '#ff6b6b');
  }
  return b.done({ name: 'Casa del árbol', color: '#62c46a', sky: '#8fd6f0', fog: [22, 80], top });
}

function city() {
  const top = 57.5, b = new Builder(16, '#59606e', '#a85d4a', top + 1.5), paint = ['#f2b84b', '#e8735a', '#4fb0ae', '#c86a9b', '#6d8fd6'];
  for (let r = 0; r < 2; r++) {
    const { pts, a } = b.spiral({ a: r * Math.PI, y: .8, end: top - .8, R: 6.9, make: (x, y, z, w, a, i) => {
      if (i % 5 === 2) { // cuartitos de colores pegados al rascacielos
        b.box(x, y - 1.5, z, w + .3, 1.5, w + .3, paint[(i + r) % 5], '#d9d2c4', -a); b.box(Math.cos(a) * (6.9 + (w + .3) / 2 + .02), y - 1.1, Math.sin(a) * (6.9 + (w + .3) / 2 + .02), .05, .7, .7, '#ffeaa8', undefined, -a, 0, 0, true);
      } else b.box(x, y - .2, z, w, .2, w, '#c98f4e', '#eab36a', -a);
      b.box(Math.cos(a) * 5.4, y - .34, Math.sin(a) * 5.4, 1.8, .12, .12, '#49505e', undefined, -a, 0, 0, true);
    } });
    pts.push(v(Math.cos(a) * 3.6, top, Math.sin(a) * 3.6));
  }
  b.disc(0, 0, 0, 4.6, top, '#3e6f94', '#d9d2c4');
  for (let f = 1; f < top - 1.5; f += 2.4) for (let i = 0; i < 14; i++) { const a = i * .449; b.box(Math.cos(a) * 4.6, f, Math.sin(a) * 4.6, .08, 1.3, 1, (i * 7 + f * 10 | 0) % 3 ? '#ffeaa8' : '#27475f', undefined, -a, 0, 0, true); }
  for (let i = 0; i < 5; i++) { // vecinos y coches
    const a = i * 1.256 + .4, x = Math.cos(a) * 12.9, z = Math.sin(a) * 12.9, h = 14 + (i * 3 % 5) * 9, q = a + .63;
    b.box(x, .25, z, 1.8, .75, 3.2, paint[i], undefined, -a); b.box(x, 1, z, 1.5, .6, 1.6, '#cfe8f2', paint[i], -a);
    b.box(Math.cos(q) * 13.2, 0, Math.sin(q) * 13.2, 2.6, h, 3, paint[(i + 2) % 5], '#d9d2c4', -q);
    for (let f = 1; f < h - 1.5; f += 2.4) for (const s of [-.75, .75]) b.box(Math.cos(q) * 11.88 - Math.sin(q) * s, f, Math.sin(q) * 11.88 + Math.cos(q) * s, .06, 1.1, .8, (f * 5 + s * 4 | 0) % 3 ? '#ffeaa8' : '#4a3f63', undefined, -q, 0, 0, true);
  }
  return b.done({ name: 'Azoteas', color: '#ffb54d', sky: '#ffb38a', fog: [22, 80], top });
}

function castle() {
  const top = 62, b = new Builder(15, '#8bbf6a', '#77718f', top + 1.5), st = '#a9a3bd', lt = '#d8d2e6';
  for (let r = 0; r < 2; r++) {
    const { pts, a } = b.spiral({ a: r * Math.PI, y: .7, end: top - .8, R: 5.7, make: (x, y, z, w, a, i) => {
      if (r) { b.box(x, y - .2, z, w, .2, w, '#a8713f', '#d79a55', -a); b.box(Math.cos(a) * 4.3, y - .34, Math.sin(a) * 4.3, 1.7, .14, .2, '#6b4a35', undefined, -a, 0, 0, true); }
      else if (i % 4 === 1) b.disc(x, y - 1, z, w / 2 + .08, 1, st, lt); else b.box(x, y - .7, z, w, .7, w, st, lt, -a);
    } });
    pts.push(v(Math.cos(a) * 2.7, top, Math.sin(a) * 2.7));
  }
  b.disc(0, 0, 0, 3.6, top, '#8f88a8', lt);
  for (let y = 5; y < top - 3; y += 6) for (let i = 0; i < 5; i++) { const a = i * 1.257 + y; b.box(Math.cos(a) * 3.6, y, Math.sin(a) * 3.6, .08, 1.4, .5, i % 2 ? '#ffd98f' : '#3d3752', undefined, -a, 0, 0, true); }
  for (let i = 0; i < 4; i++) { // torres vecinas
    const a = i * Math.PI / 2 + .6, x = Math.cos(a) * 11.4, z = Math.sin(a) * 11.4, h = 16 + i * 11;
    b.disc(x, 0, z, 1.6, h, st, lt); b.disc(x, h, z, 2, .8, '#8f88a8', lt); for (let k = 0; k < 6; k++) b.box(x + Math.cos(k * 1.047) * 1.75, h + .8, z + Math.sin(k * 1.047) * 1.75, .4, .5, .5, st, lt, -k * 1.047);
    for (let y = 6; y < h - 2; y += 9) b.box(x - Math.cos(a) * 1.62, y, z - Math.sin(a) * 1.62, .06, 2.4, 1, i % 2 ? '#d6456b' : '#4f7fd6', undefined, -a, 0, 0, true);
  }
  b.disc(0, top, 0, .1, 3, '#6b4a35', undefined); b.box(.75, top + 1.9, 0, 1.4, 1, .05, '#ffc23d', undefined, 0, 0, 0, true);
  return b.done({ name: 'Castillo', color: '#b9a6f2', sky: '#7fb4ea', fog: [22, 80], top });
}

function bedroom() {
  const top = 54.5, b = new Builder(13.5, '#c98d5a', '#5e9ec9', top + 1.5), C = ['#ff6b57', '#ffc23d', '#4cc4a4', '#7a8cf0', '#f58ac0'];
  const pile = (x, z, top, w = 1.7) => { let y = 0, k = 0; while (y < top - 0.01) { const h = Math.min(.45 + (k % 3) * .12, top - y); if (top - y - h < .2) { b.box(x, y, z, w, top - y, w, C[(k + x * 3 & 7) % 5]); y = top; } else { b.box(x, y, z, w, h, w, C[(k + (x * 3 & 7)) % 5]); y += h; } k++; } return v(x, top, z); };
  const shelf = (x, z, y) => { for (const s of [-.6, .6]) b.box(x + s, y, z, .04, 5, .04, '#fff4e4', undefined, 0, 0, 0, true); return b.box(x, y - .22, z, 1.7, .22, 1.7, '#fff4e4', '#ffe08a'); };
  const r1 = [pile(8, 6, .8), pile(6, 7.5, 1.6)];
  b.box(1.5, 0, 8, 6.4, 1.5, 5, '#8a5638'); r1.push(b.box(1.5, 1.5, 8, 6.4, .9, 5, '#fff4e4', '#6f8df0')); r1.push(b.box(-.9, 2.4, 8, 1.3, .6, 3, '#fff4e4'));
  r1.push(b.disc(-3.6, 0, 7.8, 1.1, 3.8, '#a8713f', '#d79a55'), pile(-5.7, 6.5, 4.7), pile(-7.4, 4.6, 5.6));
  for (const [x, z] of [[-9.2, 3], [-6.8, 3], [-9.2, -1], [-6.8, -1]]) b.box(x, 0, z, .35, 6.1, .35, '#a8713f');
  r1.push(b.box(-8, 6.1, 1, 3.2, .3, 5.2, '#a8713f', '#d79a55'), b.disc(-8, 6.4, -.5, .75, .9, '#ff6b57', '#5b2f22'), pile(-7.6, -2.9, 8.2), shelf(-5.7, -4.8, 9.1), shelf(-3.5, -6.3, 10));
  const closet = b.box(0, 0, -7, 4.8, 10.9, 3.6, '#4cc4a4', '#8fe8cf'); r1.push(closet);
  b.box(0, .4, -5.18, .08, 9.8, .05, '#287c68', undefined, 0, 0, 0, true); for (const s of [-.35, .35]) b.box(s, 5, -5.15, .15, .8, .12, '#ffc23d', undefined, 0, 0, 0, true);
  const r2 = [pile(6, -1, .9), pile(7.6, -3, 1.8), pile(7.6, -5.2, 2.7), pile(5.4, -6.6, 3.6), pile(7.4, -8, 4.5), shelf(9.7, -6.6, 5.4), shelf(10.4, -4.2, 6.3), shelf(9.6, -1.8, 7.2), shelf(7.4, -.4, 8.1), shelf(5.1, -1.3, 9), shelf(3.3, -3.2, 9.9), closet];
  // Del ropero para arriba: repisas y juguetes colgados hasta la lámpara gigante
  const { pts, a } = b.spiral({ a: -Math.PI / 2 + .45, y: 11.7, end: top - 1.6, R: 7.4, make: (x, y, z, w, a, i) => {
    if (i % 4 === 2) b.box(x, y - w * .8, z, w, w * .8, w, C[i % 5], undefined, -a); else if (i % 4 === 0) b.disc(x, y - .3, z, w / 2 + .1, .3, C[(i + 2) % 5], '#ffe08a'); else b.box(x, y - .22, z, w, .22, w, '#fff4e4', C[i % 5], -a);
    for (const s of [-.4, .4]) b.box(x - Math.sin(a) * s * w, y, z + Math.cos(a) * s * w, .04, 4, .04, '#fff4e4', undefined, 0, 0, 0, true);
  } });
  pts.push(b.box(Math.cos(a + .1) * 5.2, top - 1, Math.sin(a + .1) * 5.2, 1.3, .2, 1.3, '#fff4e4', '#ffe08a', -a), v(Math.cos(a + .1) * 2.4, top, Math.sin(a + .1) * 2.4));
  b.disc(0, top - .5, 0, 3.2, .5, '#ffc23d', '#fff0b8'); b.disc(0, top - 1.7, 0, 1.6, 1.2, '#ffe08a');
  b.routes = [[...r1, ...pts], [...r2, ...pts]];
  b.disc(2, 0, 2, 2.6, .06, '#f58ac0', '#ffd0e4', true); b.disc(-2.5, 0, -1, .7, 1.1, '#ffc23d', '#ff6b57'); b.disc(3, 0, 3, .8, .9, '#7a8cf0', '#fff4e4');
  return b.done({ name: 'Cuarto gigante', color: '#6fb6ea', sky: '#ffe2b8', wallTop: '#8fd0f5', fog: [26, 80], top });
}

function volcano() {
  seed = 7; const top = 125, b = new Builder(12, '#8c4a6e', '#7a3a68', top + 1.5), side = ['#8c4a6e', '#a35a6a', '#75406f'], up = ['#35c4ae', '#46d1a5', '#2fb3b8'];
  b.disc(0, 0, 0, 3, top - .8, '#8c4a6e'); b.disc(0, top - .8, 0, 4.6, .8, '#a35a6a', up[0]);
  for (let r = 0; r < 2; r++) {
    const { pts, a } = b.spiral({ a: r * Math.PI, y: .7, end: top - .8, R: 6.9, every: 7, jump: 9.5, w: [1.8, 1.15], make: (x, y, z, w, a, i) => {
      if (i % 5 === 3) b.disc(x, y - 1.2, z, w / 2 + .05, 1.2, side[i % 3], up[i % 3]); else b.box(x, y - .4, z, w, .4, w, side[i % 3], up[i % 3], -a, i % 7 > 4 || !(i % 7) ? 0 : (rnd() - .5) * .16);
    } });
    pts.push(v(Math.cos(a) * 3.6, top, Math.sin(a) * 3.6));
  }
  return b.done({ name: 'Volcán', color: '#ff6a4d', sky: '#5a2350', fog: [14, 62], top });
}

export const buildMaps = () => [treehouse(), city(), castle(), bedroom(), volcano()].map(m => ({ ...m, peak: Math.min(m.top - .9, 80) }));

// Altura de la lava: sube por oleadas y a veces baja para dar un respiro.
const WAVES = [0.09, 0.22, 0.19, 0.37, 0.34, 0.55, 0.77, 1], LOW = -0.7;
export function lavaAt(t, map) {
  if (t < PREP) return LOW;
  const seg = (ROUND - PREP) / WAVES.length, u = (t - PREP) / seg, i = Math.min(WAVES.length - 1, Math.floor(u));
  const from = i ? WAVES[i - 1] * map.peak : LOW, to = WAVES[i] * map.peak, k = Math.min(1, (u - i) / 0.85);
  return from + (to - from) * k * k * (3 - 2 * k);
}
export const waveAt = t => t < PREP ? -1 : Math.min(WAVES.length - 1, Math.floor((t - PREP) / ((ROUND - PREP) / WAVES.length)));
export const waveRises = i => i === 0 || WAVES[i] > WAVES[i - 1];

export function buildLobby() {
  const b = new Builder(40, '#ffd98f', '#fff', 0), o = LOBBY, { x: X, z: Z, h: H } = ROOM; b.shapes = [];
  const add = (x, y, z, w, h, d, c, t) => b.box(o.x + x, y, z, w, h, d, c, t);
  add(0, -1, 0, X * 2 + 2, 1, Z * 2 + 2, '#e9b872', '#ffd98f');
  add(-X - .5, 0, 0, 1, H, Z * 2 + 2, '#2f8f94'); add(X + .5, 0, 0, 1, H, Z * 2 + 2, '#2f8f94');
  add(0, 0, -Z - .5, X * 2, H, 1, '#37a3a5'); add(0, 0, Z + .5, X * 2, H, 1, '#37a3a5');
  add(0, 0, -4.6, 7, .7, .7, '#a35a6a', '#c97a82'); // mesa de votos
  add(5, 0, 2.5, 2, .7, 2, '#ff8a66', '#ffc23d'); add(5.6, 0, .4, 1.6, 1.5, 1.6, '#7a8cf0', '#a8b4ff'); b.disc(o.x + 5.4, 0, -1.8, .9, 2.3, '#4cc4a4', '#8fe8cf');
  b.disc(o.x + 3.1, 0, 4.4, .3, 3.2, '#8a5638'); b.disc(o.x + 3.1, 3.2, 4.4, 1.2, .5, '#3f9e52', '#62c46a');
  const buttons = [0, 1, 2, 3, 4].map(i => v(o.x + (i - 2) * 1.3, .78, -4.6));
  // Computadora
  add(-5.2, 0, -4.95, 1.8, .42, 1, '#a35a6a', '#c97a82'); add(-5.2, .42, -5.4, .4, .45, .3, '#5b3f78'); add(-5.2, .8, -5.35, 1.75, 1.15, .24, '#ff8fb8', '#ffb3cf');
  for (const s of [-1, 1]) [-.5, 0, .5].forEach(k => b.box(o.x - 5.2 + s * 1.02, 1.36 + k * .62, -5.35, .42, .11, .11, '#ff4f8b', undefined, 0, 0, s * k * 1.1, true));
  add(4.6, 0, -4.6, .6, .7, .6, '#a35a6a');
  return { ...b, buttons, musicBtn: v(o.x + 4.6, .78, -4.6), spawn: i => v(o.x - 3.8 + (i % 4) * 1.1, .8, .6 + (i / 4 | 0) * 1.3) };
}
