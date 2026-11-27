// Oncoming Lagos traffic: yellow danfo buses with a black stripe and weaving okada motorcycles.
import * as THREE from 'three';
import { box, sph, cyl, lam, at, shadows } from '../core/toonKit.js';
import { danfoSide, danfoFront } from '../world/textureFactory.js';
import { sfx } from '../audio/soundEngine.js';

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
  for (const z of [-0.8, 0.8]) { const w = cyl(0.45, 0.45, 0.2, 0x111111, 0.03, 14); w.rotation.z = Math.PI / 2; w.position.set(0, 0.45, z); g.add(w); }
  g.add(at(box(0.4, 0.5, 1.7, 0xc8102e, 0.04), 0, 0.95, 0));
  g.add(at(box(0.5, 0.15, 0.8, 0x222222, 0.03), 0, 1.3, 0.3));
  g.add(at(sph(0.2, 0xfff2b0, 0.02), 0, 1.35, -0.95)); // headlamp
  g.add(at(box(1.1, 0.08, 0.1, 0x222222), 0, 1.6, -0.75));
  g.add(at(sph(0.42, 0x1b8a4a, 0.04, 1, 1.4, 0.8), 0, 1.9, 0.25)); // rider shirt
  g.add(at(sph(0.28, 0x6b3d24, 0.03), 0, 2.55, 0.15));
  g.add(at(sph(0.34, 0xf2b84b, 0.03, 1, 0.7, 1), 0, 2.74, 0.15)); // helmet, okada-yellow
  g.add(at(sph(0.38, 0xa88a52, 0.04, 1, 1.1, 1), 0, 1.7, 0.95)); // sack of yams
  shadows(g);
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
