// Baba Tunde, the poultry trader: red cap, rolled-sleeve shirt, indigo ankara wrapper, a sack and a catching stick.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { ankara, glowTex } from '../world/textureFactory.js';

export function createFarmer() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const SKIN = 0x6b3d24, SHIRT = 0xe0c88a, CAP = 0xc8102e;
  const wrapMat = new THREE.MeshLambertMaterial({ map: ankara(2) });

  const wrapper = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 1.6, 20), wrapMat); wrapper.position.y = 1.85; rig.add(wrapper);
  const legs = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.34, 1.7, 0);
    p.add(at(cyl(0.22, 0.17, 1.7, SKIN, 0.04, 12), 0, -0.85, 0));
    p.add(at(box(0.4, 0.14, 0.7, 0x3a2414, 0.03), 0, -1.72, -0.15));
    rig.add(p); return p;
  });
  const torsoG = new THREE.Group(); torsoG.position.y = 2.7; rig.add(torsoG);
  torsoG.add(sph(0.9, SHIRT, 0.05, 0.95, 0.95, 0.7));
  torsoG.add(at(box(1.0, 0.1, 0.5, 0x7a4a24, 0.02), 0, -0.55, 0)); // belt
  const arms = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.95, 0.4, 0);
    p.add(at(cyl(0.26, 0.24, 0.7, SHIRT, 0.04, 12), 0, -0.3, 0)); // rolled sleeve
    p.add(at(cyl(0.2, 0.17, 0.75, SKIN, 0.04, 12), 0, -0.95, 0));
    p.add(at(sph(0.22, SKIN, 0.03), 0, -1.4, 0));
    torsoG.add(p); return p;
  });
  // sack in right hand (screen-left when running away), catching stick in left
  const sack = new THREE.Group(); sack.position.set(0, -1.7, -0.2);
  sack.add(sph(0.62, 0xa88a52, 0.05, 1, 1.25, 0.8)); sack.add(at(cyl(0.3, 0.42, 0.25, 0x5a4020, 0.02), 0, 0.72, 0)); sack.add(at(sph(0.2, 0x3a2a14), 0, 0.84, 0));
  arms[1].add(sack);
  const stick = cyl(0.07, 0.07, 3.4, 0x7a4a24, 0.03, 8); stick.position.set(0, -1.4, -0.4); stick.rotation.x = 1.25; arms[0].add(stick);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 18, Math.PI * 1.4), lam(0x7a4a24)); hook.position.set(0, 0.28, -1.6); hook.rotation.y = Math.PI / 2; stick.add(hook);
  stick.children[stick.children.length - 1].position.set(0, 1.75, 0); // end of the pole
  // head
  const head = new THREE.Group(); head.position.y = 1.08; torsoG.add(head);
  head.add(sph(0.46, SKIN, 0.05, 1, 1.05, 1));
  const cap = sph(0.5, CAP, 0.04, 1, 0.7, 1.02); cap.position.y = 0.2; head.add(cap);
  head.add(at(box(0.7, 0.07, 0.4, CAP, 0.02), 0, 0.12, -0.5));
  head.add(at(sph(0.25, 0x555048, 0, 1.1, 0.6, 0.6), 0, -0.3, -0.3)); // stubble
  for (const s of [-1, 1]) {
    head.add(at(sph(0.11, 0xffffff, 0.015, 1, 1, 0.6), s * 0.2, 0.03, -0.4));
    head.add(at(sph(0.05, 0x111111), s * 0.2, 0.02, -0.47));
    const brow = box(0.3, 0.06, 0.06, 0x1a0e06); brow.position.set(s * 0.2, 0.16, -0.44); brow.rotation.z = -s * 0.35; head.add(brow);
    head.add(at(sph(0.1, SKIN, 0.02), s * 0.46, 0, 0));
  }
  const mouth = sph(0.14, 0x2a0a08, 0, 1.4, 0.8, 0.5); mouth.position.set(0, -0.25, -0.43); head.add(mouth);
  // "!" or "?" marker above the cap
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd23a, depthTest: false }));
  mark.scale.set(0.01, 0.01, 1); mark.position.y = 1.3; head.add(mark);
  shadows(root); root.scale.setScalar(0.9);

  const st = { phase: 0 };
  // pose: {speed, state: chase|windup|lunge|stumble|search|grab|wander, t}
  function update(dt, pose) {
    const sp = pose.speed || 0, state = pose.state || 'chase';
    st.phase += dt * (5 + sp * 0.5);
    const s = Math.sin(st.phase), run = Math.min(1, sp / 6);
    let lean = 0.18 * run, y = 0, headYaw = 0;
    legs[0].rotation.x = s * 0.9 * run; legs[1].rotation.x = -s * 0.9 * run;
    arms[0].rotation.x = -s * 0.7 * run - 0.3; arms[1].rotation.x = s * 0.7 * run - 0.5;
    arms[0].rotation.z = 0.15; arms[1].rotation.z = -0.15;
    if (state === 'windup') { lean = 0.5; legs[0].rotation.x = -0.5; legs[1].rotation.x = 0.4; arms[0].rotation.x = -1.6; arms[1].rotation.x = -1.6; y = -0.25; }
    else if (state === 'lunge') { lean = 1.15; arms[0].rotation.x = -2.5; arms[1].rotation.x = -2.5; legs[0].rotation.x = 0.9; legs[1].rotation.x = -0.9; y = -0.5; }
    else if (state === 'stumble') { lean = 1.45; y = -1.1; arms[0].rotation.x = -2.8; arms[1].rotation.x = -2.8; legs[0].rotation.x = 0.6; legs[1].rotation.x = 0.3; }
    else if (state === 'search' || state === 'wander') { lean = 0.05; arms[0].rotation.x = -1.3; arms[0].rotation.z = 0.4; arms[1].rotation.x = -0.2; headYaw = Math.sin(pose.t * 3) * 1.0; }
    else if (state === 'grab') { lean = 0.1; arms[1].rotation.x = -2.9; arms[1].rotation.z = -0.2; arms[0].rotation.x = -2.2; }
    if (pose.cheer) { arms[0].rotation.x = -3; arms[1].rotation.x = -3; lean = -0.1; }
    rig.rotation.x = -lean; rig.position.y = y + Math.abs(s) * 0.12 * run;
    head.rotation.y = headYaw; head.rotation.x = state === 'windup' ? 0.1 : 0;
    const m = state === 'windup' ? '!' : state === 'search' ? '?' : null;
    const sc = m ? 1.4 + Math.sin(pose.t * 14) * 0.15 : 0.01;
    mark.scale.set(sc, sc, 1); mark.material.color.setHex(m === '?' ? 0x9fe0ff : 0xff4a2a);
    mouth.scale.set(1.4, state === 'windup' || state === 'lunge' ? 1.6 : 0.8, 0.5);
    root.rotation.y = pose.yaw || 0;
  }
  return { group: root, update };
}
