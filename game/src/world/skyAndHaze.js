// Harmattan sky dome, low gold sun, distant dusty skyline (hidden in fog) and the scene lights.
import * as THREE from 'three';
import { box, lam, glowMat } from '../core/toonKit.js';
import { skyTex, glowTex } from './textureFactory.js';
import { mulberry32 } from '../core/rng.js';
import { COURTYARD_END } from '../core/config.js';

export const FOG_COLOR = 0xeed9a8;

export function createSkyAndHaze(scene, renderer) {
  scene.background = new THREE.Color(FOG_COLOR);
  scene.fog = new THREE.Fog(FOG_COLOR, 55, 210);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -10; scene.add(dome);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff0b0, fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sun.scale.set(180, 180, 1); scene.add(sun);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(14, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false, transparent: true, opacity: 0.9 }));
  scene.add(disc);

  // skyline of dusty blocks along both sides of the whole route
  const r = mulberry32(77), cols = [0xc9a977, 0xb89a72, 0xd8bd8a, 0xa88c68, 0xd1b07c];
  for (let d = -40; d < COURTYARD_END + 120; d += 14) for (const s of [-1, 1]) {
    const w = 8 + r() * 12, h = 10 + r() * 34, b = box(w, h, 9 + r() * 8, cols[Math.floor(r() * cols.length)]);
    b.position.set(s * (34 + r() * 40), h / 2, -d - r() * 10); scene.add(b);
  }
  const hemi = new THREE.HemisphereLight(0xfff0d0, 0xb9824a, 1.55); scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xffe2a0, 2.5);
  sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.04;
  const sc = sunL.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 120;
  scene.add(sunL, sunL.target);
  return {
    follow(camera, focus) {
      dome.position.copy(camera.position);
      sun.position.set(camera.position.x + 160, 120, camera.position.z - 330); disc.position.set(camera.position.x + 90, 66, camera.position.z - 180); disc.lookAt(camera.position);
      sunL.target.position.set(focus.x, 0, focus.z); sunL.position.set(focus.x + 15, 26, focus.z + 7);
      sunL.target.updateMatrixWorld();
    },
    setIndoor(k) { hemi.intensity = 1.55 - k * 0.25; },
  };
}
