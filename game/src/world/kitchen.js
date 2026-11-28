// Stage 3: Baba Tunde's feast-prep kitchen, the back door, and the free courtyard beyond it.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows, glowMat } from '../core/toonKit.js';
import { kitchenTiles, kitchenWall, tiled, laterite, signTexture, glowTex, ankara } from './textureFactory.js';
import { createOven } from '../hazards/oven.js';
import { palm } from './farmyard.js';
import { addKitchenDecor } from './kitchenDecor.js';
import { FINISH, COURTYARD_END, BOSS_START } from '../core/config.js';
import { mulberry32 } from '../core/rng.js';

export function buildKitchen(scene) {
  const g = new THREE.Group(), r = mulberry32(13); scene.add(g);
  const z0 = 790, z1 = FINISH;
  const L = z1 - z0 + 12;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, L), new THREE.MeshLambertMaterial({ map: tiled(kitchenTiles(), 3, L / 5.3) }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -(z0 + z1) / 2 - 6); floor.receiveShadow = true; g.add(floor);
  const wmat = new THREE.MeshLambertMaterial({ map: tiled(kitchenWall(), L / 8, 1) });
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(L, 11), wmat); w.position.set(s * 8.2, 5.5, -(z0 + z1) / 2 - 6); w.rotation.y = -s * Math.PI / 2; g.add(w);
    // counters, shelves, pots along the wall
    for (let d = z0 + 6; d < z1 - 10; d += 9) {
      g.add(at(box(1.6, 1.3, 6, 0x9a6a3a, 0.05), s * 7.4, 0.65, -d));
      g.add(at(box(1.7, 0.1, 6.1, 0xe8d8b0), s * 7.4, 1.35, -d));
      g.add(at(cyl(0.6, 0.5, 0.8, 0x3a3a40, 0.04, 14), s * 7.4, 1.8, -d - 1.5)); g.add(at(cyl(0.5, 0.5, 0.05, 0xc2311a, 0, 14), s * 7.4, 2.22, -d - 1.5));
      g.add(at(box(0.5, 0.1, 5, 0x7a4a24), s * 7.9, 4.2, -d));
      for (let k = 0; k < 4; k++) g.add(at(cyl(0.35, 0.3, 0.6, [0xd0802f, 0x10894a, 0xc8102e, 0xf4b41a][k], 0.03, 10), s * 7.8, 4.6, -d + (k - 1.5) * 1.1));
      g.add(at(sph(0.5, 0xf4d03a, 0.03, 1, 0.7, 1), s * 7.4, 1.65, -d + 1.8)); // plantain
    }
    for (let d = z0 + 10; d < z1 - 6; d += 18) { // hanging ankara cloths and pans
      const c = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.6), new THREE.MeshLambertMaterial({ map: ankara(Math.floor(r() * 12)), side: THREE.DoubleSide })); c.position.set(s * 8.1, 7, -d); c.rotation.y = -s * Math.PI / 2; g.add(c);
    }
  }
  addKitchenDecor(g, z0, z1);
  // ceiling beams and swinging bulbs
  for (let d = z0; d < z1; d += 14) { g.add(at(box(16.6, 0.5, 0.5, 0x5a3a1a), 0, 10.4, -d)); const bulb = sph(0.3, 0xfff0b0); bulb.position.set(0, 9.2, -d); g.add(bulb); g.add(at(cyl(0.02, 0.02, 1.2, 0x222222, 0, 4), 0, 9.9, -d)); }
  // big chopping block (decor) right at the kitchen entrance
  const ovens = [];
  for (let d = z0 + 38, k = 0; d < z1 - 22; d += 41, k++) { const s = k % 2 ? 1 : -1; const o = createOven(s, s * 6.9, d, { decor: d > BOSS_START + 110 }); o.group.position.set(o.x, 0, -d); g.add(o.group); ovens.push(o); } // late-boss wall ovens only glow: the boss's own oven blasts and lunges own those lanes (a wall jet there could not be dodged)
  // back door with golden daylight
  const dz = -z1;
  g.add(at(box(5.5, 11, 1, 0xe0c88a, 0.04), -5.4 - 0.1, 5.5, dz), at(box(5.5, 11, 1, 0xe0c88a, 0.04), 5.5, 5.5, dz));
  g.add(at(box(5.4, 4.2, 1, 0xe0c88a, 0.04), 0, 8.9, dz));
  g.add(at(box(5.4, 0.4, 1.2, 0x5a3414, 0.03), 0, 6.7, dz)); for (const s of [-1, 1]) g.add(at(box(0.4, 7, 1.2, 0x5a3414, 0.03), s * 2.8, 3.5, dz));
  const light = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.6), new THREE.MeshBasicMaterial({ color: 0xffd860, fog: false, side: THREE.DoubleSide })); light.position.set(0, 3.4, dz - 0.1); g.add(light);
  const bloom = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), glowMat(0xffc850, 0.85, glowTex())); bloom.material.side = THREE.DoubleSide; bloom.position.set(0, 3.8, dz + 0.5); g.add(bloom);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.1), new THREE.MeshBasicMaterial({ map: signTexture(['ESCAPE!'], '#10894a', '#fff2d0', 800, 220, 150) })); sign.position.set(0, 8.2, dz + 0.55); g.add(sign);
  // free courtyard
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(90, COURTYARD_END - z1 + 80), new THREE.MeshLambertMaterial({ map: tiled(laterite(), 11, 14) }));
  yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.015, -(z1 + (COURTYARD_END - z1 + 80) / 2 - 1)); yard.receiveShadow = true; g.add(yard);
  for (const [x, d, h] of [[-9, z1 + 14, 9], [10, z1 + 22, 11], [-15, z1 + 36, 10], [16, z1 + 44, 9], [-6, z1 + 60, 12], [7, z1 + 70, 10]]) g.add(palm(x, d, h));
  const hut = box(8, 4, 6, 0xd8b078, 0.05); hut.position.set(-13, 2, -(z1 + 18)); g.add(hut);
  return { group: g, ovens };
}
