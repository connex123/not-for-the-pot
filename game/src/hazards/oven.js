// The mama-put clay oven: glowing arched mouth, chimney, flame flicker and a lethal sideways fire burst.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows, glowMat } from '../core/toonKit.js';
import { flameTex, glowTex } from '../world/textureFactory.js';
import { sfx } from '../audio/soundEngine.js';

export function createOven(side, x, d, { decor = false, face = false } = {}) {
  const g = new THREE.Group(), inner = new THREE.Group();
  g.add(inner); g.rotation.y = face ? Math.PI / 2 : side > 0 ? Math.PI : 0; // mouth faces the lane (or the camera in a staged shot)
  const clay = 0xa8481f;
  inner.add(at(box(3.0, 2.8, 3.2, clay, 0.06), 0, 1.4, 0));
  inner.add(at(sph(1.7, clay, 0.06, 0.95, 0.55, 0.95), 0, 2.8, 0));
  inner.add(at(cyl(0.3, 0.34, 2.4, 0x2a2420, 0.04, 12), -0.5, 4.2, 0.2));
  inner.add(at(cyl(0.42, 0.34, 0.25, 0x15110f, 0.03, 12), -0.5, 5.45, 0.2));
  for (let i = 0; i < 4; i++) inner.add(at(box(3.06, 0.14, 3.26, 0x6a2a10), 0, 0.5 + i * 0.7, 0)); // soot bands
  const arch = new THREE.Shape(); arch.moveTo(-0.85, 0); arch.lineTo(0.85, 0); arch.lineTo(0.85, 0.7); arch.absarc(0, 0.7, 0.85, 0, Math.PI, false); arch.lineTo(-0.85, 0);
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(arch), new THREE.MeshBasicMaterial({ color: 0x120804 })); dark.rotation.y = Math.PI / 2; dark.position.set(1.52, 0.35, 0); inner.add(dark);
  const hot = new THREE.Mesh(new THREE.ShapeGeometry(arch), new THREE.MeshBasicMaterial({ color: 0xff8a14 })); hot.rotation.y = Math.PI / 2; hot.scale.set(0.78, 0.82, 1); hot.position.set(1.54, 0.45, 0); inner.add(hot);
  const frame = box(0.3, 0.3, 2.1, 0x3a1a0c, 0.02); frame.position.set(1.55, 0.3, 0); inner.add(frame);
  const flames = [];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), glowMat(0xffffff, 0.95, flameTex())); f.rotation.y = Math.PI / 2; f.position.set(1.58 + i * 0.01, 0.8, (i - 1) * 0.42); inner.add(f); flames.push(f);
  }
  // heat glow spilling onto the floor and a haze halo above
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), glowMat(0xff7a10, 0.2, glowTex())); spill.rotation.x = -Math.PI / 2; spill.position.set(4, 0.06, 0); inner.add(spill);
  const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffa040, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })); haze.scale.set(5, 4, 1); haze.position.set(1.8, 2.2, 0); inner.add(haze);
  // lethal jet: stacked cones along +x
  const jet = new THREE.Group(); jet.position.set(1.6, 0.95, 0); inner.add(jet);
  const cones = [[1.0, 0xe63a08, 0.6], [0.7, 0xff8a10, 0.6], [0.4, 0xffd860, 0.7]].map(([r, c, o]) => {
    const geo = new THREE.ConeGeometry(r, 1, 16, 1, true); geo.rotateZ(-Math.PI / 2); geo.translate(0.5, 0, 0);
    const m = new THREE.Mesh(geo, glowMat(c, o)); m.material.side = THREE.DoubleSide; jet.add(m); return m;
  });
  jet.visible = false;
  shadows(g);
  g.traverse((o) => { if (o.isMesh && o.material.blending === THREE.AdditiveBlending) o.castShadow = false; });

  const h = {
    kind: 'oven', x, d, group: g, side, decor, state: 'idle', st: 0, len: 0, done: false, warn: 'fire',
    setState(s, t = 0) { h.state = s; h.st = t; },
    boxes() {
      if (h.state !== 'fire' || h.len < 0.6) return [];
      const cx = h.x + side * -(h.reach ? 0 : 0);
      const x0 = side < 0 ? h.x + 1.55 : h.x - 1.55 - h.len;
      return [{ x: x0 + h.len / 2, d: h.d, hw: h.len / 2, hd: 1.35, y0: 0, y1: 2.6, lethal: true, kind: 'oven' }];
    },
    update(dt, c) {
      const ahead = h.d - c.tk.d;
      if (!decor && h.state === 'idle' && !h.done && ahead < 22 && ahead > 3) { h.setState('tell', 0); sfx.ovenTell(); }
      h.st += dt;
      if (h.state === 'tell' && h.st > 0.85) { h.setState('fire', 0); sfx.oven(); }
      else if (h.state === 'fire' && h.st > 1.0) { h.setState('cool', 0); h.done = true; }
      else if (h.state === 'cool' && h.st > 0.5) h.setState('idle', 0);
      const t = c.t;
      h.len = h.state === 'fire' ? 6.6 * Math.min(1, h.st / 0.22) * (h.st > 0.8 ? Math.max(0, 1 - (h.st - 0.8) / 0.2) : 1) : 0;
      jet.visible = h.len > 0.05;
      cones.forEach((m, i) => { m.scale.set(h.len * (1 - i * 0.12), 1 + Math.sin(t * 40 + i) * 0.12, 1 + Math.cos(t * 33 + i) * 0.12); });
      const tell = h.state === 'tell' ? Math.min(1, h.st / 0.85) : h.state === 'fire' ? 1 : 0;
      hot.material.color.setHex(tell > 0.4 ? 0xffd040 : 0xff8a14);
      flames.forEach((f, i) => { const k = 1 + tell * 0.9 + Math.sin(t * 13 + i * 2) * 0.12; f.scale.set(k, k * (1 + Math.sin(t * 9 + i) * 0.1), 1); });
      spill.material.opacity = 0.2 + tell * 0.25; haze.material.opacity = 0.25 + tell * 0.35;
      if (h.state === 'tell') g.position.x = h.x + Math.sin(t * 90) * 0.03;
    },
  };
  return h;
}
