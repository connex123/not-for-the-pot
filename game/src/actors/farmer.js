// Baba Tunde, the poultry trader: red cap, rolled-sleeve shirt, indigo ankara wrapper, a sack and a catching stick.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { ankara, glowTex, bubbleTex, beamTex } from '../world/textureFactory.js';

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
  // hand props for the boss and caught scenes: a raised carving knife (right hand) and a soup ladle (right hand, stirring the pot)
  const cleaver = new THREE.Group(); cleaver.position.set(0, -1.45, 0); cleaver.visible = false; arms[1].add(cleaver);
  cleaver.add(at(box(0.2, 0.7, 0.26, 0xc2762c, 0.03), 0, -0.1, 0)); // wooden handle
  cleaver.add(at(box(0.34, 0.12, 0.34, 0x2a160a, 0.02), 0, -0.5, 0)); // bolster
  cleaver.add(at(box(0.9, 2.0, 0.09, 0x8f9eab, 0.05), 0, -1.55, 0)); // broad steel blade, dark enough to read against a cream wall
  cleaver.add(at(box(0.16, 1.9, 0.13, 0xffffff), 0.3, -1.55, 0)); cleaver.rotation.y = 0.9; cleaver.scale.setScalar(1.05);
  const ladle = new THREE.Group(); ladle.position.set(0, -1.45, 0); ladle.visible = false; arms[1].add(ladle);
  ladle.add(at(cyl(0.05, 0.05, 1.5, 0x7a4a24, 0.02, 8), 0, -0.6, 0)); ladle.add(at(sph(0.3, 0xd8dde2, 0.03, 1, 0.7, 1), 0, -1.45, 0));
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
  const teeth = at(box(0.3, 0.07, 0.05, 0xffffff), 0, -0.19, -0.5); teeth.visible = false; head.add(teeth); // grin
  // comic speech bubbles above the cap: "?" while searching, "!" when he has spotted the turkey
  const mkBubble = (ch, col) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(ch, col), depthTest: false, transparent: true })); m.scale.set(0.01, 0.01, 1); m.position.y = 1.9; m.renderOrder = 20; head.add(m); return m; };
  const markQ = mkBubble('?', '#1c7fd6'), markE = mkBubble('!', '#e0201a');
  // storm lantern hung from the end of the catching stick, and a warm search beam from the cap
  const lamp = new THREE.Group(); lamp.position.set(0, 1.85, 0); stick.add(lamp);
  lamp.add(at(box(0.34, 0.46, 0.34, 0x2a1a10, 0.02), 0, -0.3, 0));
  lamp.add(at(box(0.22, 0.3, 0.22, 0xffe27a), 0, -0.3, 0));
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd060, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); lampGlow.scale.set(2.2, 2.2, 1); lampGlow.position.y = -0.3; lamp.add(lampGlow);
  const bg = new THREE.ConeGeometry(2.6, 8, 20, 1, true); bg.translate(0, -4, 0); bg.rotateX(Math.PI / 2);
  const beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: beamTex(), color: 0xffe9a0, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beam.position.set(0, -0.15, -0.5); beam.rotation.x = 0.16; beam.visible = false; head.add(beam);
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
    arms[0].rotation.z = 0.15; arms[1].rotation.z = -0.15; legs[0].rotation.z = 0; legs[1].rotation.z = 0;
    if (state === 'windup') { lean = 0.5; legs[0].rotation.x = -0.5; legs[1].rotation.x = 0.4; arms[0].rotation.x = -1.6; arms[1].rotation.x = -1.6; y = -0.25; }
    else if (state === 'lunge') { lean = 1.15; arms[0].rotation.x = -2.5; arms[1].rotation.x = -2.5; legs[0].rotation.x = 0.9; legs[1].rotation.x = -0.9; y = -0.5; }
    else if (state === 'stumble') { lean = 1.45; y = -1.1; arms[0].rotation.x = -2.8; arms[1].rotation.x = -2.8; legs[0].rotation.x = 0.6; legs[1].rotation.x = 0.3; }
    else if (state === 'search' || state === 'wander') { lean = 0.05; arms[0].rotation.x = -1.3; arms[0].rotation.z = 0.4; arms[1].rotation.x = -0.2; headYaw = Math.sin(pose.t * 3) * 1.0; }
    else if (state === 'corner') { lean = 0.4; arms[0].rotation.x = -0.9; arms[1].rotation.x = -0.9; arms[0].rotation.z = -1.35 - Math.sin(pose.t * 9) * 0.1; arms[1].rotation.z = 1.35 + Math.sin(pose.t * 9) * 0.1; legs[0].rotation.z = -0.35; legs[1].rotation.z = 0.35; y = -0.3 + Math.sin(pose.t * 9) * 0.04; }
    else if (state === 'grab') { lean = 0.1; arms[1].rotation.x = -2.9; arms[1].rotation.z = -0.2; arms[0].rotation.x = -2.2; }
    if (pose.knife) { lean = 0.12; y = 0; arms[1].rotation.x = -2.5 + (run > 0.1 ? Math.max(0, Math.sin(pose.t * 5)) * 0.9 : 0); arms[1].rotation.z = -0.25; arms[0].rotation.x = -1.35; arms[0].rotation.z = 0.2; if (run < 0.1) { legs[0].rotation.x = 0.35; legs[1].rotation.x = -0.35; } } // boss: knife overhead, left hand reaching at Iye
    if (pose.ladle) { lean = -0.05; arms[1].rotation.x = -2.4; arms[1].rotation.z = 0.15; arms[0].rotation.x = 0; arms[0].rotation.z = -2.0; } // caught: ladle up in one hand, the other arm out to the sack
    if (pose.cheer) { arms[0].rotation.x = -3; arms[1].rotation.x = -3; lean = -0.1; }
    cleaver.visible = !!pose.knife; ladle.visible = !!pose.ladle; sack.visible = !pose.knife && !pose.ladle; stick.visible = !pose.knife && !pose.ladle;
    teeth.visible = !!pose.grin;
    rig.rotation.x = -lean; rig.position.y = y + Math.abs(s) * 0.12 * run;
    head.rotation.y = headYaw; head.rotation.x = state === 'windup' ? 0.1 : 0;
    const bob = 1.5 + Math.sin(pose.t * 14) * 0.15, bobQ = 1.8 + Math.sin(pose.t * 6) * 0.2;
    const e = (state === 'windup' || state === 'corner') && !pose.noMark ? bob : 0.01, q = state === 'search' || state === 'wander' ? bobQ : 0.01;
    markE.scale.set(e, e, 1); markQ.scale.set(q, q, 1); markQ.material.rotation = Math.sin(pose.t * 5) * 0.12;
    beam.visible = state === 'search' || state === 'wander'; beam.rotation.y = Math.sin(pose.t * 2) * 0.25; lampGlow.material.opacity = beam.visible ? 1 : 0.55;
    mouth.scale.set(pose.grin ? 2.3 : 1.4, pose.grin ? 0.7 : state === 'windup' || state === 'lunge' ? 1.6 : 0.8, 0.5);
    root.rotation.y = pose.yaw || 0;
  }
  return { group: root, update };
}
