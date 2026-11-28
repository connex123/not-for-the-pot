// The CAUGHT comic beat: Iye stuffed in Baba Tunde's burlap sack, dangling over a steaming, bubbling stew pot on a fire.
import * as THREE from 'three';
import { cyl, sph, at, glowMat } from '../core/toonKit.js';
import { glowTex, flameTex, burlap } from './textureFactory.js';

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
  // Burlap: a lathe bag with a bulging, slack body, a cinched neck and a ruffled mouth. Vertex displacement makes vertical folds and
  // sags, vertex colour darkens the creases, and the woven canvas texture shows the weave.
  const prof = new THREE.SplineCurve([[0.02, 0], [0.55, 0.03], [0.95, 0.25], [1.05, 0.6], [0.9, 0.88], [0.55, 1.03], [0.42, 1.08], [0.52, 1.15], [0.66, 1.22]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(30);
  const bagGeo = new THREE.LatheGeometry(prof, 56), P = bagGeo.attributes.position, cols = new Float32Array(P.count * 3), uv = bagGeo.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), rad = Math.hypot(x, z);
    const neck = Math.exp(-Math.pow((y - 1.08) / 0.16, 2)), mouth = Math.max(0, (y - 1.12) / 0.1), body = Math.max(0, 1 - Math.abs(y - 0.55) / 0.7);
    const fold = Math.sin(a * 3 + y * 2.2) * 0.1 * body + Math.sin(a * 7 - y * 3.4) * 0.05 * body + Math.sin(a * 5 + 1) * 0.05 * neck + Math.sin(a * 11) * 0.1 * mouth; // slack body folds, gathers at the neck, ruffled lip
    const sag = 1 + Math.sin(a * 2 + 0.6) * 0.06 * body, k = (rad + fold) / Math.max(rad, 1e-4) * sag;
    P.setXYZ(i, x * k, y + Math.sin(a * 4) * 0.03 * mouth - fold * 0.2, z * k);
    const shade = 0.9 + fold * 1.7 - neck * 0.1; // creases and the gathered neck go darker
    cols[i * 3] = Math.min(1, shade); cols[i * 3 + 1] = Math.min(1, shade * 0.97); cols[i * 3 + 2] = Math.min(1, shade * 0.9);
    uv.setXY(i, uv.getX(i) * 2 + fold * 0.3, uv.getY(i) * 1.4); // slightly warped weave follows the folds
  }
  bagGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); bagGeo.computeVertexNormals();
  const burlapMap = burlap();
  const sack = new THREE.Group(); // positioned and swayed by place(); the bag is scaled, the rope is not
  const bag = new THREE.Mesh(bagGeo, new THREE.MeshLambertMaterial({ map: burlapMap, vertexColors: true, color: 0xfff0cc, side: THREE.DoubleSide }));
  const outline = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshBasicMaterial({ color: 0x1b0f08, side: THREE.BackSide })); outline.scale.set(1.1, 1.03, 1.1); // smooth shell: a folded one would poke through the bag // comic outline so the bag separates from the bright street
  const body = new THREE.Group(); body.add(outline, bag); body.scale.set(1.45, 1.6, 1.45); sack.add(body);
  // twine cinched under Iye's head: two wraps and a knot with two frayed loose ends
  const ropeMat = new THREE.MeshLambertMaterial({ color: 0x5a3212 }), ropeDark = new THREE.MeshLambertMaterial({ color: 0x2e1808 }), TY = 1.08 * 1.6 + 0.05, TR = 0.42 * 1.45 + 0.05;
  const rope = new THREE.Group(); rope.position.z = -0.2; sack.add(rope); // centred on Iye's leaning neck
  for (const [dy, m] of [[0, ropeMat], [0.16, ropeDark], [-0.16, ropeDark]]) { const w = at(new THREE.Mesh(new THREE.TorusGeometry(TR + (dy ? 0.03 : 0), 0.1, 8, 28), m), 0, TY + dy, 0); w.rotation.x = Math.PI / 2; rope.add(w); }
  rope.add(at(sph(0.22, 0x8a5a26, 0.04), 0, TY, -TR - 0.04));
  for (const [dx, curl] of [[-0.12, -0.3], [0.1, 0.45]]) {
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(dx, TY, -TR - 0.05), new THREE.Vector3(dx + curl * 0.3, TY - 0.3, -TR - 0.2), new THREE.Vector3(dx + curl, TY - 0.75, -TR - 0.16), new THREE.Vector3(dx + curl * 1.3, TY - 1.1, -TR - 0.1)]);
    rope.add(new THREE.Mesh(new THREE.TubeGeometry(path, 14, 0.07, 6), ropeMat));
    rope.add(at(sph(0.08, 0xd8c08a, 0.01), dx + curl * 1.3, TY - 1.12, -TR - 0.1)); // frayed tip
  }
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
