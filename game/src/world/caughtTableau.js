// The CAUGHT comic beat: Iye stuffed in Baba Tunde's burlap sack, dangling over a steaming, bubbling stew pot on a fire.
import * as THREE from 'three';
import { cyl, sph, at, glowMat } from '../core/toonKit.js';
import { glowTex, flameTex } from './textureFactory.js';

export function createCaughtTableau(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  // pot on a fire
  g.add(at(cyl(1.7, 1.5, 1.7, 0x3c3c48, 0.05, 20), 0, 0.95, 0)); g.add(at(cyl(1.85, 1.85, 0.2, 0xa8b0b8, 0.03, 20), 0, 1.85, 0));
  const stew = cyl(1.6, 1.6, 0.05, 0xe0481a, 0, 20); stew.position.y = 1.97; g.add(stew);
  for (const s of [-1, 1]) g.add(at(sph(0.2, 0x15151a), s * 1.9, 1.5, 0));
  for (let i = 0; i < 4; i++) { const log = at(cyl(0.18, 0.22, 1.5, 0x5a3a1a, 0.03, 6), Math.cos(i * 1.6) * 0.9, 0.12, Math.sin(i * 1.6) * 0.9); log.rotation.set(Math.PI / 2, 0, i * 1.6); g.add(log); } // firewood under the pot
  const flames = [0, 1, 2, 3, 4].map((i) => { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); f.scale.set(1.2, 1.8, 1); f.position.set(Math.cos(i * 1.26) * 1.5, 0.8, Math.sin(i * 1.26) * 1.5); g.add(f); return f; });
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), glowMat(0xff7a10, 0.35, glowTex())); spill.rotation.x = -Math.PI / 2; spill.position.y = 0.08; g.add(spill);
  // steam puffs and bubbles
  // each puff is a dark smoky backing plus a white core so the steam reads on a bright street background
  const puffs = Array.from({ length: 9 }, () => { const mk = (color, order) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: 0.8, depthWrite: false })); sp.renderOrder = order; g.add(sp); return sp; }; const back = mk(0x4a3c36, 5), core = mk(0xffffff, 6); return { back, core }; });
  // the sack: open-topped burlap bag with a rope tie; Iye's head pokes out of it
  const prof = [[0.01, 0], [0.7, 0.05], [1.0, 0.5], [1.0, 0.95], [0.78, 1.3], [0.68, 1.45]].map(([x, y]) => new THREE.Vector2(x, y));
  const sack = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshLambertMaterial({ color: 0xa8742e, side: THREE.DoubleSide }));
  sack.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshBasicMaterial({ color: 0x1b0f08, side: THREE.BackSide }))); sack.children[0].scale.set(1.05, 1.03, 1.05); // comic outline so the bag separates from the bright street
  const tie = at(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 6, 16), new THREE.MeshLambertMaterial({ color: 0x4a2c12 })), 0, 1.38, 0); tie.rotation.x = Math.PI / 2; sack.add(tie);
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.45), new THREE.MeshLambertMaterial({ color: 0xc8102e, side: THREE.DoubleSide })); patch.position.set(0, 0.7, 1.01); sack.add(patch);
  sack.scale.set(1.2, 1.6, 1.2); // tall enough to swallow the whole bird
  sack.visible = false; scene.add(sack);
  return {
    show(on) { g.visible = on; sack.visible = on; },
    // x,z: ground position under the sack; sackY: height of the sack bottom (Iye stands in it)
    place(x, z, sackY, t) {
      g.position.set(x, 0, z); sack.position.set(x, sackY, z); sack.rotation.z = Math.sin(t * 5) * 0.06;
      flames.forEach((f, i) => { f.scale.y = 1.8 * (1 + Math.sin(t * 13 + i * 2) * 0.2); });
      puffs.forEach((p, i) => { // billow up from the pot mouth, staying in front of the sack toward the camera (-z)
        const k = ((t * 0.3 + i / puffs.length) % 1), side = (i % 2 ? 1 : -1) * (1.2 + (i % 3) * 0.2); // puffs rise either side of the sack so Iye stays visible
        const px = side + Math.sin(i * 2.4 + t * 1.5) * 0.3, py = 2.2 + k * 3.4, pz = -1.3 - (i % 2) * 0.4, sc = 2.2 + k * 2.2, a = Math.min(1, k * 6) * (1 - k * 0.6);
        p.back.position.set(px, py, pz + 0.1); p.back.scale.setScalar(sc * 1.3); p.back.material.opacity = 0.6 * a;
        p.core.position.set(px, py, pz); p.core.scale.setScalar(sc); p.core.material.opacity = 1.0 * a;
      });
    },
  };
}
