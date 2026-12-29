import test from 'node:test'; import assert from 'node:assert';
import { Vector3 as V } from 'three';
import { Player, Collider, TUNE } from '../../../ajolava/src/physics.js';
import { buildMaps, buildLobby, lavaAt, ROUND } from '../../../ajolava/src/world.js';
const maps = buildMaps(), crater = maps[4], HEAD = new V(0, 1.6, 0);
const make = (hz = 72) => { const p = new Player(new Collider(crater.shapes)); p.teleport(new V(9.5, 1.2, 0), HEAD, 0);
  const run = (sec, f) => { let peak = -1e9; for (let i = 0; i < sec * hz; i++) { p.update(1 / hz, HEAD, f(i / hz)); peak = Math.max(peak, p.head.y); } return peak; }; return { p, run }; };
const both = (y, z = 0) => [new V(-.3, 1.6 + y, z - .2), new V(.3, 1.6 + y, z - .2)];

test('reposa en el piso sin hundirse ni moverse', () => { const { p, run } = make(); run(2, () => both(0));
  assert(Math.abs(p.head.y - (TUNE.bodyRadius + .42)) < .02, 'y=' + p.head.y); const a = p.head.clone(); run(1, () => both(0)); assert(p.head.distanceTo(a) < .01); });
test('empujar el piso hace saltar, parecido a 72, 90 y 120 Hz', () => { const peaks = [72, 90, 120].map(hz => { const { p, run } = make(hz); run(1, () => both(-.2));
    const y0 = p.head.y; const pk = run(1, t => both(-.2 - Math.min(t * 5, .9))); return pk - y0; });
  console.log('altura de salto', peaks.map(x => x.toFixed(2))); assert(Math.min(...peaks) > .7 && Math.max(...peaks) < 3); assert(Math.max(...peaks) - Math.min(...peaks) < .4); });
test('jalar las manos hacia atrás avanza', () => { const { p, run } = make(); run(1, () => both(-.3)); const z = p.head.z;
  run(3, t => { const u = (t % .6) / .6; return u < .5 ? both(-.62, -.3 + u * 1.2) : both(-.2, .3 - (u - .5) * 1.2); }); console.log('avance', (z - p.head.z).toFixed(2)); assert(z - p.head.z > 1); });
test('no atraviesa paredes ni piso a máxima velocidad', () => { for (let k = 0; k < 60; k++) { const { p, run } = make(); const a = k * .7;
    p.vel.set(Math.cos(a) * 7, k % 3 - 1, Math.sin(a) * 7); run(1.5, () => both(0)); assert(Math.hypot(p.head.x, p.head.z) < 11.95 && p.head.y > .5, k + ' ' + p.head.toArray()); } });
for (const m of maps) test('mapa ' + m.name, () => {
  const c = new Collider(m.shapes); let bad = [];
  assert(m.spawns.length >= 8, 'lugares para aparecer: ' + m.spawns.length);
  m.routes.forEach((r, k) => r.forEach((p, i) => {
    const s = c.d(p), head = c.d(p.clone().setY(p.y + .8));
    if (Math.abs(s) > .12) bad.push(`${k}:${i} no está en una superficie (${s.toFixed(2)})`);
    if (head < .25) bad.push(`${k}:${i} sin espacio para la cabeza (${head.toFixed(2)})`);
    if (!i) { if (p.y > 1.2) bad.push('inicio muy alto'); return; }
    const a = r[i - 1]; if (m.pads.some(q => q.p === a)) return; // los trampolines se prueban aparte
    if (p.y - a.y > 1.3) bad.push(`${k}:${i} sube ${(p.y - a.y).toFixed(2)}`);
    let gap = 0, max = 0; const n = 40, L = Math.hypot(p.x - a.x, p.z - a.z);
    for (let j = 0; j <= n; j++) { const q = a.clone().lerp(p, j / n); let ok = false; for (let y = Math.max(a.y, p.y) + .1; y > a.y - .5; y -= .05) if (c.d(q.setY(y)) < .06) { ok = true; break; } gap = ok ? 0 : gap + L / n; max = Math.max(max, gap); }
    if (max > 2) bad.push(`${k}:${i} hueco de ${max.toFixed(2)}`);
  }));
  assert(!bad.length, '\n' + bad.join('\n'));
});
test('la lava deja viva solo la cima', () => { for (const m of maps) { assert(lavaAt(14.9, m) < 0); assert(lavaAt(ROUND, m) < m.top); if (m.name !== 'Volcán') assert(lavaAt(ROUND, m) > m.top - 1.2); } });
test('el lobby está libre al aparecer', () => { const l = buildLobby(), c = new Collider(l.shapes); for (let i = 0; i < 10; i++) assert(c.d(l.spawn(i)) > .3, i); });
test('los mapas son 5 veces más altos', () => assert.deepEqual(maps.map(m => m.top), [12.75, 11.5, 12.4, 10.9, 25].map(x => x * 5)));
for (const m of maps) test('trampolines ' + m.name, () => { const bad = []; assert(m.pads.length > 2);
  m.pads.forEach((pad, i) => { for (const [ox, oz] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]]) { const p = new Player(new Collider(m.shapes)); p.teleport(new V(pad.p.x + ox, pad.p.y + .65, pad.p.z + oz), HEAD, 0);
    p.vel.set((pad.to.x - p.pos.x) / pad.T, pad.v.y, (pad.to.z - p.pos.z) / pad.T); for (let k = 0; k < 200; k++) p.update(1 / 72, HEAD, [null, null]);
    const y = p.pos.y + 1.6 - .62 - pad.to.y, h = Math.hypot(p.pos.x - pad.to.x, p.pos.z - pad.to.z); if (Math.abs(y) > .3 || h > 1.2) bad.push(`${i} (${ox},${oz}) cayó a ${y.toFixed(1)} de alto y ${h.toFixed(1)} de lado`); } });
  assert(!bad.length, '\n' + bad.join('\n')); });
