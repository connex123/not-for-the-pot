// Third-person 3/4 chase camera: high behind-and-right of the turkey, mouse swings it around the bird.
import * as THREE from 'three';

import { state } from '../core/gameState.js';

// Boss rig: the camera hangs high and to the right of the arena, behind the midpoint between Iye and Baba Tunde.
// Baba (who chases from behind) is therefore in frame in side three-quarter view, knife raised, running at Iye,
// while the telegraphed lane strips and ovens stay visible ahead. gap = Iye's distance ahead of Baba. Mouse swing is ignored here.
export function bossRig(tk, gap) {
  const g = Math.max(3, Math.min(gap, 14)), mid = tk.d - g * 0.5;
  return { pos: [tk.x * 0.3 + 5.4, 9.0 + g * 0.1, -(mid - 14)], look: [tk.x * 0.3 - 0.8, 1.2, -(tk.d + 4)], fov: 58 };
}

export function createChaseCamera(camera) {
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), want = new THREE.Vector3(), wl = new THREE.Vector3();
  let yaw = 0, shake = 0;
  return {
    shake(a) { shake = Math.max(shake, a); },
    update(dt, tk, mouse, snap = false) {
      const ty = mouse.moved ? mouse.x * 1.3 : 0;
      yaw += (ty - yaw) * Math.min(1, dt * 4);
      const cx = 3.0 + Math.abs(yaw) * 0.0, cz = 7.6, c = Math.cos(yaw), s = Math.sin(yaw);
      want.set(tk.x * 0.8 + cx * c + cz * s, 3.9 + mouse.y * 1.5, -tk.d - cx * s + cz * c);
      wl.set(tk.x * 0.6, 1.4, -tk.d - 6.5 * (1 - Math.min(1, Math.abs(yaw)) * 0.8));
      const boss = state.bossOn && state.mode === 'play';
      if (boss) { const r = bossRig(tk, state.gap); want.set(...r.pos); wl.set(...r.look); }
      const k = snap ? 1 : 1 - Math.exp(-dt * (boss ? 5 : 9));
      pos.lerp(want, k); look.lerp(wl, k);
      camera.position.copy(pos);
      if (shake > 0.01) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; shake *= 0.88; }
      camera.lookAt(look);
    },
    cinematic(p, l, fov) { camera.position.set(...p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...l); },
  };
}
