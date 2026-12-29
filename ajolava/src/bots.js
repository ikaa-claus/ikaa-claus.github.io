// Ajolotes rivales: saltan de plataforma en plataforma y salen volando si los golpeas.
import * as THREE from 'three';

const GEO = { ball: new THREE.SphereGeometry(1, 14, 10), gill: new THREE.ConeGeometry(0.045, 0.22, 6) };
export function axolotl(skin, gill, materials) {
  const g = new THREE.Group(), m = materials(skin), k = materials(gill), dark = materials('#24102b');
  const add = (geo, mat, p, s, parent = g) => { const o = new THREE.Mesh(geo, mat); o.position.set(...p); o.scale.set(...s); parent.add(o); return o; };
  add(GEO.ball, m, [0, 0.62, 0], [0.24, 0.18, 0.19]);
  add(GEO.ball, m, [0, 0.32, 0.03], [0.15, 0.22, 0.13]);
  add(GEO.ball, m, [0, 0.2, 0.22], [0.05, 0.07, 0.22]);
  for (const s of [-1, 1]) {
    add(GEO.ball, dark, [s * 0.14, 0.65, -0.155], [0.032, 0.04, 0.025]);
    [0.5, 1.15, 1.8].forEach(r => { const c = add(GEO.gill, k, [s * (0.22 + Math.sin(r) * 0.07), 0.66 + Math.cos(r) * 0.15, 0.04], [1, 1, 1]); c.rotation.z = -s * r; });
  }
  add(GEO.ball, dark, [0, 0.57, -0.178], [0.05, 0.01, 0.012]);
  for (const s of [-1, 1]) { add(GEO.ball, materials('#ffffff'), [s * 0.14 + .01, 0.665, -0.178], [0.011, 0.013, 0.008]); add(GEO.ball, k, [s * 0.185, 0.585, -0.13], [0.028, 0.018, 0.02]); }
  add(GEO.ball, materials('#fff0e2'), [0, 0.31, -0.035], [0.105, 0.165, 0.085]);
  g.userData.arms = [-1, 1].map(s => add(GEO.ball, m, [s * 0.27, 0.15, -0.1], [0.07, 0.07, 0.09]));
  return g;
}

export class Bot {
  constructor(i, look, materials) {
    Object.assign(this, { i, look, vel: new THREE.Vector3(), pos: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3(), state: 'off' });
    this.mesh = axolotl(look.skin, look.gill, materials); this.mesh.visible = false;
  }
  reset(map, slot) {
    this.r = map.routes[slot % map.routes.length]; this.step = 0; this.state = 'wait'; this.wait = 1 + slot * 0.7; this.burn = 0;
    this.pos.copy(map.spawns[(map.spawns.length - 1 - slot + 20) % map.spawns.length]).setY(0); this.mesh.rotation.set(0, 0, 0);
  }
  get alive() { return this.state !== 'dead' && this.state !== 'off'; }
  hit(dir, power = 1) { // manotazo
    if (!this.alive || this.state === 'fly') return false;
    this.state = 'fly'; this.air = 0; this.vel.copy(dir).setY(0).normalize().multiplyScalar(3 + 2.4 * power).setY(2.6 + 1.1 * power); return true;
  }
  update(dt, lava, collider, routes) {
    if (!this.alive) return;
    const m = this.mesh, danger = this.pos.y < lava + 3;
    if (this.state === 'wait' && this.step < this.r.length && (this.wait -= dt * (danger ? 2 : 1)) <= 0) {
      const next = this.r[this.step]; this.from.copy(this.pos); this.to.copy(next);
      this.to.x += ((this.i % 3) - 1) * 0.3; this.to.z += ((this.i >> 1) % 2) * 0.3; this.t = 0; this.state = 'hop';
    } else if (this.state === 'hop') {
      this.t = Math.min(1, this.t + dt / 0.6); this.pos.lerpVectors(this.from, this.to, this.t); this.pos.y += Math.sin(this.t * Math.PI) * 0.6;
      m.rotation.set(0, Math.atan2(this.from.x - this.to.x, this.from.z - this.to.z), 0);
      if (this.t === 1) { this.step++; this.state = 'wait'; this.wait = 0.25 + Math.random() * (0.8 + this.i * 0.35); }
    } else if (this.state === 'fly') {
      this.air += dt; this.vel.y -= 9.8 * dt; this.pos.addScaledVector(this.vel, dt); m.rotation.x += dt * 9;
      const c = this.pos.clone().setY(this.pos.y + 0.3); collider.focus(c, 1); const d = collider.d(c) - 0.28;
      if (d < 0) {
        const n = collider.normal(c, new THREE.Vector3()); this.pos.addScaledVector(n, -d);
        const into = this.vel.dot(n); if (into < 0) this.vel.addScaledVector(n, -1.55 * into);
        if (n.y > 0.7 && this.air > 0.3 && this.vel.length() < 3) this.land(routes);
      }
      if (this.air > 6) this.land(routes);
    }
    this.burn = this.pos.y < lava ? this.burn + dt : 0; if (this.burn > 4) this.state = 'dead';
    m.position.copy(this.pos);
    const reach = this.state === 'hop' ? Math.sin(this.t * Math.PI) : 0;
    m.userData.arms.forEach((a, k) => { a.position.y = 0.15 + reach * 0.45; a.position.z = -0.1 - reach * 0.15 * (k ? 1 : 0.4); });
  }
  land(routes) {
    let best = 1e9;
    for (const r of routes) r.forEach((p, i) => { const d = p.distanceTo(this.pos); if (d < best) { best = d; this.r = r; this.step = i; } });
    this.vel.set(0, 0, 0); this.mesh.rotation.x = 0; this.state = 'wait'; this.wait = 1;
  }
}
