// Stage 4: Balogun Christmas Lane: ankara-awning stalls hung with bolts of cloth, strings of Christmas lights across the lane,
// a Father Christmas stall and a "BALOGUN XMAS SALE" gantry.
import * as THREE from 'three';
import { box, sph, cyl, at } from '../core/toonKit.js';
import { ankara, signTexture } from './textureFactory.js';
import { buildMarket } from './market.js';
import { STAGES } from '../core/config.js';
import { mulberry32 } from '../core/rng.js';

const BULBS = [0xff3a3a, 0xffd23a, 0x3aff7a, 0x4a9aff, 0xffffff];
function fatherChristmasStall(x, d) {
  const g = new THREE.Group(); g.position.set(x, 0, -d); g.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
  g.add(at(box(4.4, 1.0, 1.6, 0xb8281e, 0.05), 0, 0.5, 0)); g.add(at(box(4.6, 0.12, 1.8, 0xffffff), 0, 1.06, 0));
  for (const sx of [-1, 1]) g.add(at(cyl(0.09, 0.09, 3.6, 0xffffff, 0.02, 8), sx * 2.2, 1.8, 0.7));
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5, 0.18, 2.8), new THREE.MeshLambertMaterial({ color: 0xc8102e })); roof.position.set(0, 3.7, 0.3); roof.rotation.x = -0.15; g.add(roof);
  g.add(at(box(5, 0.5, 0.2, 0xffffff), 0, 3.45, 1.7));
  const baba = new THREE.Group(); baba.position.set(0, 0, -0.7); g.add(baba); // Father Christmas, Lagos style: ankara waistcoat under the red coat
  baba.add(at(cyl(0.5, 0.65, 1.5, 0xc8102e, 0.04, 14), 0, 1.3, 0)); baba.add(at(box(1.3, 0.2, 0.7, 0x111111), 0, 1.05, 0.02));
  baba.add(at(sph(0.38, 0x5a331f, 0.04), 0, 2.3, 0)); baba.add(at(sph(0.34, 0xffffff, 0.04, 1.2, 0.8, 0.9), 0, 2.08, 0.18));
  baba.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 12), new THREE.MeshLambertMaterial({ color: 0xc8102e })), 0, 2.85, 0)); baba.add(at(sph(0.14, 0xffffff), 0, 3.3, 0));
  for (let i = 0; i < 5; i++) g.add(at(box(0.5, 0.5, 0.5, [0xc8102e, 0x10894a, 0xf2b84b, 0x1b2a8f, 0xffffff][i], 0.03), -1.6 + i * 0.8, 1.35, 0.35)); // gift boxes
  return g;
}
export function buildBalogunLane(scene, seed = 1) {
  const { from, to } = STAGES[3], r = mulberry32(seed * 17 + 3);
  const lane = buildMarket(scene, seed + 202, { from: from + 6, to, bayMod: 99, gantry: false, ground: false, ovenEvery: 0 });
  const g = new THREE.Group(); scene.add(g);
  // light strings: sagging wires crossing the lane with coloured bulbs (one instanced mesh)
  const bulbGeo = new THREE.SphereGeometry(0.16, 8, 6);
  const pos = [];
  for (let d = from + 10; d < to; d += 9) {
    for (let k = 0; k <= 22; k++) { const x = -11 + k, y = 7.4 - 0.9 * (1 - (x / 11) ** 2) * 1.0; pos.push([x, y, -d, k]); }
    g.add(at(box(22, 0.05, 0.05, 0x222222), 0, 7.0, -d));
  }
  const lights = new THREE.InstancedMesh(bulbGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), pos.length), m = new THREE.Matrix4(), c = new THREE.Color();
  pos.forEach((p, i) => { m.makeTranslation(p[0], p[1] - 0.3, p[2]); lights.setMatrixAt(i, m); lights.setColorAt(i, c.setHex(BULBS[(p[3] + Math.floor(-p[2] / 9)) % BULBS.length])); });
  g.add(lights);
  // hanging ankara bolts (cloth strips) from the stall awnings
  const mats = Array.from({ length: 12 }, (_, i) => new THREE.MeshLambertMaterial({ map: ankara(i), side: THREE.DoubleSide }));
  const strip = new THREE.PlaneGeometry(0.9, 2.6);
  for (let d = from + 8, i = 0; d < to; d += 6.2) for (const s of [-1, 1]) { const b = new THREE.Mesh(strip, mats[(i++ + (s > 0 ? 5 : 0)) % 12]); b.position.set(s * 6.2, 5.2 + r() * 0.5, -d - 1.2); b.rotation.y = s * Math.PI / 2 + (r() - 0.5) * 0.4; g.add(b); }
  g.add(fatherChristmasStall(-7.4, from + 62)); g.add(fatherChristmasStall(7.4, from + 112));
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshBasicMaterial({ map: signTexture(['BALOGUN XMAS SALE', 'ANKARA · LACE · ASO-EBI'], '#c8102e', '#fff2d0', 640, 220, 72), side: THREE.DoubleSide }));
  banner.position.set(0, 9.2, -(from + 2)); g.add(banner);
  for (const s of [-1, 1]) g.add(at(box(0.7, 9, 0.7, 0x10894a, 0.04), s * 7.0, 4.5, -(from + 2)));
  return { group: g, ovens: lane.ovens };
}
