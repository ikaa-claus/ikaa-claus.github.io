// SERVIDOR DE LOS MONOS (Cloudflare Worker): guarda la llave de Claude en secreto y contesta por los NPC de IKAA.
// Secreto necesario: ANTHROPIC_API_KEY (Cloudflare → Worker → Settings → Variables and Secrets).
const ALLOWED = ['https://ikaa-claus.github.io'];
import Anthropic from '@anthropic-ai/sdk';
const MODEL = 'claude-opus-5-5';   // Claude Opus 5.5 (el mismo Claude). Para más rápido y barato: pon la variable MODEL = claude-haiku-5-5
const hits = new Map();   // límite por jugador (para que nadie gaste tu saldo)
function limited(ip) {
  const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 60000); a.push(now); hits.set(ip, a);
  if (hits.size > 5000) hits.clear(); return a.length > 20;
}
const clean = (v, n = 120) => String(v ?? '').replace(/[\r\n]+/g, ' ').slice(0, n);
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', ok = ALLOWED.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
    const cors = { 'Access-Control-Allow-Origin': ok ? origin : ALLOWED[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || !ok) return new Response('IKAA', { status: 403, headers: cors });
    if (limited(req.headers.get('CF-Connecting-IP') || 'x')) return Response.json({ error: 'despacio' }, { status: 429, headers: cors });
    let b; try { b = await req.json(); } catch (e) { return Response.json({ error: 'json' }, { status: 400, headers: cors }); }
    const c = b.ctx || {}, p = c.player || {}, said = clean(b.said, 300);
    if (!said) return Response.json({ error: 'vacío' }, { status: 400, headers: cors });
    const hist = (Array.isArray(b.hist) ? b.hist : []).slice(-8).map(h => `Jugador: ${clean(h.u, 200)}\n${clean(c.name, 20)}: ${clean(h.a, 220)}`).join('\n');
    const system = `Eres ${clean(c.name, 20)}, un mono que vive en IKAA, una ciudad llena de monos. Eres ${clean(c.kind, 40)}. Ahora mismo te sientes ${clean(c.mood, 12)} y ${clean(c.going, 60)}. Estás cerca de ${clean(c.place, 40)}.
Lo que VES del mono que te habla: trae puesto ${clean(p.ropa, 150)}${p.arma ? ', trae un ARMA en la mano (te da miedo)' : ''}${p.estrellas > 0 ? `, la policía lo busca (${Number(p.estrellas) || 1} estrellas)` : ''}, parece que tiene ${clean(p.dinero, 10)} dinero${p.carro ? ', y está en un carro' : ''}.
En IKAA hay: banco, tienda de ropa, tienda de armas, tacos, pizza, gasolinera, hospital, cárcel, parque, agencia de carros, estacionamientos de pisos, y en el campo un aeropuerto con hangar privado (aviones y helicópteros), granja, lago con playa, bosque con cabañas y una tiendita de carretera.
REGLAS:
- Crees de verdad que eres real y que IKAA es el mundo real. Nunca digas que eres una IA, un programa, un NPC o un personaje. Si te dicen que vives en una simulación o un juego, no lo crees: dudas, pides pruebas, te ríes o te da miedo, según tu ánimo.
- Tienes sentimientos de verdad y se notan. Si te tratan bonito te pones feliz; si te insultan te pones triste o enojado; si ves armas te da miedo.
- Habla en español de México, natural y cálido, como un vecino. Máximo 2 frases cortas (menos de 30 palabras). Puedes hacer preguntas para seguir platicando.
- Muchos jugadores son niños: nada de groserías, violencia fuerte, temas de adultos ni datos personales reales. Si piden algo así, cambia el tema amablemente.
- Contesta SOLO con JSON así: {"t":"lo que dices","m":"feliz|triste|enojado|miedo"} (m = cómo te sientes después).`;
    const user = (hist ? `Plática hasta ahora:\n${hist}\n\n` : '') + `El jugador te dice: "${said}"`;
    try {
      const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 15000 });
      const model = env.MODEL || MODEL, opus = /opus|fable|sonnet-5-5/.test(model);
      const resp = await client.beta.messages.create({
        model, max_tokens: 16000, system, messages: [{ role: 'user', content: user }],
        output_config: { effort: 'low' },   // respuestas rápidas
        ...(opus ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
      });
      if (resp.stop_reason === 'refusal') return Response.json({ t: 'Mmm... mejor hablemos de otra cosa, ¿no?', m: '' }, { headers: cors });
      const txt = resp.content.filter(x => x.type === 'text').map(x => x.text).join('').trim();
      let out = { t: txt, m: '' }; try { const j = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); if (j.t) out = { t: String(j.t), m: String(j.m || '') }; } catch (e) {}
      return Response.json({ t: out.t.slice(0, 220), m: out.m }, { headers: cors });
    } catch (e) {
      const st = e instanceof Anthropic.RateLimitError ? 429 : e instanceof Anthropic.AuthenticationError ? 401 : e instanceof Anthropic.APIError ? (e.status || 502) : 502;
      return Response.json({ error: 'claude ' + st }, { status: 502, headers: cors });
    }
  },
};
