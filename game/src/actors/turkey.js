// The player: a plump rust-and-copper turkey (Iye) with a fan tail, blue-grey head and red wattle.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { tailFan } from '../world/textureFactory.js';

export function createTurkey() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const RUST = 0xb4471f, DARK = 0x8a3315, COPPER = 0xd0802f, CREAM = 0xf3dcae, SKIN = 0x8bb7d6, RED = 0xd3202b, ORANGE = 0xf0a020;

  rig.add(at(sph(0.62, RUST, 0.05, 1, 0.92, 1.2), 0, 0.98, 0.05));
  rig.add(at(sph(0.5, CREAM, 0.05, 1, 1, 0.9), 0, 0.92, -0.38));
  rig.add(at(sph(0.55, DARK, 0.03, 0.95, 0.5, 1.05), 0, 1.3, 0.12));
  rig.add(at(sph(0.5, COPPER, 0.04, 0.9, 0.55, 0.6), 0, 1.12, 0.62)); // tail base
  // tail fan, standing up behind
  const fanMat = new THREE.MeshLambertMaterial({ map: tailFan(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  const fan = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.81), fanMat);
  fan.geometry.translate(0, 0.9, 0);
  const fanPivot = new THREE.Group(); fanPivot.position.set(0, 1.05, 0.55); fanPivot.rotation.x = 0.22; fanPivot.add(fan); rig.add(fanPivot);
  // wings
  const wings = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.6, 1.1, 0.05);
    p.add(at(sph(0.5, DARK, 0.04, 0.2, 0.6, 0.9), s * 0.05, -0.12, 0.12));
    p.add(at(sph(0.4, COPPER, 0.03, 0.22, 0.4, 0.55), s * 0.1, -0.3, 0.45));
    rig.add(p); return p;
  });
  // neck + head
  const neck = new THREE.Group(); neck.position.set(0, 1.2, -0.55); rig.add(neck);
  const nk = cyl(0.17, 0.22, 0.85, SKIN, 0.04); nk.position.set(0, 0.4, -0.12); nk.rotation.x = -0.28; neck.add(nk);
  neck.add(at(sph(0.2, RED, 0.03, 0.9, 1.3, 0.8), 0, 0.28, -0.3));
  const head = new THREE.Group(); head.position.set(0, 0.88, -0.3); neck.add(head);
  head.add(sph(0.26, SKIN, 0.045));
  const beak = cyl(0.0, 0.1, 0.34, ORANGE, 0.03, 10); beak.rotation.x = -Math.PI / 2; beak.position.set(0, -0.02, -0.34); head.add(beak);
  head.add(at(sph(0.1, RED, 0.02, 0.7, 1.9, 0.7), 0, -0.1, -0.28)); // snood
  head.add(at(sph(0.14, RED, 0.03, 0.8, 1.9, 0.8), 0, -0.38, -0.14)); // wattle
  head.add(at(sph(0.13, RED, 0.02, 0.5, 0.45, 0.9), 0, 0.24, -0.04)); // crest
  for (const s of [-1, 1]) {
    head.add(at(sph(0.1, 0xffffff, 0.02), s * 0.17, 0.07, -0.13));
    head.add(at(sph(0.05, 0x111111), s * 0.2, 0.07, -0.2));
  }
  const beard = at(cyl(0.04, 0.03, 0.4, 0x2b1a12, 0.02), 0, 0.82, -0.84); beard.rotation.x = 0.5; rig.add(beard);
  // legs
  const legs = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.27, 0.62, 0.05);
    p.add(at(cyl(0.075, 0.06, 0.62, ORANGE, 0.03, 10), 0, -0.3, 0));
    for (const a of [-0.25, 0, 0.25]) { const toe = box(0.07, 0.07, 0.36, ORANGE, 0.02); toe.position.set(a, -0.6, -0.14); toe.rotation.y = a * 1.2; p.add(toe); }
    rig.add(p); return p;
  });
  shadows(root); root.scale.setScalar(1.15);

  const st = { phase: 0 };
  // pose: {speed, air, crouch, victory, caught, t, flash, spin}
  function update(dt, pose) {
    const sp = pose.speed || 0;
    st.phase += dt * (6 + sp * 0.55) * (sp > 0.5 ? 1 : 0);
    const run = pose.air ? 0 : Math.min(1, sp / 8);
    const s = Math.sin(st.phase);
    legs[0].rotation.x = pose.air ? -0.7 : s * 1.0 * run;
    legs[1].rotation.x = pose.air ? 0.5 : -s * 1.0 * run;
    const bob = pose.victory ? Math.abs(Math.sin(pose.t * 7)) * 0.35 : Math.abs(s) * 0.12 * run;
    rig.position.y = bob;
    rig.rotation.x = pose.air ? 0.25 : -0.12 * run;
    rig.rotation.z = Math.sin(st.phase * 0.5) * 0.06 * run;
    const flap = pose.victory ? Math.sin(pose.t * 14) * 0.5 - 1.1 : pose.air ? Math.sin(pose.t * 40) * 0.9 - 0.7 : pose.caught ? Math.sin(pose.t * 35) * 0.9 - 0.5 : Math.sin(st.phase * 2) * 0.15;
    wings[0].rotation.z = flap; wings[1].rotation.z = -flap;
    neck.rotation.x = pose.victory ? 0.35 : Math.sin(st.phase) * 0.12 * run - 0.1;
    head.rotation.y = pose.caught ? Math.sin(pose.t * 20) * 0.5 : 0;
    fanPivot.rotation.x = pose.victory ? 0.05 : 0.22 + Math.sin(st.phase) * 0.05 * run;
    fanPivot.scale.setScalar(pose.victory ? 1.12 : pose.sacked ? 0.05 : 1); // folded small when stuffed in the sack
    const c = pose.crouch ? 0.6 : 1;
    rig.scale.set(1, c, 1);
    if (pose.victory) root.rotation.y = Math.sin(pose.t * 2.5) * 0.3 + (pose.yaw || 0); else root.rotation.y = pose.yaw || 0;
    if (pose.spin) root.rotation.z = pose.t * 10;
    else root.rotation.z = 0;
    root.visible = !(pose.flash && Math.floor(pose.t * 16) % 2 === 0);
  }
  return { group: root, update };
}
