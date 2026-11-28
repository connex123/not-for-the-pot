// Ground obstacles: crates, basins, troughs, stew pots, chopping blocks, clotheslines, spilled grain,
// maize cobs (pickups) and ankara-bale hiding spots. Each factory returns a hazard record for the runner.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows, glowMat } from '../core/toonKit.js';
import { crateWood, ankara, glowTex } from '../world/textureFactory.js';

const rec = (kind, x, d, group, boxes, extra = {}) => ({ kind, x, d, group, boxes: () => boxes.map((b) => ({ ...b, x: x + (b.dx || 0), d: d + (b.dd || 0) })), update() {}, ...extra });
const B = (hw, hd, y0, y1) => ({ hw, hd, y0, y1 });

export function crate(x, d, tall = false) {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ map: crateWood() });
  const n = tall ? 2 : 1;
  for (let i = 0; i < n; i++) { const c = box(1.8, 1.1, 1.8, m, 0.05); c.position.y = 0.55 + i * 1.1; c.rotation.y = i * 0.3; g.add(c); }
  if (!tall) { const hen = sph(0.35, 0xf5ead2, 0.03, 1, 0.9, 1.2); hen.position.set(0.1, 1.35, 0); g.add(hen); g.add(at(sph(0.12, 0xd3202b), 0.1, 1.72, -0.28)); }
  shadows(g);
  return rec(tall ? 'crateStack' : 'crate', x, d, g, [B(0.95, 0.95, 0, tall ? 2.2 : 1.1)], { warn: 'jump' });
}
export function basin(x, d) {
  const g = new THREE.Group();
  g.add(at(cyl(0.95, 0.65, 0.55, 0x2f6fb0, 0.05, 20), 0, 0.28, 0));
  g.add(at(cyl(0.8, 0.8, 0.04, 0x8fd3ee, 0, 20), 0, 0.5, 0));
  g.add(at(sph(0.3, 0xffffff, 0.02, 1.4, 0.5, 1), 0.2, 0.62, 0.1));
  shadows(g);
  return rec('basin', x, d, g, [B(0.95, 0.95, 0, 0.6)]);
}
export function trough(x, d) {
  const g = new THREE.Group();
  g.add(at(box(3.6, 0.9, 1.3, 0x7a4a24, 0.05), 0, 0.45, 0));
  g.add(at(box(3.2, 0.05, 0.9, 0x6fb6d8), 0, 0.88, 0));
  shadows(g);
  return rec('trough', x, d, g, [B(1.8, 0.7, 0, 0.9)]);
}
export function pot(x, d) {
  const g = new THREE.Group();
  g.add(at(cyl(0.9, 0.75, 1.0, 0x3a3a40, 0.05, 20), 0, 0.5, 0));
  g.add(at(cyl(0.78, 0.78, 0.05, 0xc2311a, 0, 20), 0, 0.98, 0));
  g.add(at(sph(0.2, 0xffd23a, 0, 1, 0.4, 1), 0.2, 1.02, 0.1));
  const steam = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff6e0, transparent: true, opacity: 0.45, depthWrite: false })); steam.scale.set(1.6, 1.6, 1); steam.position.y = 1.7; g.add(steam);
  shadows(g);
  return rec('pot', x, d, g, [B(0.95, 0.95, 0, 1.0)]);
}
export function chopBlock(x, d) {
  const g = new THREE.Group();
  g.add(at(cyl(1.0, 1.1, 1.1, 0xa8743a, 0.05, 20), 0, 0.55, 0));
  g.add(at(cyl(0.92, 0.92, 0.04, 0xd29a5a, 0, 20), 0, 1.1, 0));
  const bl = box(0.12, 0.9, 1.5, 0xe8f0f5, 0.03); bl.position.set(0, 1.6, 0.2); bl.rotation.z = 0.15; g.add(bl);
  shadows(g);
  return rec('block', x, d, g, [B(1.05, 1.05, 0, 1.15)]);
}
export function clothesline(x, d) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(at(cyl(0.1, 0.12, 3.4, 0x5a3a1a, 0.03, 8), s * 2.5, 1.7, 0));
  g.add(at(box(5.0, 0.05, 0.05, 0x222222), 0, 3.25, 0));
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.1), new THREE.MeshLambertMaterial({ map: ankara(i * 2 + 1), side: THREE.DoubleSide }));
    c.position.set(-1.6 + i * 1.6, 2.15, 0); c.rotation.y = 0.15 * (i - 1); g.add(c);
  }
  shadows(g);
  return rec('clothes', x, d, g, [B(2.3, 0.3, 1.1, 3.3)], { warn: 'duck' });
}
export function grain(x, d) {
  const g = new THREE.Group();
  const p = sph(1.2, 0xe8b72a, 0.03, 1.5, 0.35, 1.1); p.position.y = 0.2; g.add(p);
  for (let i = 0; i < 18; i++) g.add(at(sph(0.08, 0xf5cf4a, 0, 1, 0.6, 1), Math.cos(i * 2.4) * (1.5 + (i % 4) * 0.35), 0.06, Math.sin(i * 2.4) * (1.1 + (i % 3) * 0.3)));
  return rec('grain', x, d, g, [{ ...B(1.8, 1.3, 0, 0.4), slow: true }]);
}
export function cob(x, d) {
  const g = new THREE.Group();
  const c = new THREE.Group();
  c.add(sph(0.22, 0xffcc22, 0.03, 0.8, 1.7, 0.8)); c.add(at(sph(0.2, 0x4aa04a, 0.02, 0.6, 1.1, 0.6), 0, -0.25, 0));
  c.rotation.z = 0.5; g.add(c); g.position.y = 1.0;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffe066, transparent: true, opacity: 0.6, depthWrite: false })); halo.scale.set(1.5, 1.5, 1); g.add(halo);
  return rec('cob', x, d, g, [], { pickup: true, spin: c });
}
export function hideSpot(x, d) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.8, 1.2), new THREE.MeshLambertMaterial({ map: ankara(i + 3) })); b.position.set(-1.9 + i * 1.3, 0.4 + (i % 2) * 0.8, (i % 2) * 0.3); g.add(b); }
  g.add(at(cyl(0.06, 0.06, 3, 0x5a3a1a, 0, 6), -2.4, 1.5, 0.8)); g.add(at(cyl(0.06, 0.06, 3, 0x5a3a1a, 0, 6), 2.4, 1.5, 0.8));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 0.9, 4), new THREE.MeshLambertMaterial({ map: ankara(5), side: THREE.DoubleSide })); roof.position.set(0, 3.2, 0.5); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.7; g.add(roof);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.3, 28), glowMat(0xffe066, 0.8)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  shadows(g);
  return rec('hide', x, d, g, [], { zone: true });
}

// Stage 1 hiding spot: a giant woven basket with a straw lid; crouch inside the ring to hide, like the ankara canopy later on.
export function hideBasket(x, d) {
  const g = new THREE.Group();
  const weave = new THREE.MeshLambertMaterial({ map: crateWood(), color: 0xe8c070 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.9, 1.5, 14, 1, true), weave); b.material.side = THREE.DoubleSide; b.position.set(s * 1.6, 0.75, 0); g.add(b); g.add(at(cyl(1.2, 1.2, 0.12, 0xb88a3a, 0.02, 14), s * 1.6, 1.5, 0)); g.add(at(sph(0.3, 0xe0b84a, 0.03, 1, 0.6, 1), s * 1.6, 1.7, 0)); }
  g.add(at(box(4.4, 0.2, 1.8, 0x7a4a24, 0.03), 0, 2.6, 0.2)); // plank roof so the hide zone reads at a glance
  for (const s of [-1, 1]) g.add(at(cyl(0.07, 0.07, 2.6, 0x5a3a1a, 0, 6), s * 2.3, 1.3, 0.8));
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.3, 28), glowMat(0xffe066, 0.8)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  shadows(g);
  return rec('hide', x, d, g, [], { zone: true, style: 'basket' });
}
