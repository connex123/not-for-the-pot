// Stage 2: the Mile 12 market gauntlet: ankara-awning stalls, mama-put ovens, painted shopfronts, bunting, gantry.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { concrete, tiled, ankara, shopfront, signTexture, boardSign, bladeSign } from './textureFactory.js';
import { createCrowd, createParts, part, matAt, person, okadaParts, danfoParts, SKIN, ANK } from './crowd.js';
import { createOven } from '../hazards/oven.js';
import { palm } from './farmyard.js';
import { mulberry32 } from '../core/rng.js';

function stall(r, i) {
  const g = new THREE.Group(); // front faces +z locally
  g.add(at(box(4.2, 0.9, 1.4, 0x7a4a24, 0.04), 0, 0.45, 0.2));
  const goods = [0xd2321a, 0xf29a1a, 0x3f8a3a, 0xf6d23a, 0x8a4a22];
  for (let k = 0; k < 6; k++) g.add(at(sph(0.28 + r() * 0.1, goods[(k + i) % 5], 0.03), -1.6 + k * 0.64, 1.1, 0.2 + (k % 2) * 0.2));
  for (const s of [-1, 1]) g.add(at(cyl(0.09, 0.09, 3.3, 0x4a2a10, 0.02, 8), s * 2.2, 1.65, 1.5));
  const m = new THREE.MeshLambertMaterial({ map: ankara(i % 12), side: THREE.DoubleSide });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 3.4), m); awn.position.set(0, 3.5, 0.2); awn.rotation.x = -0.18; g.add(awn);
  const val = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.7, 0.1), new THREE.MeshLambertMaterial({ map: ankara((i + 5) % 12) })); val.position.set(0, 3.0, 1.95); g.add(val);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.6), new THREE.MeshLambertMaterial({ map: boardSign(i * 3 + 1) })); bd.position.set(0, 3.0, 2.01); g.add(bd); // painted stall board
  if (i % 2 === 0) { // seller in a gele
    g.add(at(cyl(0.38, 0.5, 1.4, new THREE.MeshLambertMaterial({ map: ankara((i + 7) % 12) }), 0.03, 12), 0.2, 1.4, -0.6));
    g.add(at(sph(0.3, 0x5a331f, 0.03), 0.2, 2.35, -0.6)); g.add(at(sph(0.38, [0xc8102e, 0xf4b41a, 0x10894a][i % 3], 0.03, 1.2, 0.7, 1), 0.2, 2.7, -0.6));
  }
  return shadows(g, true, false);
}

const BLOCKED = [[-1, 452, 468], [1, 324, 336], [-1, 292, 300]]; // keep street life out of the staged hazards in the screenshots
const GOODS = [0xd2321a, 0xf29a1a, 0x3f8a3a, 0xf6d23a, 0x8a4a22];
const blocked = (s, d) => BLOCKED.some((b) => b[0] === s && d > b[1] && d < b[2]);

// Crates, basins of goods and hanging produce for a stall, plus the people around it (seeded, merged).
function stallLife(crowd, rc, s, d0, i) {
  const P = crowd.at(d0), M = matAt(s * 8.3, 0, -d0, -s * Math.PI / 2);
  const local = (lx, ly, lz, yaw = 0, sc = 1) => M.clone().multiply(matAt(lx, ly, lz, yaw, sc));
  for (const sx of [-1, 1]) { part(P, M, 'box', [sx * 2.8, 0.3, 0.5], [0.7, 0.6, 0.7], null, 0xc28a4a, 0.03); if (rc() < 0.6) part(P, M, 'box', [sx * 2.8, 0.85, 0.5], [0.6, 0.5, 0.6], null, 0xb27a3c, 0.03); }
  for (let k = 0; k < 3; k++) {
    const bx = -1.4 + k * 1.4; part(P, M, 'cyl', [bx, 1.0, 0.7], [0.36, 0.14, 0.36], null, k % 2 ? 0xb9c4c9 : 0xd9a441, 0.025);
    for (let q = 0; q < 4; q++) part(P, M, 'sph', [bx + (q % 2 - 0.5) * 0.28, 1.2 + (q > 1 ? 0.12 : 0), 0.7 + (q > 1 ? 0.0 : 0.1) - 0.05], [0.14, 0.14, 0.14], null, GOODS[(i + k + q) % 5], 0);
  }
  for (let k = 0; k < 6; k++) { const hx = -2 + k * 0.8; part(P, M, 'cyl', [hx, 3.1, 1.3], [0.015, 0.4, 0.015], null, 0x4a2a10, 0); part(P, M, 'sph', [hx, 2.78, 1.3], [0.16, 0.2, 0.16], null, GOODS[(i + k) % 5], 0); }
  const sk = SKIN[Math.floor(rc() * SKIN.length)], pal = ANK[Math.floor(rc() * ANK.length)];
  person(P, local(-1.2, 0, -0.95, 0, 1.12), { kind: 'trader', skin: sk, pal, female: rc() < 0.7, i }); // trader behind the table
  if (rc() < 0.45) person(P, local(1.5, 0, -0.95, 0, 1.12), { kind: 'trader', skin: SKIN[Math.floor(rc() * 5)], pal: ANK[Math.floor(rc() * ANK.length)], female: true, i });
}
function streetLife(crowd, rc, s, d0, i) {
  const place = (x, d, yaw, o, sc = 1.12) => { if (blocked(s, d)) return; person(crowd.at(d), matAt(x, 0, -d, yaw, sc), { skin: SKIN[Math.floor(rc() * SKIN.length)], pal: ANK[Math.floor(rc() * ANK.length)], female: rc() < 0.55, phase: rc() * 6.28, i, ...o }); };
  place(s * (5.6 + rc() * 1.0), d0 + (rc() - 0.5) * 3, s * Math.PI / 2 + (rc() - 0.5) * 0.5, { kind: 'browse' }); // browsing the stall
  if (rc() < 0.6) place(s * (5.5 + rc() * 1.0), d0 + (rc() - 0.5) * 3, s * Math.PI / 2 + (rc() - 0.5) * 0.7, { kind: 'browse' });
  for (let k = 0; k < 2; k++) if (rc() < 0.7) place(s * (4.9 + rc() * 0.7), d0 + (rc() - 0.5) * 5, rc() < 0.5 ? 0 : Math.PI, { kind: 'walk', bag: rc() < 0.4 ? GOODS[Math.floor(rc() * 5)] : 0 }); // strolling shoppers
  if (rc() < 0.4) place(s * (4.9 + rc() * 0.6), d0 + (rc() - 0.5) * 5, rc() < 0.5 ? 0 : Math.PI, { kind: 'hawker' }); // basin on the head
}
function bayLife(crowd, rc, s, d0, i) {
  const P = crowd.at(d0), yaw = rc() < 0.5 ? 0 : Math.PI, M = matAt(s * 8.0, 0, -d0, yaw, 0.85);
  danfoParts(P, M, { v: i });
  person(P, M.clone().multiply(matAt(0.9, 0.82, -3.95, Math.PI, 1.3)), { kind: 'conductor', skin: SKIN[i % 5], pal: [0xf6c400, 0xf6c400, 0xf6c400] });
  for (let k = 0; k < 2; k++) okadaParts(P, matAt(s * (6.1 + rc() * 0.3), 0, -d0 + (k ? 3.2 : -2.6) + (rc() - 0.5), rc() < 0.5 ? 0.15 : Math.PI - 0.15, 1.1), { body: [0xc8102e, 0x1b2a8f, 0x10894a, 0x222222][(i + k) % 4], shirt: ANK[(i + k * 3) % ANK.length][0], helmet: [0xf5a31a, 0xffffff, 0xc8102e][(i + k) % 3], skin: SKIN[(i + k) % 5] });
}

// A street section of stalls, bays, shopfronts and bunting between two distances. Defaults give the Mile 12 market (stage 2);
// the Oshodi and Balogun stages reuse it with more danfo bays, no ground slab and no gantry.
export function buildMarket(scene, seed = 1, o = {}) {
  const { from = 272, to = 480, bayMod = 9, gantry = true, ground: withGround = true, ovenEvery = 9 } = o;
  const g = new THREE.Group(), r = mulberry32(9), ovens = []; scene.add(g);
  const rc = mulberry32(seed * 7919 + 4242), crowd = createCrowd(g);
  if (withGround) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 560), new THREE.MeshLambertMaterial({ map: tiled(concrete(), 12, 70) }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.01, -(530)); ground.receiveShadow = true; g.add(ground);
  }
  let i = 0;
  let bayN = 0;
  for (let d = from; d < to; d += 6.2) for (const s of [-1, 1]) {
    const si = i++, sd = d + r() * 0.8;
    if (Math.floor(d / 6.2 + (s > 0 ? 3 : 0)) % bayMod === (bayMod === 9 ? 4 : 1)) { bayLife(crowd, rc, s, d, bayN++); streetLife(crowd, rc, s, d, si); continue; } // parking bay: danfo + okadas instead of a stall
    const st = stall(r, si); st.position.set(s * 8.3, 0, -sd); st.rotation.y = -s * Math.PI / 2; g.add(st);
    stallLife(crowd, rc, s, sd, si); streetLife(crowd, rc, s, d, si);
    if (ovenEvery && si % ovenEvery === 0) { const o = createOven(s, s * 11.1, d + 1, { decor: true }); o.group.position.set(o.x, 0, -d - 1); g.add(o.group); ovens.push(o); }
  }
  for (let d = from - 4, k = 0; d < to; d += 11, k++) for (const s of [-1, 1]) {
    const h = 9 + r() * 9, w = 10.5;
    const b = box(w, h, 10, 0xe8d4a8, 0.05); b.position.set(s * 17, h / 2, -d); g.add(b);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.75), new THREE.MeshLambertMaterial({ map: shopfront(k + (s > 0 ? 3 : 0)) })); f.position.set(s * 11.7, w * 0.375, -d); f.rotation.y = -s * Math.PI / 2; g.add(f);
    if (k % 3 === 0) g.add(at(box(4, 3, 3, 0x2a9d8f, 0.04), s * 14, h + 1.5, -d)); // rooftop tank
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), new THREE.MeshLambertMaterial({ map: bladeSign(k + (s > 0 ? 3 : 0)), side: THREE.DoubleSide })); bl.position.set(s * 10.6, 4.4 + (k % 3) * 0.6, -d + 3.2); g.add(bl); // hanging blade sign
  }
  // bunting across the street
  for (let d = from + 18; d < to; d += 28) {
    const geo = new THREE.BufferGeometry(), pos = [], col = [], C = [[0.78, 0.06, 0.18], [0.96, 0.7, 0.1], [0.06, 0.54, 0.29], [0.1, 0.16, 0.56], [1, 0.95, 0.8]];
    const n = 16, w = 22;
    for (let k = 0; k < n; k++) { const x0 = -w / 2 + (k / n) * w, x1 = x0 + w / n * 0.9, sag = (x) => 6.8 - 0.8 * (1 - (x / (w / 2)) ** 2); pos.push(x0, sag(x0), 0, x1, sag(x1), 0, (x0 + x1) / 2, sag(x0) - 1.2, 0); const c = C[k % 5]; for (let q = 0; q < 3; q++) col.push(...c); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.z = -d; g.add(m);
  }
  // overhead gantry sign at the market gate
  const gz = -264;
  if (gantry) {
  for (const s of [-1, 1]) g.add(at(box(0.8, 8.5, 0.8, 0xb4471f, 0.05), s * 7.6, 4.25, gz));
  g.add(at(box(16.4, 1.0, 0.9, 0xb4471f, 0.05), 0, 8.6, gz));
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.4), new THREE.MeshBasicMaterial({ map: signTexture(['MILE 12 MARKET', 'YAM · PEPPER · TURKEY'], '#1b2a8f', '#f4b41a', 640, 220, 84), side: THREE.DoubleSide })); banner.position.set(0, 10.6, gz); g.add(banner);
  }
  for (let d = from + 28; d < to; d += 90) for (const s of [-1, 1]) g.add(palm(s * 25, d, 11));
  crowd.finish();
  return { group: g, ovens };
}
