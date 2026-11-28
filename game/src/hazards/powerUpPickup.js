// The four collectable power-ups as glowing floating props: suya pepper, ankara cloth, puff-puff pile, zobo calabash.
import * as THREE from 'three';
import { box, sph, cyl, at, shadows } from '../core/toonKit.js';
import { ankara, glowTex, glintTex } from '../world/textureFactory.js';

function propFor(type) {
  const p = new THREE.Group();
  if (type === 'dash') { // red suya pepper on a skewer
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.0, 10), new THREE.MeshLambertMaterial({ color: 0xe0321a })); c.rotation.z = Math.PI; p.add(c);
    p.add(at(sph(0.28, 0xe0321a, 0.03, 1, 0.8, 1), 0, 0.42, 0)); p.add(at(cyl(0.05, 0.05, 0.3, 0x2f8a2a, 0, 6), 0, 0.72, 0));
    p.add(at(cyl(0.025, 0.025, 1.7, 0xd8b070, 0, 6), 0, 0, 0));
  } else if (type === 'disguise') { // folded ankara cloth
    const m = new THREE.MeshLambertMaterial({ map: ankara(4) }); const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.75), m); p.add(b);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.65), new THREE.MeshLambertMaterial({ map: ankara(9) })); b2.position.y = 0.26; b2.rotation.y = 0.5; p.add(b2);
    p.add(at(sph(0.32, 0xc8102e, 0.03, 1.3, 0.6, 1), 0, 0.62, 0)); // gele knot on top
  } else if (type === 'decoy') { // puff-puff pile
    for (let i = 0; i < 7; i++) p.add(at(sph(0.26, i % 2 ? 0xd88a2a : 0xe8a83a, 0.03), Math.cos(i * 1.1) * 0.34, (i % 3) * 0.22 - 0.15, Math.sin(i * 1.1) * 0.34));
  } else { // zobo calabash
    p.add(at(sph(0.42, 0x8a1c3a, 0.04, 1, 1.1, 1), 0, 0, 0)); p.add(at(sph(0.26, 0x8a1c3a, 0.04), 0, 0.55, 0)); p.add(at(cyl(0.12, 0.2, 0.18, 0xd8b070, 0.02, 10), 0, 0.82, 0));
    p.add(at(sph(0.12, 0xff5a8a), 0.22, 0.1, 0.38));
  }
  return p;
}
const GLOW = { dash: 0xff6a2a, disguise: 0x4a8aff, decoy: 0xffd060, zobo: 0xff4a90 };

export function createPowerUp(type, x, d) {
  const g = new THREE.Group(), spin = new THREE.Group();
  spin.add(propFor(type)); spin.position.y = 1.5; g.add(spin);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: GLOW[type], transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(3.0, 3.0, 1); halo.position.y = 1.5; g.add(halo);
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(0.9, 0.9, 1); s.position.set(Math.cos(i * 2.1) * 0.9, 1.5 + Math.sin(i * 2.1) * 0.7, 0.2); g.add(s); }
  shadows(g, false, false);
  return { kind: 'item', item: type, x, d, group: g, pickup: true, spin, boxes: () => [], update(dt) { spin.position.y = 1.5 + Math.sin(performance.now() * 0.004 + x) * 0.15; } };
}
