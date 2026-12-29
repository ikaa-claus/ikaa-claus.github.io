// Colisiones (campos de distancia) y movimiento con los brazos. No depende de WebXR ni del render.
import { Vector3, Quaternion } from 'three';

export const TUNE = {
  gravity: 9.8,
  handRadius: 0.06,
  bodyRadius: 0.2,
  bodyOffsets: [0, -0.22, -0.42], // esferas debajo de la cabeza
  armLength: 1.3,
  jumpMultiplier: 1.25, // más alto = saltos más fuertes
  maxSpeed: 7,
  minPush: 0.35,        // empujón mínimo para salir disparado
  slip: 0.03,           // 0 = manos pegadas, 1 = hielo
  memory: 0.07,         // segundos de movimiento que cuentan para el salto
};

const q = new Quaternion(), a = new Vector3();
export const box = (c, half, rot = new Quaternion()) => ({ type: 'box', c, half, rot, inv: rot.clone().invert(), bound: half.length() });
export const cyl = (c, r, hh) => ({ type: 'cyl', c, r, hh, bound: Math.hypot(r, hh) });
export const shell = (c, r) => ({ type: 'shell', c, r, bound: Infinity }); // pared redonda vista desde adentro

function dist(s, p) {
  if (s.type === 'shell') return s.r - Math.hypot(p.x - s.c.x, p.z - s.c.z);
  a.copy(p).sub(s.c);
  if (s.type === 'cyl') {
    const x = Math.hypot(a.x, a.z) - s.r, y = Math.abs(a.y) - s.hh;
    return Math.min(Math.max(x, y), 0) + Math.hypot(Math.max(x, 0), Math.max(y, 0));
  }
  a.applyQuaternion(q.copy(s.inv));
  const x = Math.abs(a.x) - s.half.x, y = Math.abs(a.y) - s.half.y, z = Math.abs(a.z) - s.half.z;
  return Math.min(Math.max(x, y, z), 0) + Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0));
}

export class Collider {
  constructor(shapes) { this.all = shapes; this.near = shapes; }
  focus(p, radius) { this.near = this.all.filter(s => s.bound === Infinity || s.c.distanceTo(p) < s.bound + radius); }
  d(p) { let m = 1e3; for (const s of this.near) { const v = dist(s, p); if (v < m) m = v; } return m; }
  normal(p, out) {
    const e = 0.002, t = new Vector3();
    const g = (x, y, z) => this.d(t.set(p.x + x, p.y + y, p.z + z));
    out.set(g(e, 0, 0) - g(-e, 0, 0), g(0, e, 0) - g(0, -e, 0), g(0, 0, e) - g(0, 0, -e));
    return out.lengthSq() > 1e-12 ? out.normalize() : out.set(0, 1, 0);
  }
  // Mueve una esfera de `from` a `to`; se detiene en la primera superficie que la frena.
  sweep(from, to, r) {
    const dir = to.clone().sub(from), len = dir.length(), p = from.clone(), n = new Vector3();
    if (len < 1e-7) return { hit: false, p };
    dir.divideScalar(len);
    let t = 0;
    for (let i = 0; i < 80 && t < len; i++) {
      const d = this.d(p) - r;
      if (d < 0.001) {
        this.normal(p, n);
        if (dir.dot(n) < -1e-4) { p.addScaledVector(n, Math.max(0, -d)); return { hit: true, p, n }; }
        t += 0.01;
      } else t += d;
      p.copy(from).addScaledVector(dir, Math.min(t, len));
    }
    return { hit: false, p };
  }
}

export class Player {
  constructor(collider) {
    this.col = collider;
    this.pos = new Vector3(); this.yaw = 0; this.vel = new Vector3();
    this.head = new Vector3();
    this.hands = [0, 1].map(() => ({ p: new Vector3(), prev: new Vector3(), speed: new Vector3(), touch: false, impact: 0, live: false }));
    this.hist = []; this.bounce = 0; // bounce: rebote al salir volando por un empujón
  }
  world(local, out = new Vector3()) {
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    return out.set(local.x * c + local.z * s, local.y, -local.x * s + local.z * c).add(this.pos);
  }
  // Coloca la cabeza en `p`, sin importar la estatura real de quien juega.
  teleport(p, headLocal, yaw = this.yaw) {
    this.yaw = yaw; this.pos.set(0, 0, 0);
    const off = this.world(headLocal); this.pos.copy(p).sub(off);
    this.vel.set(0, 0, 0); this.hist.length = 0;
    for (const h of this.hands) { h.live = false; h.touch = false; }
  }
  turn(rad, headLocal) {
    const before = this.world(headLocal);
    this.yaw += rad;
    this.pos.add(before.sub(this.world(headLocal)));
    for (const h of this.hands) h.live = false;
  }
  moveBody(delta, headLocal, dt) {
    const steps = Math.max(1, Math.ceil(delta.length() / 0.08)), p = new Vector3(), n = new Vector3();
    for (let i = 0; i < steps; i++) {
      this.pos.addScaledVector(delta, 1 / steps);
      for (let k = 0; k < 2; k++) for (const off of TUNE.bodyOffsets) {
        this.world(headLocal, p); p.y += off;
        const d = this.col.d(p) - TUNE.bodyRadius;
        if (d >= 0) continue;
        this.col.normal(p, n);
        this.pos.addScaledVector(n, -d);
        const into = this.vel.dot(n);
        if (into < 0) this.vel.addScaledVector(n, -into * (into < -1.5 ? 1 + this.bounce : 1));
        if (n.y > 0.6 && i === 0 && k === 0) { const f = Math.exp(-(this.bounce ? 1.5 : 5) * dt); this.vel.x *= f; this.vel.z *= f; }
      }
    }
  }
  target(h, local, out) {
    this.world(local, out);
    const d = out.distanceTo(this.head);
    if (d > TUNE.armLength) out.sub(this.head).multiplyScalar(TUNE.armLength / d).add(this.head);
    return out;
  }
  update(dt, headLocal, handLocal) {
    dt = Math.min(dt, 0.04);
    this.world(headLocal, this.head);
    this.col.focus(this.head, 2.5);
    const start = this.pos.clone();
    // Primero la inercia: así el cuerpo se despega de las manos cuando el empujón termina
    this.vel.y = Math.max(-15, this.vel.y - TUNE.gravity * dt); // tope de caída
    this.moveBody(this.vel.clone().multiplyScalar(dt), headLocal, dt);
    this.world(headLocal, this.head);
    const t = new Vector3(), move = new Vector3();
    const bias = 2 * TUNE.gravity * dt * dt;
    let contacts = 0;
    this.hands.forEach((h, i) => {
      h.was = h.touch; h.touch = false;
      if (!handLocal[i]) { h.live = false; return; }
      this.target(h, handLocal[i], t);
      if (!h.live) { // aparece la mano: nunca dentro de una pared
        const r = this.col.sweep(this.head, t, TUNE.handRadius); h.p.copy(r.p); h.prev.copy(h.p); h.live = true;
      }
      const r = this.col.sweep(h.p, t.clone().setY(t.y - bias), TUNE.handRadius);
      if (r.hit) {
        const rest = t.clone().sub(r.p); rest.addScaledVector(r.n, -rest.dot(r.n));
        r.p.addScaledVector(rest, TUNE.slip);
        move.add(r.p).sub(t); contacts++; h.touch = true;
      }
    });
    if (contacts) { this.vel.set(0, 0, 0); this.moveBody(move.divideScalar(contacts), headLocal, dt); }
    this.world(headLocal, this.head);

    this.hands.forEach((h, i) => {
      if (!handLocal[i]) return;
      this.target(h, handLocal[i], t);
      const r = this.col.sweep(h.p, t, TUNE.handRadius);
      if (r.hit) {
        h.touch = true;
        const rest = t.clone().sub(r.p); rest.addScaledVector(r.n, -rest.dot(r.n)).multiplyScalar(TUNE.slip);
        r.p.copy(this.col.sweep(r.p, r.p.clone().add(rest), TUNE.handRadius).p);
      }
      // Si la mano quedó atorada lejos del control, suéltala
      if (r.p.distanceTo(t) > 0.8 && this.col.d(t) > TUNE.handRadius) { r.p.copy(t); h.touch = false; }
      h.p.copy(r.p);
      h.speed.copy(h.p).sub(h.prev).divideScalar(dt);
      h.impact = h.touch && !h.was ? Math.min(1, 0.15 + h.speed.length() / 6) : 0;
      h.prev.copy(h.p);
    });

    this.hist.push({ d: this.pos.clone().sub(start), dt });
    let time = 0; const avg = new Vector3();
    for (const x of this.hist) time += x.dt;
    while (this.hist.length > 1 && time - this.hist[0].dt >= TUNE.memory) time -= this.hist.shift().dt;
    for (const x of this.hist) avg.add(x.d);
    avg.divideScalar(time);
    if (contacts) {
      const s = avg.length();
      if (s > TUNE.minPush) this.vel.copy(avg).multiplyScalar(Math.min(TUNE.jumpMultiplier, TUNE.maxSpeed / s));
    }
  }
}
