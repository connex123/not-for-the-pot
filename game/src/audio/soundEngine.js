// All sound is synthesised with WebAudio: flaps, gobbles, danfo horn, knife swipe, oven roar, stings, market murmur.
let ctx = null, master = null, nbuf = null, murmurGain = null, murmurFilter = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
  nbuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = nbuf; src.loop = true;
  murmurFilter = ctx.createBiquadFilter(); murmurFilter.type = 'bandpass'; murmurFilter.frequency.value = 520; murmurFilter.Q.value = 0.7;
  murmurGain = ctx.createGain(); murmurGain.gain.value = 0;
  src.connect(murmurFilter).connect(murmurGain).connect(master); src.start();
}
function tone(type, f0, f1, dur, vol, delay = 0, vib = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib; lg.gain.value = f0 * 0.12; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(type, f0, f1, dur, vol, delay = 0, q = 1) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = nbuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}

export const sfx = {
  flap() { noise('bandpass', 900, 400, 0.12, 0.35, 0, 1.2); noise('bandpass', 1200, 500, 0.1, 0.25, 0.1, 1.2); },
  jump() { this.flap(); tone('triangle', 300, 600, 0.15, 0.2); },
  gobble() { tone('sawtooth', 780, 330, 0.5, 0.16, 0, 24); },
  pickup() { tone('square', 660, 990, 0.1, 0.1); tone('square', 990, 1320, 0.12, 0.1, 0.07); },
  close() { tone('sine', 900, 1500, 0.18, 0.15); },
  spotted() { tone('square', 520, 520, 0.12, 0.18); tone('square', 780, 780, 0.2, 0.18, 0.12); },
  search() { tone('sine', 330, 290, 0.3, 0.12, 0, 6); tone('sine', 262, 294, 0.4, 0.12, 0.35, 6); },
  lost() { [392, 523, 659].forEach((f, i) => tone('triangle', f, f * 1.02, 0.16, 0.16, i * 0.09)); },
  cornered() { tone('sawtooth', 220, 110, 0.5, 0.18, 0, 14); noise('bandpass', 700, 300, 0.4, 0.25); },
  lunge() { noise('lowpass', 1800, 200, 0.4, 0.4); tone('sawtooth', 160, 90, 0.35, 0.14); },
  horn() { tone('square', 392, 392, 0.55, 0.13); tone('square', 494, 494, 0.55, 0.13); },
  beep() { tone('square', 880, 880, 0.12, 0.1); tone('square', 880, 880, 0.12, 0.1, 0.18); },
  knife() { noise('highpass', 1500, 7000, 0.28, 0.5); tone('sine', 2600, 2400, 0.5, 0.1, 0.1); tone('triangle', 140, 50, 0.3, 0.35, 0.1); },
  ovenTell() { noise('lowpass', 200, 600, 0.8, 0.25); },
  oven() { noise('lowpass', 500, 120, 1.1, 0.7); tone('sawtooth', 90, 55, 0.9, 0.15); },
  hit() { tone('sine', 160, 40, 0.3, 0.55); noise('lowpass', 1500, 200, 0.3, 0.5); sfx.gobble(); },
  stumble() { tone('sawtooth', 220, 70, 0.5, 0.2); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, 0.35, 0.22, i * 0.12)); },
  lose() { [330, 277, 233, 175].forEach((f, i) => tone('sawtooth', f, f * 0.9, 0.4, 0.17, i * 0.28)); },
  powerup() { [523, 659, 880, 1175].forEach((f, i) => tone('square', f, f * 1.01, 0.12, 0.1, i * 0.06)); },
  net() { noise('bandpass', 600, 2600, 0.35, 0.35, 0, 2); tone('triangle', 400, 180, 0.3, 0.14); },
  boss() { tone('sawtooth', 110, 55, 0.7, 0.2, 0, 8); noise('lowpass', 400, 100, 0.6, 0.3); },
  click() { tone('square', 600, 900, 0.06, 0.1); },
};
// 0 silent, 1 farmyard, 2 market, 3 kitchen
export function setAmbience(stage, on = true) {
  if (!ctx) return;
  const v = !on ? 0 : [0.05, 0.22, 0.1][stage];
  murmurGain.gain.setTargetAtTime(v, ctx.currentTime, 0.4);
  murmurFilter.frequency.setTargetAtTime([380, 560, 300][stage], ctx.currentTime, 0.4);
}
export function wobbleAmbience(t) { if (ctx) murmurFilter.Q.value = 0.6 + Math.sin(t * 1.7) * 0.3; }
