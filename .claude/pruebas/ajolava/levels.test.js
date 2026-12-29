import test from 'node:test'; import assert from 'node:assert';
import { cost, levelOf, rate } from '../../../ajolava/src/levels.js';
import { buildMaps } from '../../../ajolava/src/world.js';
test('cada nivel cuesta más', () => { for (let i = 1; i < 50; i++) assert(cost(i + 1) > cost(i)); assert.deepEqual(levelOf(0), { level: 1, have: 0, need: 150 }); assert.equal(levelOf(149).level, 1); assert.equal(levelOf(150).level, 2); assert.equal(levelOf(375).level, 3); assert.equal(levelOf(NaN).level, 1); });
test('más arriba y más tiempo da más puntos', () => assert(rate(true, true) > rate(true, false) && rate(false, true) === 0));
test('la pared siempre es más alta que la lava', () => { for (const m of buildMaps()) assert(m.wallH > m.peak + .3, m.name); });
