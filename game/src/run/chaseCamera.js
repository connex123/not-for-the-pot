// Third-person 3/4 chase camera: high behind-and-right of the turkey, mouse swings it around the bird.
import * as THREE from 'three';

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
      const k = snap ? 1 : 1 - Math.exp(-dt * 9);
      pos.lerp(want, k); look.lerp(wl, k);
      camera.position.copy(pos);
      if (shake > 0.01) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; shake *= 0.88; }
      camera.lookAt(look);
    },
    cinematic(p, l, fov) { camera.position.set(...p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...l); },
  };
}
