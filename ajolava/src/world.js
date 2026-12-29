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
    this.shapes = []; this.deco = []; this.routes = []; this.R = R; this.wallH = wallH;
    this.shapes.push({ ...shell(v(0, 0, 0), R), color: wall, h: wallH });
    this.disc(0, -1, 0, R + 1, 1, ground, ground);
  }
  box(x, y, z, w, h, d, color, top, yaw = 0, tilt = 0, roll = 0, deco = false) {
    (deco ? this.deco : this.shapes).push({ ...box(v(x, y + h / 2, z), v(w / 2, h / 2, d / 2), turn(yaw, tilt, roll)), color, top: top ?? color }); return v(x, y + h, z);
  }
  disc(x, y, z, r, h, color, top, deco = false) {
    (deco ? this.deco : this.shapes).push({ ...cyl(v(x, y + h / 2, z), r, h / 2), color, top: top ?? color }); return v(x, y + h, z);
  }
  done(extra) {
    const c = new Collider(this.shapes), spawns = [];
    for (let i = 0; i < 500 && spawns.length < 10; i++) { // lugares libres para aparecer
      const a = i * 2.4, r = 2 + (i * 0.37) % (this.R - 3.5), p = v(Math.cos(a) * r, 0.8, Math.sin(a) * r);
      const open = [1.6, 3, 5].every(y => c.d(v(p.x, y, p.z)) > 0.5);
      if (open && c.d(p) > (i < 250 ? 1.1 : 0.7) && spawns.every(s => s.distanceTo(p) > 1.6)) spawns.push(p);
    }
    return { ...this, spawns, ...extra };
  }
}

function treehouse() {
  const b = new Builder(16, '#7fc55b', '#2f7d5b', 13), bark = '#8a5638', wood = '#d79a55';
  b.disc(0, 0, 0, 1.5, 9.7, bark);
  for (let r = 0; r < 2; r++) { // tablones alrededor del tronco
    const pts = [];
    for (let i = 0; i < 13; i++) {
      const a = r * Math.PI + i * 0.42, x = Math.cos(a) * 4.6, z = Math.sin(a) * 4.6, y = 0.7 + i * 0.74;
      pts.push(b.box(x, y - 0.25, z, 1.5, 0.25, 1.4, wood, '#f0bd74', -a));
      b.box(Math.cos(a) * 2.7, y - 0.42, Math.sin(a) * 2.7, 2.6, 0.16, 0.2, bark, bark, -a, 0, 0, true);
    }
    const a = r * Math.PI + 13 * 0.42; pts.push(v(Math.cos(a) * 3.2, 10, Math.sin(a) * 3.2));
    const q = a + 0.75; pts.push(b.box(Math.cos(q) * 2.9, 10, Math.sin(q) * 2.9, 0.95, 0.95, 0.95, '#e5604d', '#ff8a66', -q));
    pts.push(b.box(Math.cos(q + .42) * 2.75, 10, Math.sin(q + .42) * 2.75, 0.95, 1.9, 0.95, '#3f8fc4', '#6bb9e6', -q - .42));
    pts.push(v(Math.cos(q + .42) * 1.4, 12.75, Math.sin(q + .42) * 1.4)); b.routes.push(pts);
  }
  b.disc(0, 9.7, 0, 3.9, 0.3, wood, '#f0bd74');
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b.box(x * 1.5, 10, z * 1.5, 0.22, 2.5, 0.22, bark);
  b.box(0, 10, -1.5, 2.8, 2.5, 0.12, wood); b.box(0, 12.5, 0, 3.9, 0.25, 3.9, '#c8443c', '#ff7a5c');
  for (let i = 0; i < 6; i++) { // árboles vecinos
    const a = i * Math.PI / 3 + 0.5, x = Math.cos(a) * 10.8, z = Math.sin(a) * 10.8, h = 5.5 + (i % 3) * 1.4;
    b.disc(x, 0, z, 0.42, h, bark);
    b.disc(x, h, z, 1.9, 0.8, '#3f9e52', '#62c46a'); b.disc(x, h + .8, z, 1.2, 0.9, '#4bb05c', '#7ad67c');
    b.disc(x + Math.cos(a + 1.6) * 1.6, 0, z + Math.sin(a + 1.6) * 1.6, 0.25, 1, '#fff0d8'); b.disc(x + Math.cos(a + 1.6) * 1.6, 1, z + Math.sin(a + 1.6) * 1.6, 0.85, 0.35, '#e5484d', '#ff6b6b');
    b.box(x - Math.cos(a) * 1.0, h * .55, z - Math.sin(a) * 1.0, 1.3, .2, 1.1, wood, '#f0bd74', -a);
  }
  return b.done({ name: 'Casa del árbol', color: '#62c46a', sky: '#8fd6f0', fog: [22, 70], top: 12.75 });
}

function city() {
  seed = 21; const b = new Builder(16, '#59606e', '#a85d4a', 12), paint = ['#f2b84b', '#e8735a', '#4fb0ae', '#c86a9b', '#6d8fd6'];
  for (let r = 0; r < 2; r++) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const a = r * Math.PI + i * 0.26, x = Math.cos(a) * 9.4, z = Math.sin(a) * 9.4, y = 0.8 + i * 0.85, c = paint[(i / 4 | 0) + r * 2];
      if (i % 4 === 3) {
        pts.push(b.box(x, 0, z, 3.2, y, 3.0, c, '#d9d2c4', -a));
        for (let f = 0.7; f < y - 1; f += 1.5) for (const s of [-0.75, 0.75]) b.box(x - Math.cos(a) * 1.61 - Math.sin(a) * s, f, z - Math.sin(a) * 1.61 + Math.cos(a) * s, 0.06, 0.85, 0.7, '#ffeaa8', '#ffeaa8', -a, 0, 0, true);
      } else { pts.push(b.box(x, y - .2, z, 1.5, 0.2, 1.5, '#c98f4e', '#eab36a', -a)); for (const s of [-.65, .65]) b.disc(x - Math.sin(a) * s, 0, z + Math.cos(a) * s, 0.06, y - .2, '#49505e', '#49505e', true); }
    }
    const a = r * Math.PI + 11 * 0.26;
    pts.push(b.box(Math.cos(a) * 6.6, 10.6, Math.sin(a) * 6.6, 1.7, 0.2, 1.2, '#c98f4e', '#eab36a', -a), v(Math.cos(a) * 2.6, 11.5, Math.sin(a) * 2.6)); b.routes.push(pts);
  }
  b.disc(0, 0, 0, 4.6, 11.5, '#3e6f94', '#d9d2c4');
  for (let f = 1; f < 10.5; f += 1.7) for (let i = 0; i < 14; i++) { const a = i * 0.449; b.box(Math.cos(a) * 4.6, f, Math.sin(a) * 4.6, 0.08, 1, 1, (i * 7 + f * 10 | 0) % 3 ? '#ffeaa8' : '#27475f', undefined, -a, 0, 0, true); }
  for (let i = 0; i < 5; i++) { const a = i * 1.256 + .4, x = Math.cos(a) * 12.9, z = Math.sin(a) * 12.9; b.box(x, .25, z, 1.8, .75, 3.2, paint[i], undefined, -a); b.box(x, 1, z, 1.5, .6, 1.6, '#cfe8f2', paint[i], -a); }
  return b.done({ name: 'Azoteas', color: '#ffb54d', sky: '#ffb38a', fog: [22, 70], top: 11.5 });
}

function castle() {
  const b = new Builder(15, '#8bbf6a', '#77718f', 13), st = '#a9a3bd', lt = '#d8d2e6', pts = [], pts2 = [];
  for (let i = 0; i < 20; i++) {
    const a = i * 0.3, x = Math.cos(a) * 8.6, z = Math.sin(a) * 8.6, y = 0.7 + i * 0.56;
    if (i % 5 === 4) {
      pts.push(b.disc(x, 0, z, 1.7, y, st, lt));
      for (let k = 0; k < 6; k++) { const q = k * 1.047 + a; if (Math.abs(Math.cos(q - a)) > .8) b.box(x + Math.cos(q) * 1.5, y, z + Math.sin(q) * 1.5, .3, .45, .5, st, lt, -q); }
      b.box(x + Math.cos(a) * 1.8, y - 1.8, z + Math.sin(a) * 1.8, .06, 1.5, .8, '#d6456b', undefined, -a, 0, 0, true);
    } else pts.push(b.box(x, 0, z, 1.5, y, 2.1, st, lt, -a));
  }
  const e = 19 * 0.3; pts.push(b.box(Math.cos(e) * 5.6, 11.7, Math.sin(e) * 5.6, 1.7, .2, 1.4, '#a8713f', '#d79a55', -e), v(Math.cos(e) * 2.4, 12.4, Math.sin(e) * 2.4));
  for (let i = 0; i < 15; i++) { const a = 2.2 + i * 0.5; pts2.push(b.box(Math.cos(a) * 4.5, .6 + i * .78, Math.sin(a) * 4.5, 1.1, .2, 1.2, '#a8713f', '#d79a55', -a)); }
  pts2.push(v(Math.cos(9.7) * 2.6, 12.4, Math.sin(9.7) * 2.6)); b.routes = [pts, pts2];
  b.disc(0, 0, 0, 3.6, 12.4, '#8f88a8', lt);
  b.disc(0, 12.4, 0, .1, 3, '#6b4a35', undefined); b.box(.75, 14.3, 0, 1.4, 1, .05, '#ffc23d', undefined, 0, 0, 0, true);
  return b.done({ name: 'Castillo', color: '#b9a6f2', sky: '#7fb4ea', fog: [22, 70], top: 12.4 });
}

function bedroom() {
  const b = new Builder(13.5, '#c98d5a', '#5e9ec9', 14), C = ['#ff6b57', '#ffc23d', '#4cc4a4', '#7a8cf0', '#f58ac0'];
  const pile = (x, z, top, w = 1.7) => { let y = 0, k = 0; while (y < top - 0.01) { const h = Math.min(.45 + (k % 3) * .12, top - y); if (top - y - h < .2) { b.box(x, y, z, w, top - y, w, C[(k + x * 3 & 7) % 5]); y = top; } else { b.box(x, y, z, w, h, w, C[(k + (x * 3 & 7)) % 5]); y += h; } k++; } return v(x, top, z); };
  const shelf = (x, z, y) => { for (const s of [-.6, .6]) b.box(x + s, y, z, .04, 14 - y, .04, '#fff4e4', undefined, 0, 0, 0, true); return b.box(x, y - .22, z, 1.7, .22, 1.7, '#fff4e4', '#ffe08a'); };
  const r1 = [pile(8, 6, .8), pile(6, 7.5, 1.6)];
  b.box(1.5, 0, 8, 6.4, 1.5, 5, '#8a5638'); r1.push(b.box(1.5, 1.5, 8, 6.4, .9, 5, '#fff4e4', '#6f8df0')); r1.push(b.box(-.9, 2.4, 8, 1.3, .6, 3, '#fff4e4'));
  r1.push(b.disc(-3.6, 0, 7.8, 1.1, 3.8, '#a8713f', '#d79a55'), pile(-5.7, 6.5, 4.7), pile(-7.4, 4.6, 5.6));
  for (const [x, z] of [[-9.2, 3], [-6.8, 3], [-9.2, -1], [-6.8, -1]]) b.box(x, 0, z, .35, 6.1, .35, '#a8713f');
  r1.push(b.box(-8, 6.1, 1, 3.2, .3, 5.2, '#a8713f', '#d79a55'), b.disc(-8, 6.4, -.5, .75, .9, '#ff6b57', '#5b2f22'), pile(-7.6, -2.9, 8.2), shelf(-5.7, -4.8, 9.1), shelf(-3.5, -6.3, 10));
  const top = b.box(0, 0, -7, 4.8, 10.9, 3.6, '#4cc4a4', '#8fe8cf'); r1.push(top);
  b.box(0, .4, -5.18, .08, 9.8, .05, '#287c68', undefined, 0, 0, 0, true); for (const s of [-.35, .35]) b.box(s, 5, -5.15, .15, .8, .12, '#ffc23d', undefined, 0, 0, 0, true);
  const r2 = [pile(6, -1, .9), pile(7.6, -3, 1.8), pile(7.6, -5.2, 2.7), pile(5.4, -6.6, 3.6), pile(7.4, -8, 4.5), shelf(9.7, -6.6, 5.4), shelf(10.4, -4.2, 6.3), shelf(9.6, -1.8, 7.2), shelf(7.4, -.4, 8.1), shelf(5.1, -1.3, 9), shelf(3.3, -3.2, 9.9), top];
  b.routes = [r1, r2];
  b.disc(2, 0, 2, 2.6, .06, '#f58ac0', '#ffd0e4', true); b.disc(-2.5, 0, -1, .7, 1.1, '#ffc23d', '#ff6b57'); b.disc(3, 0, 3, .8, .9, '#7a8cf0', '#fff4e4');
  return b.done({ name: 'Cuarto gigante', color: '#6fb6ea', sky: '#ffe2b8', fog: [26, 80], beamZ: -7, top: 10.9 });
}

function volcano() {
  seed = 7; const top = 25, b = new Builder(12, '#8c4a6e', '#7a3a68', 38), side = ['#8c4a6e', '#a35a6a', '#75406f'], up = ['#35c4ae', '#46d1a5', '#2fb3b8'];
  b.disc(0, 0, 0, 3, top - .8, '#8c4a6e'); b.disc(0, top - .8, 0, 4.6, .8, '#a35a6a', up[0]);
  for (let r = 0; r < 2; r++) {
    const pts = [];
    for (let i = 0; i < 33; i++) {
      const a = r * Math.PI + i * 0.43, R = 6.6 + (rnd() - 0.5) * 0.5, y = 0.7 + i * 0.735, x = Math.cos(a) * R, z = Math.sin(a) * R, rest = i % 8 === 7, w = rest ? 2.5 : 1.6 + rnd() * .4;
      pts.push(i % 5 === 3 ? b.disc(x, y - 1.2, z, w / 2, 1.2, side[i % 3], up[i % 3]) : b.box(x, y - .4, z, w, .4, w, side[i % 3], up[i % 3], -a, rest ? 0 : (rnd() - .5) * .2));
    }
    pts.push(v(Math.cos(r * Math.PI + 14.19) * 3.6, top, Math.sin(r * Math.PI + 14.19) * 3.6)); b.routes.push(pts);
  }
  for (let k = 0; k < 3; k++) { // chimeneas: sube empujando ambas paredes
    const p = b.routes[k % 2][4 + k * 8], a = Math.atan2(p.z, p.x);
    for (const s of [-.62, .62]) b.box(Math.cos(a) * 3.8 - Math.sin(a) * s, p.y, Math.sin(a) * 3.8 + Math.cos(a) * s, 1.9, 5.2, .24, '#a35a6a', undefined, -a);
  }
  return b.done({ name: 'Volcán', color: '#ff6a4d', sky: '#5a2350', fog: [14, 62], top });
}

export const buildMaps = () => [treehouse(), city(), castle(), bedroom(), volcano()].map(m => ({ ...m, peak: m.top - 0.9 }));

// Altura de la lava: sube por oleadas y a veces baja para dar un respiro.
const WAVES = [0.13, 0.32, 0.24, 0.5, 0.42, 0.72, 0.62, 1], LOW = -0.7;
export function lavaAt(t, map) {
  if (t < PREP) return LOW;
  const seg = (ROUND - PREP) / WAVES.length, u = (t - PREP) / seg, i = Math.min(WAVES.length - 1, Math.floor(u));
  const from = i ? WAVES[i - 1] * map.peak : LOW, to = WAVES[i] * map.peak, k = Math.min(1, (u - i) / 0.65);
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
