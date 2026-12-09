// Bibliothèque de sons OMEGIA : boucles originales générées par l'appareil (aucun droit d'auteur, aucun fichier à télécharger).
const _ = null;
export const LIBRARY = [
  { key: 'afro', title: 'Afrobeat chaud' },
  { key: 'highlife', title: 'Highlife ensoleillé' },
  { key: 'amapiano', title: 'Log drum (Amapiano)' },
  { key: 'tamtam', title: 'Tam-tam du village' },
  { key: 'kora', title: 'Kora tout doux' },
  { key: 'coupe', title: 'Coupé-décalé' },
  { key: 'chill', title: 'Chill du soir' },
  { key: 'hype', title: 'Énergie sport' },
];

const PRESETS = {
  afro: { bpm: 104, tracks: { kick: 'x..x..x...x.x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', conga: '..x..x..x..x..x.', clave: 'x..x..x...x...x.' }, bass: [0, _, _, 0, _, _, 5, _, _, 7, _, 0, _, _, 3, _], bassRoot: 55, melody: [12, _, _, 7, _, 10, _, _, 12, _, 7, _, _, 5, _, _], melRoot: 220 },
  highlife: { bpm: 116, tracks: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '.x.x.x.x.x.x.x.x', conga: 'x..x..x.x..x..x.', shaker: 'xxxxxxxxxxxxxxxx' }, bass: [0, _, 0, _, 5, _, 5, _, 7, _, 7, _, 5, _, 3, _], bassRoot: 55, melody: [0, _, 4, _, 7, _, 4, _, 12, _, 7, _, 4, _, 0, _], melRoot: 330 },
  amapiano: { bpm: 112, tracks: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', shaker: 'x.x.x.x.x.x.x.x.' }, bass: [0, _, _, 0, _, 3, _, _, 5, _, _, 5, _, 3, _, _], bassRoot: 55, logdrum: true, melody: [_, 12, _, _, 7, _, _, 10, _, 12, _, _, 7, _, _, _], melRoot: 440 },
  tamtam: { bpm: 96, tracks: { conga: 'x.xx.x.xx.xx.x.x', conga2: '..x...x...x...x.', kick: 'x.......x.......', shaker: 'x.x.x.x.x.x.x.x.' } },
  kora: { bpm: 84, tracks: { kick: 'x.......x.......', hat: '..x...x...x...x.' }, bass: [0, _, _, _, _, _, _, _, 5, _, _, _, _, _, _, _], bassRoot: 98, melody: [0, 7, 12, 16, 12, 7, 0, 7, 5, 12, 17, 12, 5, 12, 7, 12], melRoot: 196, fast: true },
  coupe: { bpm: 128, tracks: { kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', clave: 'x..x..x...x...x.' }, bass: [0, _, 0, _, _, 0, _, 3, _, _, 5, _, 7, _, _, _], bassRoot: 55, melody: [12, _, 12, _, 7, _, 10, _, 12, _, 15, _, 12, _, _, _], melRoot: 440 },
  chill: { bpm: 76, tracks: { kick: 'x.......x...x...', snare: '........x.......', hat: 'x.x.x.x.x.x.x.x.' }, bass: [0, _, _, _, 5, _, _, _, 3, _, _, _, 7, _, _, _], bassRoot: 55, melody: [0, _, _, 4, _, _, 7, _, _, _, 12, _, _, 7, _, _], melRoot: 261 },
  hype: { bpm: 132, tracks: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', ohat: '..x...x...x...x.' }, bass: [0, _, 0, _, 3, _, 3, _, 5, _, 5, _, 7, _, 10, _], bassRoot: 55, melody: [12, 12, _, 12, _, 15, _, 12, _, 10, _, 12, _, _, 7, _], melRoot: 440 },
};

export const libUrl = (k) => 'lib:' + k;
export const isLib = (u) => typeof u === 'string' && u.startsWith('lib:');
export const libTitle = (u) => { const f = LIBRARY.find((x) => 'lib:' + x.key === u); return f ? f.title : 'Son OMEGIA'; };

const hz = (root, semi) => root * Math.pow(2, semi / 12);
const noiseBuf = (ctx) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1; return b; };
const env = (g, t, a, d, peak) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
function tone(ctx, out, t, type, f0, f1, dur, peak) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
  env(g, t, 0.005, dur, peak); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(ctx, out, buf, t, dur, peak, hp) {
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = ctx.createGain(); env(g, t, 0.002, dur, peak);
  s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
}
const INST = {
  kick: (c, o, t) => tone(c, o, t, 'sine', 150, 45, 0.28, 0.9),
  snare: (c, o, t, n) => { noise(c, o, n, t, 0.14, 0.35, 1500); tone(c, o, t, 'triangle', 190, 120, 0.1, 0.25); },
  hat: (c, o, t, n) => noise(c, o, n, t, 0.04, 0.12, 7000),
  ohat: (c, o, t, n) => noise(c, o, n, t, 0.12, 0.1, 6000),
  shaker: (c, o, t, n) => noise(c, o, n, t, 0.05, 0.08, 5000),
  conga: (c, o, t) => tone(c, o, t, 'sine', 330, 200, 0.16, 0.5),
  conga2: (c, o, t) => tone(c, o, t, 'sine', 250, 160, 0.2, 0.5),
  clave: (c, o, t) => tone(c, o, t, 'square', 2200, 2000, 0.05, 0.1),
};

// Joue une boucle de la bibliothèque. Renvoie { stop() }.
export function startLibrary(key, vol = 0.6) {
  const p = PRESETS[key];
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!p || !AC) return { stop() {} };
  const ctx = new AC();
  const out = ctx.createGain(); out.gain.value = vol; out.connect(ctx.destination);
  const nb = noiseBuf(ctx);
  const step = 60 / p.bpm / 4;
  let i = 0; let next = ctx.currentTime + 0.05;
  const tick = () => {
    while (next < ctx.currentTime + 0.3) {
      const s = i % 16;
      Object.entries(p.tracks).forEach(([name, pat]) => { if (pat[s] === 'x' && INST[name]) INST[name](ctx, out, next, nb); });
      if (p.bass && p.bass[s] !== null) {
        const f = hz(p.bassRoot, p.bass[s]);
        if (p.logdrum) tone(ctx, out, next, 'sine', f * 1.7, f, step * 3, 0.7); else tone(ctx, out, next, 'triangle', f, f, step * 1.8, 0.45);
      }
      if (p.melody && p.melody[s] !== null) {
        const f = hz(p.melRoot, p.melody[s]);
        tone(ctx, out, next, 'triangle', f, f, p.fast ? 0.25 : 0.4, 0.2);
        tone(ctx, out, next, 'sine', f * 2, f * 2, 0.15, 0.06);
      }
      next += step; i += 1;
    }
  };
  const id = setInterval(tick, 80);
  tick();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return { stop() { clearInterval(id); try { ctx.close(); } catch (e) { /* déjà fermé */ } } };
}
