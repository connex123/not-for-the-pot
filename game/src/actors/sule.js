// Sule, Baba Tunde's apprentice: lanky lad in an ankara shirt and red cap carrying a hooped catching net on a pole.
import * as THREE from 'three';
import { box, sph, cyl, at, shadows } from '../core/toonKit.js';
import { ankara, wovenCage, bubbleTex } from '../world/textureFactory.js';

export function createSule() {
  const group = new THREE.Group(), rig = new THREE.Group(); group.add(rig); // model faces -z (running direction)
  const shirt = new THREE.MeshLambertMaterial({ map: ankara(2) });
  const legs = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.22, 1.0, 0); p.add(at(cyl(0.14, 0.12, 1.0, 0x2a2a6a, 0.03, 10), 0, -0.5, 0)); p.add(at(box(0.26, 0.14, 0.42, 0x2a1a10, 0.02), 0, -1.0, -0.08)); rig.add(p); return p; });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 1.1, 12), shirt); torso.position.y = 1.55; rig.add(torso);
  rig.add(at(sph(0.3, 0x6b3d24, 0.04), 0, 2.4, 0));
  rig.add(at(cyl(0.3, 0.32, 0.22, 0xc8102e, 0.03, 12), 0, 2.62, 0)); rig.add(at(sph(0.22, 0xc8102e, 0.03, 1, 0.7, 1), 0, 2.72, 0));
  for (const s of [-1, 1]) rig.add(at(sph(0.05, 0xffffff), s * 0.12, 2.42, -0.26));
  const arm = new THREE.Group(); arm.position.set(0.5, 1.95, 0); arm.add(at(cyl(0.11, 0.1, 0.9, 0x6b3d24, 0.03, 8), 0, -0.4, 0)); rig.add(arm);
  const other = new THREE.Group(); other.position.set(-0.5, 1.95, 0); other.add(at(cyl(0.11, 0.1, 0.9, 0x6b3d24, 0.03, 8), 0, -0.4, 0)); rig.add(other);
  const pole = new THREE.Group(); pole.position.set(0, -0.8, 0); arm.add(pole);
  pole.add(at(cyl(0.05, 0.05, 2.6, 0x7a4a24, 0.02, 6), 0, 1.1, 0));
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 20), new THREE.MeshLambertMaterial({ color: 0xd8c8a0 })); hoop.position.set(0, 2.55, 0); pole.add(hoop);
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), new THREE.MeshLambertMaterial({ map: wovenCage(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })); mesh.position.set(0, 2.55, 0); pole.add(mesh);
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex('!', '#e0201a'), depthTest: false, transparent: true })); mark.position.set(-0.9, 3.0, 0); mark.renderOrder = 20; mark.scale.set(0.01, 0.01, 1); rig.add(mark);
  shadows(rig);
  rig.scale.setScalar(0.9);
  return {
    group,
    // pose: {run 0..1, raise 0..1 (net up over the head), alert (show "!")}
    update(t, pose) {
      const s = Math.sin(t * 12) * pose.run;
      legs[0].rotation.x = s * 0.9; legs[1].rotation.x = -s * 0.9; other.rotation.x = s * 0.8; rig.position.y = Math.abs(s) * 0.1;
      arm.rotation.x = -pose.raise * 0.35 + (1 - pose.raise) * -s * 0.6; pole.rotation.x = (1 - pose.raise) * -0.5 + pose.raise * 0.3; // raised: net held upright over the shoulder
      const m = pose.alert ? 1.5 + Math.sin(t * 14) * 0.15 : 0.01; mark.scale.set(m, m, 1);
    },
  };
}
