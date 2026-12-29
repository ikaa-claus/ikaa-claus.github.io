// Multijugador entre navegadores (WebRTC). El primero en entrar a la sala es el anfitrión;
// si se va, otro toma su lugar. Solo viajan posiciones, colores y votos: nada de voz ni nombres reales.
const MAX = 10, SLOTS = 5;
const local = /^(localhost|127\.)/.test(location.hostname);
const testPort = local && new URLSearchParams(location.search).get('peer');
const OPTS = testPort ? { host: 'localhost', port: +testPort, path: '/', config: { iceServers: [] } } : {};

export class Net {
  constructor(room, on) { this.room = room; this.on = on; this.role = 'solo'; this.conns = new Map(); this.gen = 0; this.active = false; }
  start(slot = 0) {
    this.close(); this.active = true; if (!globalThis.Peer) return;
    const gen = ++this.gen, ok = f => (...a) => { if (gen === this.gen) f(...a); };
    if (slot >= SLOTS) { this.retry = setTimeout(ok(() => this.start()), 20000); return; }
    this.slot = slot; const id = `ajolava4-${this.room}-${slot}`;
    const peer = this.peer = new Peer(id, OPTS);
    peer.on('open', ok(() => { this.role = 'host'; this.id = 'p0'; this.count = 0; this.on.role?.(); }));
    peer.on('connection', ok(c => this.accept(c, gen)));
    peer.on('disconnected', ok(() => { if (this.role === 'host') setTimeout(ok(() => { try { peer.reconnect(); } catch {} }), 4000); }));
    peer.on('error', ok(e => {
      if (e.type === 'unavailable-id') return this.join(id, slot);
      clearTimeout(this.retry); if (this.role !== 'host') this.retry = setTimeout(ok(() => this.start()), 15000); // sin servicio: se juega solo y se reintenta
    }));
  }
  accept(c, gen) {
    const id = 'p' + ++this.count;
    c.on('open', () => {
      if (gen !== this.gen) return c.close();
      if (this.conns.size >= MAX - 1) { c.send({ k: 'full' }); return setTimeout(() => c.close(), 500); }
      this.conns.set(id, c); c.send({ k: 'hi', id });
    });
    c.on('data', d => { if (gen === this.gen && this.conns.has(id) && d && typeof d === 'object') this.on.guest(id, d); });
    const bye = () => { if (this.conns.get(id) === c) { this.conns.delete(id); this.on.left(id); } };
    c.on('close', bye); c.on('error', bye);
  }
  join(hostId, slot) {
    this.peer.destroy(); const gen = ++this.gen, ok = f => (...a) => { if (gen === this.gen) f(...a); };
    const peer = this.peer = new Peer(OPTS), again = ok(s => { this.close(); this.active = true; const g = this.gen; this.retry = setTimeout(() => g === this.gen && this.start(s), 300 + Math.random() * 1200); });
    let seen = 0; this.watch = setInterval(ok(() => { const limit = seen ? 6000 : 9000; if (performance.now() - (seen || began) > limit) again(seen ? slot : slot + 1); }), 500); const began = performance.now();
    peer.on('open', ok(() => {
      const c = this.host = peer.connect(hostId, { serialization: 'json', reliable: true });
      c.on('data', ok(d => {
        if (!d || typeof d !== 'object') return;
        if (d.k === 'full') return again(slot + 1);
        seen = performance.now(); if (d.k === 'hi') { this.id = String(d.id); this.role = 'guest'; this.on.role?.(); } else if (this.role === 'guest') this.on.host(d);
      }));
      c.on('close', ok(() => again(slot)));
    }));
    peer.on('error', ok(e => { if (e.type === 'peer-unavailable') again(slot); }));
  }
  enterRoom(room) { this.close(); this.room = room; this.start(); }
  toHost(m) { if (this.host?.open) this.host.send(m); }
  toAll(m) { for (const c of this.conns.values()) if (c.open && (c.dataChannel?.bufferedAmount ?? 0) < 60000) c.send(m); }
  to(id, m) { const c = this.conns.get(id); if (c?.open) c.send(m); }
  close() { this.active = false; this.gen++; clearInterval(this.watch); clearTimeout(this.retry); this.peer?.destroy(); this.peer = this.host = null; this.conns.clear(); this.role = 'solo'; this.id = 'p0'; }
}
