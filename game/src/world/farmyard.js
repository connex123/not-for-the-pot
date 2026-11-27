// Stage 1: the poultry pen at the edge of Mile 12 market: laterite yard, woven cages, zinc sheds, palms, fence, trough.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows, instanced } from '../core/toonKit.js';
import { laterite, tiled, wovenCage, zinc, signTexture } from './textureFactory.js';
import { mulberry32 } from '../core/rng.js';

export function palm(x, d, h = 9) {
  const g = new THREE.Group();
  const t = cyl(0.3, 0.5, h, 0x7a5430, 0.04, 8); t.position.y = h / 2; t.rotation.z = 0.06; g.add(t);
  for (let i = 0; i < 9; i++) {
    const f = sph(1, 0x2f7d3a, 0, 0.18, 0.05, 2.6); const a = (i / 9) * Math.PI * 2;
    f.position.set(Math.cos(a) * 1.7, h + 0.1, Math.sin(a) * 1.7); f.rotation.y = -a; f.rotation.z = -0.35; g.add(f);
  }
  g.position.set(x, 0, -d); return g;
}
function cage(x, d, face, r) {
  const g = new THREE.Group();
  const w = new THREE.MeshLambertMaterial({ map: wovenCage(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
  g.add(at(box(3.2, 1.5, 3.2, 0x2a1a10), 0, 1.0, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 3.6), w), 0, 1.0, 0));
  g.add(at(box(3.8, 0.2, 3.8, 0x6a4a28, 0.03), 0, 0.1, 0));
  g.add(at(box(3.8, 0.15, 3.8, 0x6a4a28, 0.03), 0, 1.98, 0));
  const hen = sph(0.45, r() > 0.5 ? 0xf5ead2 : 0x9a4a22, 0.03, 1, 0.9, 1.2); hen.position.set((r() - .5) * 1.4, 0.55, (r() - .5) * 1.4); g.add(hen);
  g.add(at(sph(0.14, 0xd3202b), hen.position.x, 1.0, hen.position.z - 0.45));
  g.position.set(x, 0, -d); g.rotation.y = face * 0.0; return g;
}

export function buildFarmyard(scene) {
  const g = new THREE.Group(), r = mulberry32(5); scene.add(g);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 340), new THREE.MeshLambertMaterial({ map: tiled(laterite(), 11, 42) }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -(130 - 10)); ground.receiveShadow = true; g.add(ground);
  // fence rails and posts
  for (const s of [-1, 1]) {
    for (const y of [0.7, 1.4]) g.add(at(box(0.18, 0.16, 270, 0x7a4a24), s * 6.6, y, -120));
    const posts = []; for (let d = 0; d < 260; d += 3.2) posts.push([s * 6.6, 0.9, -d]);
    g.add(instanced(new THREE.BoxGeometry(0.3, 1.8, 0.3), lam(0x5a3414), posts));
  }
  for (let d = 12; d < 255; d += 13) for (const s of [-1, 1]) {
    if (r() < 0.2) continue;
    const c = cage(s * 10.2, d + r() * 3, s, r); g.add(c);
    if (r() < 0.6) { const up = cage(s * 10.2, c.position.z * -1, s, r); up.position.y = 2.1; g.add(up); }
  }
  for (const s of [-1, 1]) for (let d = 30; d < 250; d += 60) {
    const sh = new THREE.Group(); sh.position.set(s * 15.5, 0, -(d + r() * 10));
    sh.add(at(box(7, 3.2, 5, 0xc8a070, 0.05), 0, 1.6, 0));
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 6), new THREE.MeshLambertMaterial({ map: tiled(zinc(), 4, 3) })); roof.position.y = 3.4; roof.rotation.z = s * 0.15; sh.add(roof);
    g.add(shadows(sh, true, false));
  }
  for (let d = 10; d < 260; d += 38) for (const s of [-1, 1]) g.add(palm(s * (19 + r() * 6), d + r() * 10, 8 + r() * 4));
  // sacks and hay near the fence
  for (let d = 18; d < 250; d += 21) { const s = r() > 0.5 ? 1 : -1; g.add(at(sph(0.8, 0xa88a52, 0.04, 1, 0.9, 0.8), s * 7.4, 0.7, -d)); g.add(at(sph(0.7, 0xe0b84a, 0.03, 1.5, 0.6, 1.2), -s * 7.6, 0.4, -d - 6)); }
  // painted sign at the start
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshBasicMaterial({ map: signTexture(['XMAS TURKEY!', 'FRESH · N95,000'], '#c8102e', '#fff2d0', 512, 256, 72) }));
  sign.position.set(-8.6, 3.4, -14); sign.rotation.y = 0.8; g.add(sign);
  g.add(at(cyl(0.12, 0.12, 4, 0x5a3414, 0, 8), -10.8, 2, -12.6), at(cyl(0.12, 0.12, 4, 0x5a3414, 0, 8), -6.4, 2, -15.4));
  // broken pen gate at the start
  const gate = box(3.4, 1.6, 0.14, 0x7a4a24, 0.04); gate.position.set(-3.5, 0.5, 1.5); gate.rotation.set(0.1, 0.5, 0.9); g.add(gate);
  g.add(at(box(14, 3.2, 0.5, 0x8a5a30, 0.05), 0, 1.6, 7)); // pen back wall
  return g;
}
