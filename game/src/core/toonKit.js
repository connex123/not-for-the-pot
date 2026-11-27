// Tiny mesh helpers: cached Lambert materials, primitives and an inverted-hull comic outline.
import * as THREE from 'three';

const mats = new Map();
export function lam(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) mats.set(key, new THREE.MeshLambertMaterial({ color, ...extra }));
  return mats.get(key);
}
export function glowMat(color, opacity = 1, map = null) {
  return new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
}
export const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1b0f08, side: THREE.BackSide });

function shellGeo(geo, t) {
  if (geo.type === 'BoxGeometry') {
    const p = geo.parameters;
    return new THREE.BoxGeometry(p.width + t * 2, p.height + t * 2, p.depth + t * 2);
  }
  const g = geo.clone();
  const pos = g.attributes.position, nor = g.attributes.normal;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * t, pos.getY(i) + nor.getY(i) * t, pos.getZ(i) + nor.getZ(i) * t);
  return g;
}
export function mesh(geo, mat, outline = 0) {
  const m = new THREE.Mesh(geo, typeof mat === 'number' ? lam(mat) : mat);
  if (outline) {
    const s = new THREE.Mesh(shellGeo(geo, outline), OUTLINE);
    s.userData.isOutline = true;
    m.add(s);
  }
  return m;
}
export const box = (w, h, d, mat, o = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat, o);
export const sph = (r, mat, o = 0, sx = 1, sy = 1, sz = 1) => {
  const m = mesh(new THREE.SphereGeometry(r, 20, 14), mat, o);
  m.scale.set(sx, sy, sz);
  return m;
};
export const cyl = (rt, rb, h, mat, o = 0, seg = 16) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, o);
export function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }
export function shadows(root, cast = true, receive = false) {
  root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) { o.castShadow = cast; o.receiveShadow = receive; } });
  return root;
}
export function instanced(geo, mat, list) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  const m = new THREE.Matrix4();
  list.forEach((l, i) => { m.compose(new THREE.Vector3(l[0], l[1], l[2]), new THREE.Quaternion(), new THREE.Vector3(l[3] || 1, l[4] || 1, l[5] || 1)); im.setMatrixAt(i, m); });
  return im;
}
