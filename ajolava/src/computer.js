// Computadora del lobby: color, nombre y salas. El teclado reacciona a la mano al cruzar la tecla.
import * as THREE from 'three';
import { keyDown, keyUp } from './audio.js';

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKLÑ'].map(r => [...r].map(c => [c, 1]));
ROWS.push([...'ZXCVBNM'].map(c => [c, 1]).concat([['BORRAR', 3]]), [['COLOR', 2], ['NOMBRE', 2.5], ['SALA', 2], ['LISTO', 3.5]]);
const U = 0.125, W = 10 * U, H = ROWS.length * U, GAP = 0.012, TALL = 0.03, SINK = 0.02;
const TINT = { BORRAR: '#ff8a66', COLOR: '#ffc23d', NOMBRE: '#ffc23d', SALA: '#ffc23d', LISTO: '#4cc4a4' };

export class Keyboard {
  constructor(material, onKey) {
    this.onKey = onKey; this.keys = []; this.group = new THREE.Group(); this.held = [null, null]; this.inv = new THREE.Matrix4();
    ROWS.forEach((row, r) => { let x = -W / 2; for (const [id, w] of row) { this.keys.push({ id, x: x + w * U / 2, y: H / 2 - (r + .5) * U, w: w * U, down: 0 }); x += w * U; } });
    const cv = this.canvas = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4; this.paint();
    const pos = [], uv = [], idx = [];
    for (const k of this.keys) { // una sola malla para todas las teclas
      const g = new THREE.BoxGeometry(k.w - GAP, U - GAP, TALL), p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; k.at = base;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i) + k.x, p.getY(i) + k.y, p.getZ(i) + TALL / 2);
        const s = n.getZ(i) > .5 ? 1 : .8; uv.push((k.x + p.getX(i) * s + W / 2) / W, (k.y + p.getY(i) * s + H / 2) / H);
      }
      for (const i of g.index.array) idx.push(i + base);
    }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(W + .07, H + .07, .04), material('#5b3f78')); slab.position.z = -.022;
    this.group.add(slab, new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: this.tex })));
  }
  paint() {
    const c = this.canvas.getContext('2d'), s = 1024 / W, sy = 512 / H; c.fillStyle = '#fff4e4'; c.fillRect(0, 0, 1024, 512); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const k of this.keys) {
      const x = (k.x + W / 2) * s, y = (H / 2 - k.y) * sy; c.fillStyle = TINT[k.id] ?? '#fff4e4'; c.fillRect(x - k.w * s / 2, y - U * sy / 2, k.w * s, U * sy);
      c.fillStyle = '#2a1233'; c.font = `800 ${k.id.length > 1 ? 40 : 60}px Nunito,system-ui,sans-serif`; c.fillText(k.id, x, y + 3);
    }
    this.tex.needsUpdate = true;
  }
  keyWorld(id, up = 0) { const k = this.keys.find(k => k.id === id); this.group.updateWorldMatrix(true, false); return this.group.localToWorld(new THREE.Vector3(k.x, k.y, TALL + up)); }
  update(dt, hands, active) {
    this.group.updateWorldMatrix(true, false); this.inv.copy(this.group.matrixWorld).invert(); let dirty = false;
    hands.forEach((h, i) => {
      const p = h.p.clone().applyMatrix4(this.inv), high = p.z - TALL - .035; // .035: yema de la mano
      const over = active && h.live && Math.abs(p.x) < W / 2 + .02 && Math.abs(p.y) < H / 2 + .02 && high > -.3;
      if (this.held[i]) { if (!over || high > .014) { keyUp(this.held[i].w > U); this.held[i] = null; } } // hay que levantar para volver a escribir
      else if (over && high < 0 && this.ready?.[i]) {
        const k = this.keys.reduce((a, b) => { const d = q => Math.max(Math.abs(p.x - q.x) - q.w / 2, 0) + Math.abs(p.y - q.y); return d(b) < d(a) ? b : a; });
        this.held[i] = k; if (!this.held[1 - i] || this.held[1 - i] !== k) { keyDown(k.w > U); this.onKey(k.id, i); }
      }
      (this.ready ??= [false, false])[i] = over ? high > 0 || (this.ready[i] && !!this.held[i]) : h.live && active && high > 0;
    });
    const a = this.geo.attributes.position;
    for (const k of this.keys) {
      const to = this.held.includes(k) ? 1 : 0; if (k.down === to) continue; const old = k.down;
      k.down = to ? 1 : Math.max(0, k.down - dt * 14); for (let v = 0; v < 24; v++) a.setZ(k.at + v, a.getZ(k.at + v) - (k.down - old) * SINK); dirty = true;
    }
    if (dirty) a.needsUpdate = true;
  }
}

// ---------- Nombres y colores ----------
const BAD = /PUT[AOI]|PENDEJ|VERGA|CULER|CULO|MIERDA|CHING|PINCHE|MARIC|JOTO|NAZI|HITLER|FUCK|SHIT|BITCH|NIGG|FAGG|PORN|SEX|VIOLA|PENE|RAPE/;
export function cleanName(s) {
  const n = String(s ?? '').slice(0, 40).toUpperCase().replace(/[^A-Z0-9Ñ]/g, '').slice(0, 12);
  const plain = n.replace(/[013457]/g, c => ({ 0: 'O', 1: 'I', 3: 'E', 4: 'A', 5: 'S', 7: 'T' })[c]); return !n || BAD.test(n) || BAD.test(plain) ? 'AJOLOTE' : n;
}
export const cleanRoom = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
export function lookOf(code) { // tres dígitos: rojo, verde y azul, de 0 a 9
  const d = String(code).padStart(3, '0').split('').map(x => .05 + .95 * x / 9), c = new THREE.Color().setRGB(...d, THREE.SRGBColorSpace), h = c.getHSL({});
  const g = new THREE.Color().setHSL((h.h + .1) % 1, Math.max(.55, h.s), h.l > .5 ? h.l - .2 : h.l + .28); return { skin: '#' + c.getHexString(), gill: '#' + g.getHexString() };
}
