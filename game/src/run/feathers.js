// Feather and spark bursts: a small pool of flat quads that fly, fall and fade.
import * as THREE from 'three';

export function createFeathers(scene, count = 60) {
  const geo = new THREE.PlaneGeometry(0.34, 0.14);
  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xb4471f, side: THREE.DoubleSide, transparent: true }));
    m.visible = false; scene.add(m); items.push({ m, v: new THREE.Vector3(), life: 0, spin: 0 });
  }
  let next = 0;
  return {
    burst(x, y, z, n = 18, colors = [0xb4471f, 0xd0802f, 0xf3dcae]) {
      for (let i = 0; i < n; i++) {
        const it = items[next++ % count];
        it.m.position.set(x, y, z); it.m.material.color.setHex(colors[i % colors.length]); it.m.material.opacity = 1; it.m.visible = true;
        it.v.set((Math.random() - 0.5) * 9, 3 + Math.random() * 6, (Math.random() - 0.5) * 9); it.life = 1.4; it.spin = (Math.random() - 0.5) * 14;
      }
    },
    update(dt) {
      for (const it of items) if (it.life > 0) {
        it.life -= dt; it.v.y -= 9 * dt; it.m.position.addScaledVector(it.v, dt); it.v.multiplyScalar(1 - dt * 0.8);
        it.m.rotation.x += it.spin * dt; it.m.rotation.z += it.spin * dt; it.m.material.opacity = Math.min(1, it.life);
        if (it.m.position.y < 0.05) { it.m.position.y = 0.05; it.v.set(0, 0, 0); }
        if (it.life <= 0) it.m.visible = false;
      }
    },
  };
}
