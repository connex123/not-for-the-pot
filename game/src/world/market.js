// Stage 2: the Mile 12 market gauntlet: ankara-awning stalls, mama-put ovens, painted shopfronts, bunting, gantry.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { concrete, tiled, ankara, shopfront, signTexture } from './textureFactory.js';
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
  if (i % 2 === 0) { // seller in a gele
    g.add(at(cyl(0.38, 0.5, 1.4, new THREE.MeshLambertMaterial({ map: ankara((i + 7) % 12) }), 0.03, 12), 0.2, 1.4, -0.6));
    g.add(at(sph(0.3, 0x5a331f, 0.03), 0.2, 2.35, -0.6)); g.add(at(sph(0.38, [0xc8102e, 0xf4b41a, 0x10894a][i % 3], 0.03, 1.2, 0.7, 1), 0.2, 2.7, -0.6));
  }
  return shadows(g, true, false);
}

export function buildMarket(scene) {
  const g = new THREE.Group(), r = mulberry32(9), ovens = []; scene.add(g);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 560), new THREE.MeshLambertMaterial({ map: tiled(concrete(), 12, 70) }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.01, -(530)); ground.receiveShadow = true; g.add(ground);
  let i = 0;
  for (let d = 272; d < 800; d += 6.2) for (const s of [-1, 1]) {
    const st = stall(r, i++); st.position.set(s * 8.3, 0, -d - r() * 0.8); st.rotation.y = -s * Math.PI / 2; g.add(st);
    if (i % 9 === 0) { const o = createOven(s, s * 11.1, d + 1, { decor: true }); o.group.position.set(o.x, 0, -d - 1); g.add(o.group); ovens.push(o); }
  }
  for (let d = 268, k = 0; d < 800; d += 11, k++) for (const s of [-1, 1]) {
    const h = 9 + r() * 9, w = 10.5;
    const b = box(w, h, 10, 0xe8d4a8, 0.05); b.position.set(s * 17, h / 2, -d); g.add(b);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.75), new THREE.MeshLambertMaterial({ map: shopfront(k + (s > 0 ? 3 : 0)) })); f.position.set(s * 11.7, w * 0.375, -d); f.rotation.y = -s * Math.PI / 2; g.add(f);
    if (k % 3 === 0) g.add(at(box(4, 3, 3, 0x2a9d8f, 0.04), s * 14, h + 1.5, -d)); // rooftop tank
  }
  // bunting across the street
  for (let d = 290; d < 800; d += 28) {
    const geo = new THREE.BufferGeometry(), pos = [], col = [], C = [[0.78, 0.06, 0.18], [0.96, 0.7, 0.1], [0.06, 0.54, 0.29], [0.1, 0.16, 0.56], [1, 0.95, 0.8]];
    const n = 16, w = 22;
    for (let k = 0; k < n; k++) { const x0 = -w / 2 + (k / n) * w, x1 = x0 + w / n * 0.9, sag = (x) => 6.8 - 0.8 * (1 - (x / (w / 2)) ** 2); pos.push(x0, sag(x0), 0, x1, sag(x1), 0, (x0 + x1) / 2, sag(x0) - 1.2, 0); const c = C[k % 5]; for (let q = 0; q < 3; q++) col.push(...c); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.z = -d; g.add(m);
  }
  // overhead gantry sign at the market gate
  const gz = -264;
  for (const s of [-1, 1]) g.add(at(box(0.8, 8.5, 0.8, 0xb4471f, 0.05), s * 7.6, 4.25, gz));
  g.add(at(box(16.4, 1.0, 0.9, 0xb4471f, 0.05), 0, 8.6, gz));
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.4), new THREE.MeshBasicMaterial({ map: signTexture(['MILE 12 MARKET', 'YAM · PEPPER · TURKEY'], '#1b2a8f', '#f4b41a', 640, 220, 84), side: THREE.DoubleSide })); banner.position.set(0, 10.6, gz); g.add(banner);
  for (let d = 300; d < 800; d += 90) for (const s of [-1, 1]) g.add(palm(s * 25, d, 11));
  return { group: g, ovens };
}
