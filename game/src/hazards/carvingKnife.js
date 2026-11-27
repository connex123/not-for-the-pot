// The giant chrome carving knife: hovers, glints, shows a red strike band, slams down edge-first, sticks, lifts away.
import * as THREE from 'three';
import { box, sph, lam, at, shadows, glowMat } from '../core/toonKit.js';
import { glintTex, chromeTex } from '../world/textureFactory.js';
import { sfx } from '../audio/soundEngine.js';

const LEN = 5.2, HOVER = 4.2;
export function createKnife(dir, x, d) {
  const g = new THREE.Group(), k = new THREE.Group();
  g.add(k); g.rotation.y = dir > 0 ? 0 : Math.PI;
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(3.8, 0); s.quadraticCurveTo(5.0, 0.1, LEN, 0.95); s.lineTo(3.4, 1.18); s.lineTo(0, 1.3); s.lineTo(0, 0); // slimmer, tapered, clear point
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }); geo.translate(0, 0, -0.07);
  const steel = new THREE.MeshPhongMaterial({ map: chromeTex(), color: 0xf4f8fb, specular: 0xffffff, shininess: 140, emissive: 0x33414c });
  const blade = new THREE.Mesh(geo, steel); k.add(blade);
  const out = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1b0f08, side: THREE.BackSide })); out.scale.set(1.02, 1.1, 2.6); out.position.set(-0.05, -0.05, 0); out.userData.isOutline = true; k.add(out);
  k.add(at(box(4.4, 0.12, 0.22, 0xffffff), 2.1, 0.14, 0)); // bright bevel
  k.add(at(box(0.4, 1.7, 0.42, 0xb8c0c6, 0.02), -0.15, 0.7, 0)); // bolster
  k.add(at(box(2.5, 0.95, 0.5, 0xc2762c, 0.05), -1.6, 0.85, 0)); // wooden handle, warm honey wood
  k.add(at(box(0.18, 1.05, 0.54, 0x2a160a, 0.03), -2.9, 0.85, 0)); // end cap
  for (const rx of [-0.8, -1.6, -2.4]) k.add(at(sph(0.11, 0xf2b84b), rx, 0.85, 0.28));
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); glint.scale.set(1.6, 1.6, 1); glint.position.set(4.7, 0.9, 0.2); k.add(glint);
  const band = new THREE.Mesh(new THREE.PlaneGeometry(LEN, 2.4), glowMat(0xff2a1a, 0.5)); band.rotation.x = -Math.PI / 2; band.position.set(LEN / 2, 0.05, 0); g.add(band);
  shadows(k);
  const h = {
    kind: 'knife', x, d, dir, group: g, hover: HOVER, state: 'idle', st: 0, y: HOVER, done: false, warn: 'knife',
    setState(s2, t = 0) { h.state = s2; h.st = t; },
    boxes() {
      const x0 = dir > 0 ? h.x : h.x - LEN;
      if (h.state === 'slam' && h.y < 1.6) return [{ x: x0 + LEN / 2, d: h.d, hw: LEN / 2, hd: 0.9, y0: 0, y1: 3, lethal: true, kind: 'knife' }];
      if (h.state === 'stuck') return [{ x: x0 + LEN / 2, d: h.d, hw: LEN / 2, hd: 0.3, y0: 0, y1: 1.4 }];
      return [];
    },
    update(dt, c) {
      const ahead = h.d - c.tk.d; h.st += dt;
      if (h.state === 'idle' && !h.done && ahead < 15 && ahead > 4) { h.setState('tell', 0); sfx.ovenTell(); }
      if (h.state === 'tell' && h.st > 0.8) { h.setState('slam', 0); sfx.knife(); }
      else if (h.state === 'slam' && h.st > 0.12) h.setState('stuck', 0);
      else if (h.state === 'stuck' && h.st > 0.9) { h.setState('lift', 0); h.done = true; }
      else if (h.state === 'lift' && h.st > 0.5) h.setState('idle', 0);
      const t = c.t;
      if (h.state === 'idle') h.y = h.hover + Math.sin(t * 2 + h.d) * 0.15;
      if (h.state === 'tell') h.y = h.hover + 0.5 + Math.sin(h.st * 50) * 0.06;
      if (h.state === 'slam') h.y = (h.hover + 0.5) * (1 - Math.min(1, h.st / 0.1) ** 2);
      if (h.state === 'stuck') h.y = 0;
      if (h.state === 'lift') h.y = h.hover * Math.min(1, h.st / 0.5);
      k.position.y = h.y; k.rotation.z = h.state === 'stuck' ? 0.04 : h.state === 'tell' ? -0.24 : Math.sin(t * 1.5 + h.d) * 0.03;
      band.visible = (h.state === 'tell' || h.state === 'slam');
      band.material.opacity = 0.25 + Math.abs(Math.sin(h.st * 14)) * 0.45;
      const gl = h.state === 'tell' ? 1.6 + Math.sin(h.st * 30) * 0.5 : 0.9 + Math.sin(t * 4 + h.d) * 0.3; glint.scale.set(gl, gl, 1); glint.material.opacity = h.state === 'stuck' ? 0 : 1;
    },
  };
  return h;
}
