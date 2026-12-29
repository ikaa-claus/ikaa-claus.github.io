// Simula rondas enteras con los robots: ¿alcanza el tiempo para llegar a la cima?
import test from 'node:test'; import assert from 'node:assert';
import * as THREE from 'three';
import { buildMaps, lavaAt, ROUND } from '../../../ajolava/src/world.js';
import { Bot } from '../../../ajolava/src/bots.js';
import { Collider } from '../../../ajolava/src/physics.js';
import { isUp } from '../../../ajolava/src/levels.js';
const mat = c => new THREE.MeshBasicMaterial({ color: c }), look = { skin: '#fff', gill: '#fff' };
for (const m of buildMaps()) test('ronda en ' + m.name, () => {
  let reach = 0, first = [], N = 12; const col = new Collider(m.shapes);
  for (let n = 0; n < N; n++) { const bots = [0, 1, 2].map(i => { const b = new Bot(i, look, mat); b.reset(m, i); return b; }); let best = 0;
    for (let t = 0; t < ROUND; t += .05) { bots.forEach(b => b.update(.05, lavaAt(t, m), col, m.routes)); if (!best && bots.some(b => b.alive && isUp(b.pos.y, lavaAt(t, m), m.top))) best = t; }
    if (best) { reach++; first.push(best); } }
  console.log(m.name, `llegan a la cima en ${reach} de ${N} rondas; el primero a los ${(first.reduce((a, b) => a + b, 0) / (first.length || 1)).toFixed(0)} s`); assert(reach >= N * .6);
});
