// A parked danfo whose conductor hangs out of the door shouting "OYA OYA!" and snatches at a turkey that passes too close.
import * as THREE from 'three';
import { box, sph, cyl, at, shadows } from '../core/toonKit.js';
import { bubbleTex } from '../world/textureFactory.js';
import { sfx } from '../audio/soundEngine.js';
import { danfo } from './traffic.js';

export function conductorBus(x, d) {
  const h = danfo(x, d), side = Math.sign(x) || 1, inward = -side; // inward = toward the lane centre
  const g = h.group;
  const man = new THREE.Group(); man.position.set(inward * 1.55, 2.2, -1.0); g.add(man);
  man.add(at(cyl(0.34, 0.4, 1.0, 0xf6c400, 0.03, 10), inward * 0.25, 0, 0)); man.children[0].rotation.z = inward * -0.7;
  man.add(at(sph(0.28, 0x6b3d24, 0.04), inward * 0.75, 0.55, 0));
  const reach = new THREE.Group(); reach.position.set(inward * 0.3, 0.2, 0); man.add(reach);
  const armMesh = cyl(0.11, 0.1, 1, 0x6b3d24, 0.03, 8); armMesh.rotation.z = Math.PI / 2; armMesh.position.x = inward * 0.5; reach.add(armMesh);
  const hand = sph(0.24, 0x6b3d24, 0.04); reach.add(hand);
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex('!', '#e0201a'), depthTest: false, transparent: true })); mark.position.set(inward * 0.9, 1.7, 0); mark.renderOrder = 20; mark.scale.set(0.01, 0.01, 1); man.add(mark);
  shadows(man);
  h.conductor = true; h.active = false; h.speed = 0; let ext = 0, shouted = false, grabbed = false;
  const bodyBoxes = h.boxes;
  h.boxes = () => {
    const b = bodyBoxes();
    if (ext > 0.7) b.push({ x: h.x + inward * 2.9, d: h.d + 1.0, hw: 1.5, hd: 1.0, y0: 0, y1: 1.6, kind: 'conductor' });
    return b;
  };
  h.update = (dt, c) => {
    const ahead = h.d - c.tk.d; // metres until the turkey is level with the door
    const want = h.pinned ?? (ahead < 9.5 && ahead > -2 ? 1 : 0); // pinned: posed arm for staged shots
    if (h.pinned != null) shouted = true;
    if (ahead < 24 && ahead > 3 && !shouted) { shouted = true; sfx.horn(); }
    ext += (want - ext) * Math.min(1, dt * 9);
    if (want && !grabbed && ext > 0.7) { grabbed = true; sfx.net(); }
    reach.scale.x = Math.max(0.05, ext * 2.8); hand.position.x = inward; hand.scale.x = 1 / reach.scale.x;
    const m = shouted && (h.pinned != null || (ahead > -2 && ahead < 22)) ? 1.4 + Math.sin(c.t * 14) * 0.15 : 0.01; mark.scale.set(m, m, 1);
    man.rotation.z = inward * Math.sin(c.t * 5 + d) * 0.05;
  };
  return h;
}
