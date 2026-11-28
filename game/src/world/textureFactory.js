// Every texture in the game is painted here on a canvas: laterite, market concrete, ankara cloth,
// shopfronts, danfo livery, woven cages, tiles, the turkey's tail fan, glows, sky and chrome.
import * as THREE from 'three';
import { mulberry32 } from '../core/rng.js';

let aniso = 8;
const cache = new Map();
export function initTextures(renderer) { aniso = renderer.capabilities.getMaxAnisotropy(); }
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function tex(c, rx = 1, ry = 1, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function tiled(t, rx, ry) { const n = t.clone(); n.repeat.set(rx, ry); n.anisotropy = aniso; n.needsUpdate = true; return n; }
const disc = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const speckle = (g, w, h, n, r, hue, sat, l0, l1, size) => {
  for (let i = 0; i < n; i++) { g.fillStyle = `hsl(${hue + r() * 12},${sat + r() * 15}%,${l0 + r() * (l1 - l0)}%)`; const s = 1 + r() * size; g.fillRect(r() * w, r() * h, s, s * (0.5 + r())); }
};

export const laterite = () => memo('lat', () => {
  const [c, g] = cv(512, 512), r = mulberry32(11);
  g.fillStyle = '#c98a55'; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 3500, r, 16, 45, 38, 68, 5);
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(110,55,25,.35)'; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - .5) * 60; y += (r() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 60; i++) disc(g, r() * 512, r() * 512, 2 + r() * 4, `hsl(25,25%,${50 + r() * 25}%)`);
  return tex(c);
});
export const concrete = () => memo('conc', () => {
  const [c, g] = cv(512, 512), r = mulberry32(21);
  g.fillStyle = '#d3b98d'; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 3000, r, 35, 22, 55, 80, 4);
  g.strokeStyle = 'rgba(90,70,45,.45)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(60,40,25,${.06 + r() * .1})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 8 + r() * 18, r() * 3, 0, 7); g.fill(); }
  return tex(c);
});
export const kitchenTiles = () => memo('tile', () => {
  const [c, g] = cv(512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f1e3c2' : '#c9633a'; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = 'rgba(70,40,20,.55)'; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  return tex(c);
});
export const kitchenWall = () => memo('kwall', () => {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#f0dcab'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#2c8a5a'; g.fillRect(0, 150, 256, 106);
  g.fillStyle = '#f8f1d8'; g.fillRect(0, 140, 256, 12);
  g.strokeStyle = 'rgba(0,50,30,.5)'; g.lineWidth = 2;
  for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 152); g.lineTo(x, 256); g.stroke(); }
  for (let y = 152; y <= 256; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  return tex(c);
});

const ANK = ['#1b2a8f', '#f4b41a', '#c8102e', '#10894a', '#fff2d0', '#14122b'];
export const ankara = (i) => memo('ank' + i, () => {
  const [c, g] = cv(256, 256);
  const p = (k) => ANK[(k + i * 2) % ANK.length];
  const kind = i % 4;
  if (kind === 0) {
    for (let k = 0; k < 4; k++) { g.fillStyle = p(k); g.fillRect(k * 64, 0, 64, 256); for (let y = 32; y < 256; y += 64) disc(g, k * 64 + 32, y, 22, p(k + 2)), disc(g, k * 64 + 32, y, 10, p(k + 4)); }
  } else if (kind === 1) {
    g.fillStyle = p(0); g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = p(1 + ((x + y) % 3)); g.beginPath(); g.moveTo(x * 64 + 32, y * 64); g.lineTo(x * 64 + 64, y * 64 + 32); g.lineTo(x * 64 + 32, y * 64 + 64); g.lineTo(x * 64, y * 64 + 32); g.fill(); disc(g, x * 64 + 32, y * 64 + 32, 9, p(4)); }
  } else if (kind === 2) {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = p(y + x); g.fillRect(x * 128, y * 128, 128, 128); [58, 44, 30, 16].forEach((r2, k) => disc(g, x * 128 + 64, y * 128 + 64, r2, p(k + x * 2 + 1))); }
  } else {
    g.fillStyle = p(1); g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) { g.strokeStyle = p(y % 3 + 2); g.lineWidth = 16; g.beginPath(); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y * 36 + (x / 32 % 2 ? 6 : 26)); g.stroke(); }
  }
  return tex(c);
});

const SHOPS = [['ALHAJI & SONS', '#e9c46a', '#14122b'], ['JOY FABRICS', '#2a9d8f', '#fff2d0'], ['MAMA NKECHI BUKKA', '#e76f51', '#fff2d0'], ["GOD'S GRACE PHARMACY", '#f4f0d8', '#10894a'], ['FRESH YAM & PEPPER', '#f4a261', '#14122b'], ['OBI TAILORING', '#9bc1bc', '#c8102e'], ['ADEOLA PROVISIONS', '#f2d16b', '#7a1c1c'], ['IYA BOLA FOODS', '#e9967a', '#1b2a8f'], ['TOLU PHONE WORLD', '#7fc8d8', '#14122b'], ['EKO FRESH FISH', '#bfe3b4', '#0b4a7a'], ['AGBADA & LACE', '#d8b4e2', '#3a1a5a'], ['OJA OBA STORES', '#f4e285', '#8a1c2b']];
export const shopfront = (i) => memo('shop' + i, () => {
  const [name, wall, ink] = SHOPS[i % SHOPS.length];
  const [c, g] = cv(512, 384);
  g.fillStyle = wall; g.fillRect(0, 0, 512, 384);
  g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, 260, 512, 124);
  g.fillStyle = ink; g.fillRect(14, 16, 484, 78);
  g.fillStyle = wall; g.font = '900 44px "Arial Black","Liberation Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 44; while (g.measureText(name).width > 450 && fs > 18) { fs -= 2; g.font = `900 ${fs}px "Arial Black","Liberation Sans",sans-serif`; }
  g.fillText(name, 256, 56);
  g.fillStyle = '#6d6a6a'; g.fillRect(30, 130, 200, 254);
  g.strokeStyle = '#4a4848'; g.lineWidth = 4; for (let y = 140; y < 384; y += 16) { g.beginPath(); g.moveTo(30, y); g.lineTo(230, y); g.stroke(); }
  g.fillStyle = '#243040'; g.fillRect(280, 140, 190, 120); g.strokeStyle = ink; g.lineWidth = 8; g.strokeRect(280, 140, 190, 120);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(290, 150, 40, 100);
  return tex(c, 1, 1, false);
});
export function signTexture(lines, bg, fg, w = 512, h = 256, size = 80) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { let s = size; g.font = `900 ${s}px "Arial Black","Liberation Sans",sans-serif`; while (g.measureText(t).width > w - 50 && s > 14) { s -= 4; g.font = `900 ${s}px "Arial Black","Liberation Sans",sans-serif`; } g.fillText(t, w / 2, h * (i + 1) / (lines.length + 1)); });
  return tex(c, 1, 1, false);
}

export const danfoSide = () => memo('dside', () => {
  const [c, g] = cv(512, 192);
  g.fillStyle = '#f6c400'; g.fillRect(0, 0, 512, 192);
  g.fillStyle = '#26323c'; for (let k = 0; k < 6; k++) g.fillRect(14 + k * 82, 24, 70, 70);
  g.fillStyle = 'rgba(255,255,255,.3)'; for (let k = 0; k < 6; k++) g.fillRect(20 + k * 82, 30, 18, 58);
  g.fillStyle = '#111'; g.fillRect(0, 108, 512, 30);
  g.fillStyle = '#fff'; g.font = '900 24px "Arial Black","Liberation Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("MILE 12 EXPRESS · GOD'S TIME", 256, 124);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 150, 512, 42);
  return tex(c, 1, 1, false);
});
export const danfoFront = () => memo('dfront', () => {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#f6c400'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#26323c'; g.fillRect(24, 22, 208, 100); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(34, 30, 50, 84);
  g.fillStyle = '#111'; g.fillRect(0, 138, 256, 22);
  g.fillStyle = '#fff'; g.font = '900 20px "Arial Black",sans-serif'; g.textAlign = 'center'; g.fillText('OYINGBO', 128, 156);
  g.fillStyle = '#333'; g.fillRect(52, 176, 152, 44); g.strokeStyle = '#999'; g.lineWidth = 3; for (let x = 60; x < 204; x += 14) { g.beginPath(); g.moveTo(x, 176); g.lineTo(x, 220); g.stroke(); }
  disc(g, 30, 190, 16, '#fff8c0'); disc(g, 226, 190, 16, '#fff8c0'); disc(g, 30, 190, 8, '#ffd23a'); disc(g, 226, 190, 8, '#ffd23a');
  return tex(c, 1, 1, false);
});

export const wovenCage = () => memo('cage', () => {
  const [c, g] = cv(256, 256);
  g.lineCap = 'round';
  for (const s of [1, -1]) for (let k = -256; k < 512; k += 36) {
    g.strokeStyle = '#6a3f1c'; g.lineWidth = 12; g.beginPath(); g.moveTo(k, s > 0 ? 0 : 256); g.lineTo(k + 256, s > 0 ? 256 : 0); g.stroke();
    g.strokeStyle = '#b98547'; g.lineWidth = 5; g.beginPath(); g.moveTo(k, s > 0 ? 0 : 256); g.lineTo(k + 256, s > 0 ? 256 : 0); g.stroke();
  }
  return tex(c);
});
export const crateWood = () => memo('crate', () => {
  const [c, g] = cv(128, 128);
  g.fillStyle = '#c28a4a'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 4; y++) { g.fillStyle = y % 2 ? '#b27a3c' : '#cf9a58'; g.fillRect(4, y * 32 + 3, 120, 26); }
  g.strokeStyle = '#4a2a10'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
  return tex(c, 1, 1, false);
});
export const zinc = () => memo('zinc', () => {
  const [c, g] = cv(128, 128);
  g.fillStyle = '#9aa6a8'; g.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 16) { g.fillStyle = '#c4cfcf'; g.fillRect(x, 0, 6, 128); g.fillStyle = '#6a7778'; g.fillRect(x + 8, 0, 4, 128); }
  g.fillStyle = 'rgba(130,60,20,.35)'; g.fillRect(20, 50, 34, 60);
  return tex(c);
});

// Upright tail fan: rust, copper and cream bands; transparent outside the feathers.
export const tailFan = () => memo('fan', () => {
  const [c, g] = cv(512, 320);
  const cx = 256, cy = 316, N = 11;
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + (i - (N - 1) / 2) * 0.27;
    g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2);
    const L = 300 - Math.abs(i - 5) * 6;
    const grad = g.createLinearGradient(0, 0, 0, -L);
    grad.addColorStop(0, '#7a2a12'); grad.addColorStop(0.45, '#b4471f'); grad.addColorStop(0.7, '#d98a34'); grad.addColorStop(0.82, '#2a140a'); grad.addColorStop(0.88, '#f6e3b4'); grad.addColorStop(1, '#fff3d0');
    g.fillStyle = grad; g.strokeStyle = '#1b0f08'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(0, -L / 2 - 6, 30, L / 2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }
  return tex(c, 1, 1, false);
});
// Burlap: a visible over/under weave of slubby tan and khaki threads with dark gaps between them, tileable.
export const burlap = () => memo('burlap', () => {
  const [c, g] = cv(256, 256), r = mulberry32(77), N = 10, S = 256 / N;
  g.fillStyle = '#6a4a22'; g.fillRect(0, 0, 256, 256); // dark gaps show between threads
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const over = (i + j) % 2 === 0, hue = 36 + r() * 8, l = 52 + r() * 16 - (r() < 0.12 ? 14 : 0); // an occasional dark slub
    const x = i * S, y = j * S;
    g.fillStyle = `hsl(${hue},${42 + r() * 14}%,${l}%)`;
    if (over) g.fillRect(x + 1, y + 0.5, S - 2, S - 1); else g.fillRect(x + 0.5, y + 1, S - 1, S - 2); // horizontal thread over, vertical thread over
    g.fillStyle = `hsla(${hue},40%,${l + 14}%,0.55)`; // thread highlight
    if (over) g.fillRect(x + 2, y + S * 0.3, S - 4, 2); else g.fillRect(x + S * 0.3, y + 2, 2, S - 4);
    g.fillStyle = 'rgba(60,36,12,0.35)'; // shaded edge
    if (over) g.fillRect(x + 1, y + S - 2, S - 2, 1.5); else g.fillRect(x + S - 2, y + 1, 1.5, S - 2);
  }
  return tex(c, 1, 1);
});

export const flameTex = () => memo('flame', () => {
  const [c, g] = cv(128, 256);
  const gr = g.createRadialGradient(64, 170, 4, 64, 150, 100);
  gr.addColorStop(0, 'rgba(255,250,200,1)'); gr.addColorStop(0.35, 'rgba(255,190,40,.95)'); gr.addColorStop(0.7, 'rgba(230,70,10,.6)'); gr.addColorStop(1, 'rgba(200,30,0,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(120, 100, 128, 190, 64, 250); g.bezierCurveTo(0, 190, 8, 100, 64, 4); g.fill();
  return tex(c, 1, 1, false);
});
export const glowTex = () => memo('glow', () => {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return tex(c, 1, 1, false);
});
// Comic speech bubble with a big "?" (searching) or "!" (spotted): cream bubble, ink outline, coloured glyph.
export const bubbleTex = (ch, col) => memo('bub' + ch, () => {
  const [c, g] = cv(128, 128);
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#1b0f08'; g.fillStyle = '#fff6dc';
  g.beginPath(); g.ellipse(64, 54, 50, 44, 0, 0, Math.PI * 2); g.moveTo(40, 88); g.lineTo(34, 122); g.lineTo(70, 94); g.closePath(); g.stroke(); g.fill();
  g.font = '900 88px "Arial Black","Liberation Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 8; g.strokeStyle = '#1b0f08'; g.strokeText(ch, 64, 56); g.fillStyle = col; g.fillText(ch, 64, 56);
  return tex(c, 1, 1, false);
});
// Torch beam: bright at the lamp end, fading to nothing, soft edges (mapped along a cone's length).
export const beamTex = () => memo('beam', () => {
  const [c, g] = cv(64, 128);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, 'rgba(255,240,170,1)'); gr.addColorStop(0.6, 'rgba(255,220,120,.55)'); gr.addColorStop(1, 'rgba(255,200,90,.12)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
  return tex(c, 1, 1, false);
});
export const glintTex = () => memo('glint', () => {
  const [c, g] = cv(128, 128);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 0); g.lineTo(74, 54); g.lineTo(128, 64); g.lineTo(74, 74); g.lineTo(64, 128); g.lineTo(54, 74); g.lineTo(0, 64); g.lineTo(54, 54); g.fill();
  return tex(c, 1, 1, false);
});
export const skyTex = () => memo('sky', () => {
  const [c, g] = cv(8, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#c99a45'); gr.addColorStop(0.35, '#e7c77c'); gr.addColorStop(0.52, '#f6e3b0'); gr.addColorStop(0.58, '#f3dcaa'); gr.addColorStop(1, '#e0bf86');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
  return tex(c, 1, 1, false);
});
export const chromeTex = () => memo('chrome', () => {
  const [c, g] = cv(256, 64);
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#f5fbff'); gr.addColorStop(0.3, '#9fb2c0'); gr.addColorStop(0.5, '#e8f1f7'); gr.addColorStop(0.75, '#6b7e8c'); gr.addColorStop(1, '#ffffff');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
  return tex(c, 1, 1, false);
});

// Painted stall boards and hanging blade signs: invented Mile 12 trader names.
const BOARDS = [['MAMA TUNDE', 'PEPPER & TOMATO', '#c8102e', '#fff2d0'], ['IYA SIKIRU', 'FRESH YAM', '#1b2a8f', '#f4b41a'], ['BOLA GELE', 'HEAD-TIES', '#10894a', '#fff2d0'], ['OJO & SONS', 'GARRI · BEANS', '#f4b41a', '#14122b'], ['PAPA JIDE', 'ORANGES', '#e36414', '#fff2d0'], ['MAMA CHIOMA', 'PLANTAIN', '#7b2d8b', '#f6d23a'], ['EKO CRATES', 'WHOLESALE', '#14122b', '#f4b41a'], ['AUNTY FOLA', 'ANKARA', '#e9496b', '#fff2d0'], ['KOLA KING', 'ZOBO · KUNU', '#0f7a7a', '#fff2d0'], ['BABA SEUN', 'SMOKED FISH', '#8a4a22', '#f6e3b4']];
export const boardSign = (i) => memo('board' + (i % BOARDS.length), () => { const b = BOARDS[i % BOARDS.length]; return signTexture([b[0], b[1]], b[2], b[3], 512, 160, 62); });
const BLADES = [['PHONES', 'REPAIR'], ['BUKKA', 'OPEN'], ['TAILOR', 'FAST'], ['CHEMIST', '24 HRS'], ['LACE', 'ASO-EBI'], ['POS', 'CASH OUT'], ['BARBER', 'SALON'], ['PEPPER', 'FRESH']];
export const bladeSign = (i) => memo('blade' + (i % BLADES.length), () => signTexture(BLADES[i % BLADES.length], ['#c8102e', '#1b2a8f', '#10894a', '#14122b'][i % 4], '#fff2d0', 320, 256, 70));
