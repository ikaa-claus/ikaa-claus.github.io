// OÍDO DE LOS MONOS: reconoce tu voz (Whisper tiny) dentro del navegador, sin servidores.
import { pipeline, env } from './transformers.min.js';
const here = new URL('./', import.meta.url).href;
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = here;
env.backends.onnx.wasm.wasmPaths = here; env.backends.onnx.wasm.numThreads = 1;
let asr = null, busy = false;
self.onmessage = async e => {
  const m = e.data;
  if (m.t === 'load' && !asr) {
    try {
      asr = await pipeline('automatic-speech-recognition', 'whisper-tiny', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm' });
      await asr(new Float32Array(16000), { language: 'spanish', task: 'transcribe', max_new_tokens: 4 });  // calentar
      postMessage({ t: 'ready' });
    } catch (err) { postMessage({ t: 'err', e: String(err && err.message || err) }); }
  }
  if (m.t === 'asr') {
    if (!asr || busy) { postMessage({ t: 'txt', id: m.id, text: null }); return; }
    busy = true; const t0 = performance.now();
    try { const out = await asr(m.audio, { language: 'spanish', task: 'transcribe', max_new_tokens: 32 }); postMessage({ t: 'txt', id: m.id, text: (out && out.text || '').trim(), ms: Math.round(performance.now() - t0) }); }
    catch (err) { postMessage({ t: 'txt', id: m.id, text: null, e: String(err) }); }
    busy = false;
  }
};
