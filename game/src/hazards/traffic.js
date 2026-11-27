// Oncoming Lagos traffic: yellow danfo buses with a black stripe and weaving okada motorcycles.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { danfoSide, danfoFront } from '../world/textureFactory.js';
import { sfx } from '../audio/soundEngine.js';
import { createParts, partsToGroup, matAt, person, okadaParts, SKIN } from '../world/crowd.js';

export function danfo(x, d) {
  const g = new THREE.Group();
  const side = new THREE.MeshLambertMaterial({ map: danfoSide() }), front = new THREE.MeshLambertMaterial({ map: danfoFront() });
  const yellow = lam(0xf6c400), black = lam(0x161616);
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.4, 7.2), [side, side, yellow, black, front, yellow]); body.position.y = 1.8; g.add(body);
  const shell = new THREE.Mesh(new THREE.BoxGeometry(3.12, 2.52, 7.32), new THREE.MeshBasicMaterial({ color: 0x1b0f08, side: THREE.BackSide })); shell.position.y = 1.8; shell.userData.isOutline = true; g.add(shell);
  g.add(at(box(2.6, 0.2, 5.5, 0x2a2a2a), 0, 3.1, -0.4)); // roof rack
  g.add(at(box(2.2, 0.8, 1.4, 0xb4471f, 0.03), 0, 3.5, -1.5)); // luggage
  g.add(at(box(3.2, 0.3, 0.3, 0x333333), 0, 0.75, 3.7));
  for (const sx of [-1, 1]) for (const z of [-2.3, 2.3]) { const w = cyl(0.62, 0.62, 0.4, 0x111111, 0.03, 16); w.rotation.z = Math.PI / 2; w.position.set(sx * 1.45, 0.62, z); g.add(w); }
  { // conductor hanging off the back step: yellow shirt, one hand on the rack, one pointing at the road
    const P = createParts();
    person(P, matAt(0.85, 0.82, -3.95, Math.PI, 1.1), { kind: 'conductor', skin: SKIN[2], pal: [0xf6c400, 0xf6c400, 0xf6c400] });
    g.add(partsToGroup(P));
  }
  shadows(g);
  const h = {
    kind: 'danfo', x, d, group: g, active: false, speed: 16, honked: false, warn: 'dodge',
    boxes: () => [{ x: h.x, d: h.d, hw: 1.55, hd: 3.6, y0: 0, y1: 3.2 }],
    update(dt, c) {
      if (!h.active && c.tk.d > h.d - 62 && c.tk.d < h.d) { h.active = true; sfx.horn(); }
      if (h.active) { h.d -= h.speed * dt; if (h.d - c.tk.d > 18) h.x += (c.tk.x - h.x) * Math.min(1, dt * 0.8); if (!h.honked && h.d - c.tk.d < 30) { h.honked = true; sfx.horn(); } }
    },
  };
  return h;
}

export function okada(x, d) {
  const g = new THREE.Group();
  const P = createParts();
  okadaParts(P, matAt(0, 0, 0, 0, 1.3), {});
  g.add(partsToGroup(P));
  const base = x;
  const h = {
    kind: 'okada', x, d, group: g, active: false, speed: 21, honked: false, warn: 'dodge',
    boxes: () => [{ x: h.x, d: h.d, hw: 0.7, hd: 1.2, y0: 0, y1: 2.9 }],
    update(dt, c) {
      if (!h.active && c.tk.d > h.d - 52 && c.tk.d < h.d) { h.active = true; sfx.beep(); }
      if (h.active) { h.d -= h.speed * dt; h.x = Math.max(-5, Math.min(5, base + Math.sin(c.t * 2.2 + base) * 1.6)); }
    },
  };
  return h;
}
