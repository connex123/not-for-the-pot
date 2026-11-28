// Stage 3: Oshodi Danfo Park: the market street re-cast as a bus park with a packed row of yellow danfos, shouting conductors,
// okadas weaving between them, and a concrete flyover whose pillars march down the roadside.
import * as THREE from 'three';
import { box, at, instanced, lam } from '../core/toonKit.js';
import { concrete, tiled, signTexture } from './textureFactory.js';
import { buildMarket } from './market.js';
import { STAGES } from '../core/config.js';

export function buildOshodiDanfoPark(scene, seed = 1) {
  const { from, to } = STAGES[2];
  const park = buildMarket(scene, seed + 101, { from: from + 6, to, bayMod: 2, gantry: false, ground: false, ovenEvery: 0 });
  const g = new THREE.Group(); scene.add(g);
  // flyover deck high above the road with pillars at the kerbs (never in the lane)
  const deckD0 = from + 60, deckD1 = from + 150, mid = (deckD0 + deckD1) / 2;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(34, 1.6, deckD1 - deckD0), new THREE.MeshLambertMaterial({ map: tiled(concrete(), 4, 12) }));
  deck.position.set(0, 10.2, -mid); g.add(deck);
  g.add(at(box(34.4, 0.8, deckD1 - deckD0, 0x6a655c, 0.03), 0, 11.3, -mid));
  const pillars = []; for (let d = deckD0 + 6; d < deckD1; d += 15) for (const s of [-1, 1]) pillars.push([s * 9.4, 4.7, -d, 1.5, 9.4, 1.5]);
  g.add(instanced(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: tiled(concrete(), 1, 3) }), pillars));
  const stripes = []; for (let d = deckD0; d < deckD1; d += 3) for (const s of [-1, 1]) stripes.push([s * 9.4, 0.7, -d - 1.5, 1.52, 1.4, 0.8]); // yellow-black kerb paint
  g.add(instanced(new THREE.BoxGeometry(1, 1, 1), lam(0xf6c400), stripes.filter((_, i) => i % 2 === 0)));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshBasicMaterial({ map: signTexture(['OSHODI', 'DANFO PARK · CMS · IKEJA'], '#f6c400', '#161616', 640, 220, 84), side: THREE.DoubleSide }));
  sign.position.set(0, 8.6, -(from + 2)); g.add(sign);
  for (const s of [-1, 1]) g.add(at(box(0.7, 8.4, 0.7, 0x161616, 0.04), s * 6.8, 4.2, -(from + 2)));
  return { group: g, ovens: park.ovens };
}
