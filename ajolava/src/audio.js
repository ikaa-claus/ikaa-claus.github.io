// Sonidos y música generados por código, sin archivos.
let ctx, out, music, noise, lavaGain, timer, step = 0, next = 0, mode = 'lobby', heat = 0;
export let musicOn = true;
try { musicOn = localStorage.getItem('musica') !== 'no'; } catch {}
export function startAudio() {
  if (ctx) return ctx.resume();
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.6; out.connect(ctx.destination);
  music = ctx.createGain(); music.gain.value = musicOn ? 0.42 : 0; music.connect(out);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(); lavaGain = ctx.createGain();
  src.buffer = noise; src.loop = true; f.type = 'lowpass'; f.frequency.value = 170; lavaGain.gain.value = 0;
  src.connect(f).connect(lavaGain).connect(out); src.start();
  next = ctx.currentTime + 0.1; timer = setInterval(schedule, 60);
}
export const stopAudio = () => ctx?.suspend();
export const lavaVolume = x => { if (ctx) lavaGain.gain.setTargetAtTime(x, ctx.currentTime, 0.2); };
export function hiss(t, vol, len, type, freq, dest = out) {
  if (!ctx) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + len + .02);
}
function note(t, from, to, len, vol, type, dest) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(dest); o.start(t); o.stop(t + len + .02);
}
export const thud = (vol, freq = 300) => ctx && hiss(ctx.currentTime, vol, .13, 'lowpass', freq + vol * 700);
export const tone = (from, to, len, vol = 0.25, type = 'triangle', delay = 0) => ctx && note(ctx.currentTime + delay, from, to, len, vol, type, out);
// Teclado mecánico: golpe grave + clic + cuerpo, un poco distinto cada vez
export function keyDown(wide) {
  if (!ctx) return; const t = ctx.currentTime, r = .92 + Math.random() * .16, k = wide ? .72 : 1;
  note(t, 210 * r * k, 85 * k, .07, .5, 'sine', out); hiss(t, .55, .035, 'lowpass', 1100 * r * k); hiss(t, .22, .012, 'bandpass', 3400 * r); note(t, 620 * r * k, 480 * k, .03, .07, 'triangle', out);
}
export function keyUp(wide) { if (!ctx) return; const t = ctx.currentTime, r = .92 + Math.random() * .16; hiss(t, .16, .014, 'bandpass', (wide ? 3000 : 4300) * r); hiss(t, .12, .025, 'lowpass', 1500 * r); }
// Empujón: golpe grave, aire y resorte. `vol` baja con la distancia.
export function boing(vol = 1, power = 1) {
  if (!ctx || vol < .03) return; const t = ctx.currentTime, r = .92 + Math.random() * .16;
  note(t, 170 * r, 38, .28, .85 * vol, 'sine', out); hiss(t, .7 * vol, .07, 'lowpass', 1500); hiss(t, .35 * vol, .03, 'bandpass', 2600);
  const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), len = .45 + .2 * power; // resorte que tiembla
  o.type = 'triangle'; o.frequency.setValueAtTime(190 * r, t + .03); o.frequency.exponentialRampToValueAtTime(560 * r, t + len); l.frequency.setValueAtTime(26, t); l.frequency.linearRampToValueAtTime(11, t + len); lg.gain.value = 85;
  l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.3 * vol, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t + .03); l.start(t); o.stop(t + len); l.stop(t + len);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), w = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2400, t + .2); f.frequency.exponentialRampToValueAtTime(400, t + .6);
  w.gain.setValueAtTime(.001, t); w.gain.linearRampToValueAtTime(.3 * vol, t + .15); w.gain.exponentialRampToValueAtTime(.001, t + .6); s.connect(f).connect(w).connect(out); s.start(t, Math.random()); s.stop(t + .62);
}
export const siren = () => { for (let i = 0; i < 3; i++) { tone(420, 760, .3, .16, 'sawtooth', i * .45); } };

// ---------- Música: cumbia electrónica original ----------
export function setMusic(m, h = 0) { if (m !== mode) step = 0; mode = m; heat = h; }
export function toggleMusic() { musicOn = !musicOn; try { localStorage.setItem('musica', musicOn ? 'si' : 'no'); } catch {} if (ctx) music.gain.setTargetAtTime(musicOn ? 0.42 : 0, ctx.currentTime, .05); return musicOn; }
const hz = n => 440 * 2 ** ((n - 69) / 12);
const ROOTS = [45, 45, 41, 43, 45, 48, 41, 40]; // un acorde por compás
const THIRD = [3, 3, 4, 4, 3, 4, 4, 4];
const LEAD = [[12, , 15, , 12, , 10, 7, , 7, 10, , 12, , , ,], [15, , , 14, 12, , 10, , 12, , 7, , , , 10, 12], [12, , 9, , 12, , 16, , , 14, 12, , 9, , , ,], [14, , 11, , 14, , 17, , , 16, 14, , 11, , 7, ,]];
function schedule() {
  if (ctx.state !== 'running') return;
  if (next < ctx.currentTime) next = ctx.currentTime + .05;
  while (next < ctx.currentTime + 0.2) {
    const run = mode === 'round', bpm = run ? 118 + heat * 30 : 96, s = step % 16, bar = Math.floor(step / 16) % 8, root = ROOTS[bar], t = next;
    if (musicOn) {
      if (s % 4 === 0) note(t, 130, 42, .16, .75, 'sine', music);
      if (s % 4 === 2 || s % 4 === 3) hiss(t, s % 4 === 2 ? .2 : .11, .05, 'highpass', 6500, music); // güira
      if (s % 4 === 0) hiss(t, .1, .1, 'highpass', 5000, music);
      if (run && s % 8 === 4) hiss(t, .32, .12, 'bandpass', 1800, music);
      if ([0, 6, 8, 14].includes(s)) note(t, hz(root + (s === 6 || s === 14 ? 7 : 0)), hz(root + (s === 6 || s === 14 ? 7 : 0)), .24, .5, 'triangle', music);
      if (s % 4 === 2) for (const k of [12, 12 + THIRD[bar], 19]) note(t, hz(root + k), hz(root + k), .13, .1, 'square', music);
      const l = LEAD[(bar + (step >> 8)) % 4 === 3 ? 3 : bar % 4][s];
      if (l !== undefined && (run || bar % 4 < 2)) { const n = (run ? 57 : 45) + l + (bar % 4 === 2 ? 0 : 0); note(t, hz(n), hz(n), .22, .15, run ? 'sawtooth' : 'triangle', music); }
      if (run && heat > .5 && s % 2 === 0) note(t, hz(root + 24 + [0, 7, 12, 7][(s / 2) % 4]), hz(root + 24), .08, .07, 'square', music);
    }
    next += 60 / bpm / 4; step++;
  }
}
