import test from 'node:test'; import assert from 'node:assert';
globalThis.localStorage ??= { getItem() { return null; }, setItem() {} };
const { cleanName, cleanRoom, lookOf } = await import('../../../ajolava/src/computer.js');
test('nombres limpios', () => { assert.equal(cleanName('peña 12!'), 'PEÑA12'); assert.equal(cleanName('<b>x'), 'BX'); assert.equal(cleanName('PUT0'), 'AJOLOTE'); assert.equal(cleanName({}), 'OBJECTOBJECT'); assert.equal(cleanName(null), 'AJOLOTE'); assert.equal(cleanName('A'.repeat(99)).length, 12); });
test('salas', () => assert.equal(cleanRoom('Mis Amigos-9'), 'misamigos9'));
test('colores 000 a 999', () => { const s = new Set(); for (let i = 0; i < 1000; i++) { const l = lookOf(i); assert.match(l.skin, /^#[0-9a-f]{6}$/); s.add(l.skin); } assert.equal(s.size, 1000); });
