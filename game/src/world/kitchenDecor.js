// Lagos Christmas-feast dressing for Baba Tunde's kitchen: jollof pots with steam, pepper baskets, plantain bunches, wall calendars and posters.
import * as THREE from 'three';
import { box, sph, cyl, at } from '../core/toonKit.js';
import { signTexture, glowTex } from './textureFactory.js';

const POSTERS = [
  [['2026', 'DEC 25', 'XMAS DAY'], '#c8102e', '#fff2d0'],
  [['JOLLOF', 'PARTY', 'TONIGHT'], '#10894a', '#fff2d0'],
  [['MERRY', 'XMAS!', 'LAGOS'], '#1b2a8f', '#ffd23a'],
  [['TURKEY', 'NOT FOR', 'THE POT'], '#f4b41a', '#7a1010'],
];
const steam = (g, x, y, z, s) => {
  const back = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x6a5a50, transparent: true, opacity: 0.4, depthWrite: false })); back.position.set(x, y, z); back.scale.setScalar(s * 1.2); g.add(back);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })); core.position.set(x, y + 0.05, z - 0.05); core.scale.setScalar(s); g.add(core);
};

// One feast item on a counter centred at (cx, d); the counter top is at y 1.4.
function counterItem(g, k, cx, d, s) {
  const y = 1.4;
  if (k % 3 === 0) { // big jollof pot: red-orange rice, a Christmas ribbon, steam
    g.add(at(cyl(0.8, 0.68, 0.9, 0x2e2a30, 0.04, 16), cx, y + 0.45, d));
    g.add(at(cyl(0.72, 0.72, 0.06, 0xe0501a, 0, 16), cx, y + 0.92, d));
    g.add(at(cyl(0.82, 0.82, 0.14, 0x10894a, 0, 16), cx, y + 0.5, d)); g.add(at(cyl(0.83, 0.83, 0.05, 0xc8102e, 0, 16), cx, y + 0.5, d));
    for (let i = 0; i < 5; i++) g.add(at(sph(0.1, i % 2 ? 0xc8102e : 0x10894a), cx + Math.cos(i * 1.26) * 0.55, y + 1.0, d + Math.sin(i * 1.26) * 0.55)); // holly berries
    steam(g, cx - s * 0.2, y + 1.9, d, 1.6); steam(g, cx - s * 0.35, y + 2.9, d, 2.2);
  } else if (k % 3 === 1) { // pepper basket
    g.add(at(cyl(0.62, 0.48, 0.55, 0x9a6a2a, 0.04, 14), cx, y + 0.28, d));
    for (let i = 0; i < 8; i++) g.add(at(sph(0.2, i % 3 ? 0xd2321a : 0xf29a1a, 0.02, 1, 1.3, 1), cx + Math.cos(i * 0.8) * 0.36, y + 0.62 + (i % 2) * 0.12, d + Math.sin(i * 0.8) * 0.36));
  } else { // plantain bunch on a board
    g.add(at(box(1.3, 0.1, 0.9, 0x7a4a24), cx, y + 0.05, d));
    for (let i = 0; i < 5; i++) { const b = at(sph(0.2, 0xf4d03a, 0.03, 0.55, 2.2, 0.55), cx + (i - 2) * 0.22, y + 0.5, d); b.rotation.z = (i - 2) * 0.16; g.add(b); }
  }
}

export function addKitchenDecor(g, z0, z1) {
  let k = 0;
  for (const s of [-1, 1]) {
    k = s > 0 ? 1 : 0;
    for (let d = z0 + 6; d < z1 - 10; d += 9, k++) counterItem(g, k, s * 7.4, d, s);
    for (let d = z0 + 19, i = 0; d < z1 - 8; d += 18, i++) { // calendars and posters on the side walls
      const P = POSTERS[(i + (s > 0 ? 2 : 0)) % POSTERS.length];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), new THREE.MeshBasicMaterial({ map: signTexture(P[0], P[1], P[2], 256, 320, 56) }));
      m.position.set(s * 8.1, 5.6, -d); m.rotation.y = -s * Math.PI / 2; g.add(m);
    }
  }
}
