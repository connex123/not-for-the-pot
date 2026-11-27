// Low-poly Lagos street life: every figure, bike and bus is recorded as coloured primitives into
// merged meshes (plus a merged ink outline), so a packed street costs a handful of draw calls.
import * as THREE from 'three';
import { OUTLINE } from '../core/toonKit.js';

const GEO = {};
const geo = (k) => GEO[k] || (GEO[k] = {
  box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 8, 6), cyl: new THREE.CylinderGeometry(1, 1, 1, 8), cone: new THREE.CylinderGeometry(0.6, 1, 1, 8),
}[k].toNonIndexed());

const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _nv = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const _c = new THREE.Color();

export function createParts() { return { pos: [], nor: [], col: [], opos: [] }; }

// One primitive: kind, local position, local size (box w/h/d, others radius-x/height/radius-z), euler rotation or quaternion, hex colour.
export function part(P, M, kind, p, s, r, color, outline = 0.035) {
  _q.copy(r && r.isQuaternion ? r : _q.setFromEuler(_e.set(...(r || [0, 0, 0]))));
  _m.compose(_p.set(...p), _q, _s.set(...s)).premultiply(M);
  _n.getNormalMatrix(_m);
  _c.setHex(color);
  const g = geo(kind), pa = g.attributes.position, na = g.attributes.normal;
  for (let i = 0; i < pa.count; i++) {
    _v.fromBufferAttribute(pa, i).applyMatrix4(_m);
    _nv.fromBufferAttribute(na, i).applyMatrix3(_n).normalize();
    P.pos.push(_v.x, _v.y, _v.z); P.nor.push(_nv.x, _nv.y, _nv.z); P.col.push(_c.r, _c.g, _c.b);
    P.opos.push(_v.x + _nv.x * outline, _v.y + _nv.y * outline, _v.z + _nv.z * outline);
  }
}
const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
// A cylinder (or cone) running from point a to point b.
export function limb(P, M, a, b, rad, color, kind = 'cyl', outline = 0.03) {
  _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = _d.length(); const q = new THREE.Quaternion().setFromUnitVectors(UP, _d.normalize());
  part(P, M, kind, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [rad, len, rad], q, color, outline);
}

const lim = new THREE.MeshLambertMaterial({ vertexColors: true });
export function partsToGroup(P, cast = true) {
  const g = new THREE.Group();
  if (!P.pos.length) return g;
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(P.nor, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(P.col, 3));
  const m = new THREE.Mesh(bg, lim); m.castShadow = cast; g.add(m);
  // ink outline: hulls pushed along normals, drawn inside out (same recipe as toonKit)
  const og = new THREE.BufferGeometry();
  og.setAttribute('position', new THREE.Float32BufferAttribute(P.opos, 3));
  const o = new THREE.Mesh(og, OUTLINE); o.userData.isOutline = true; g.add(o);
  return g;
}

export const matAt = (x, y, z, yaw = 0, sc = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), new THREE.Vector3(sc, sc, sc));

export const SKIN = [0x5a331f, 0x6b3d24, 0x7d4a2b, 0x4a2a18, 0x8a5430];
// [dress, trim, gele/head]: ankara and aso-ebi palettes
export const ANK = [[0xc8102e, 0xf4b41a, 0x1b2a8f], [0x10894a, 0xf6d23a, 0xc8102e], [0x1b2a8f, 0xf29a1a, 0x10894a], [0xe36414, 0x2a9d8f, 0xf4b41a], [0x7b2d8b, 0xf6d23a, 0x10894a], [0x0f7a7a, 0xe9496b, 0xf4b41a], [0xf4b41a, 0x1b2a8f, 0xc8102e], [0xe9496b, 0x1b2a8f, 0xfff2d0], [0x2a9d8f, 0xc8102e, 0xf6d23a]];
const GOODS = [0xd2321a, 0xf29a1a, 0x3f8a3a, 0xf6d23a, 0x8a4a22];

// kind: 'walk' | 'browse' | 'trader' | 'hawker' | 'conductor'. Figures face local +z. M carries position, yaw, scale.
export function person(P, M, o) {
  const { kind, skin, pal, female, phase = 0 } = o;
  const [a, b, c] = pal;
  const sw = kind === 'walk' || kind === 'hawker' ? Math.sin(phase) * 0.4 : 0;
  const lean = kind === 'conductor' ? 0.0 : 0;
  if (female) {
    part(P, M, 'cone', [0, 0.62, 0], [0.48, 1.2, 0.4], null, a);
    part(P, M, 'cyl', [0, 0.1, 0], [0.12, 0.08, 0.12], null, skin, 0); // visible feet hint
  } else {
    const trous = kind === 'conductor' ? 0x3a3f4a : 0x2c3350;
    for (const s of [-1, 1]) { limb(P, M, [s * 0.11, 0.9, 0], [s * 0.11, 0.06, s * sw], 0.1, trous); part(P, M, 'box', [s * 0.11, 0.04, s * sw + 0.06], [0.14, 0.08, 0.26], null, 0x1a1a1a, 0.02); }
  }
  const shirt = kind === 'conductor' ? 0xf6c400 : female ? b : a;
  part(P, M, 'cyl', [0, 1.3 + lean, 0], [0.26, 0.62, 0.19], null, shirt);
  if (!female && kind !== 'conductor') part(P, M, 'cyl', [0, 1.1, 0], [0.265, 0.12, 0.195], null, b, 0); // ankara trim band
  part(P, M, 'sph', [0, 1.8, 0], [0.17, 0.2, 0.17], null, skin);
  const sh = 0.3;
  if (kind === 'hawker') {
    limb(P, M, [sh, 1.55, 0], [0.24, 2.05, 0], 0.075, skin); limb(P, M, [-sh, 1.55, 0], [-0.33, 1.0, sw * 0.8], 0.075, skin);
    part(P, M, 'cyl', [0, 2.1, 0], [0.44, 0.1, 0.44], null, 0xb9c4c9); part(P, M, 'cyl', [0, 2.18, 0], [0.4, 0.07, 0.4], null, 0x7e8a90, 0);
    for (let k = 0; k < 4; k++) part(P, M, 'sph', [Math.cos(k * 1.7 + phase) * 0.18, 2.34 + (k % 2) * 0.04, Math.sin(k * 1.7 + phase) * 0.18], [0.14, 0.14, 0.14], null, GOODS[(k + (o.i || 0)) % 5], 0.02);
  } else if (kind === 'conductor') {
    limb(P, M, [sh, 1.55, 0], [0.5, 2.15, 0.1], 0.08, SKIN[1]); limb(P, M, [-sh, 1.55, 0], [-0.78, 1.55, 0.35], 0.08, SKIN[1]);
    part(P, M, 'cyl', [0, 1.97, 0], [0.19, 0.09, 0.19], null, 0xf6c400); part(P, M, 'box', [0, 1.93, 0.17], [0.22, 0.03, 0.14], null, 0x161616, 0);
  } else if (kind === 'trader' || kind === 'browse') {
    limb(P, M, [sh, 1.55, 0], [0.3, 1.2, 0.5], 0.075, skin); limb(P, M, [-sh, 1.55, 0], [-0.3, 1.25, 0.45], 0.075, skin);
  } else {
    limb(P, M, [sh, 1.55, 0], [0.34, 1.02, -sw * 0.9], 0.075, skin); limb(P, M, [-sh, 1.55, 0], [-0.34, 1.02, sw * 0.9], 0.075, skin);
    if (o.bag) part(P, M, 'box', [0.38, 0.95, -sw * 0.9], [0.22, 0.3, 0.3], null, o.bag);
  }
  if (kind !== 'hawker' && kind !== 'conductor') {
    if (female) { part(P, M, 'sph', [0, 1.98, -0.02], [0.3, 0.17, 0.26], null, c); part(P, M, 'sph', [0.1, 2.1, -0.06], [0.14, 0.12, 0.12], null, c, 0.02); }
    else part(P, M, 'cyl', [0, 1.96, 0], [0.18, 0.08, 0.18], null, o.cap || c);
  } else if (kind === 'hawker') part(P, M, 'sph', [0, 1.98, 0], [0.19, 0.06, 0.19], null, c, 0);
}

// An okada: motorcycle, rider with helmet, arms on the bars. Faces +z. Wheel radius 0.46.
export function okadaParts(P, M, o = {}) {
  const red = o.body || 0xc8102e, shirt = o.shirt || 0x1b8a4a, helm = o.helmet || 0xf5a31a, skin = o.skin || 0x6b3d24;
  for (const z of [-0.82, 0.82]) {
    part(P, M, 'cyl', [0, 0.46, z], [0.46, 0.17, 0.46], [0, 0, Math.PI / 2], 0x141414, 0.03);
    part(P, M, 'cyl', [0, 0.46, z], [0.2, 0.22, 0.2], [0, 0, Math.PI / 2], 0xcfd3d6, 0.02);
  }
  for (const s of [-1, 1]) limb(P, M, [s * 0.1, 0.46, 0.82], [s * 0.1, 1.38, 0.52], 0.045, 0x8a9094, 'cyl', 0.02);
  part(P, M, 'box', [0, 1.42, 0.5], [0.95, 0.06, 0.07], null, 0x1c1c1c, 0.02); // handlebar
  for (const s of [-1, 1]) { part(P, M, 'cyl', [s * 0.5, 1.42, 0.5], [0.05, 0.16, 0.05], [0, 0, Math.PI / 2], 0x111111, 0); part(P, M, 'box', [s * 0.18, 1.5, 0.52], [0.1, 0.1, 0.04], null, 0x222222, 0); }
  part(P, M, 'sph', [0, 1.22, 0.7], [0.15, 0.15, 0.12], null, 0xfff2b0, 0.02); // headlamp
  part(P, M, 'box', [0, 0.82, -0.1], [0.3, 0.32, 1.2], null, red); // frame
  part(P, M, 'sph', [0, 1.12, 0.3], [0.26, 0.2, 0.42], null, red); // tank
  part(P, M, 'box', [0, 0.58, 0.1], [0.34, 0.3, 0.45], null, 0x3a3a3f); // engine
  part(P, M, 'box', [0, 1.08, -0.5], [0.36, 0.12, 0.8], null, 0x151515); // seat
  part(P, M, 'box', [0, 1.0, -1.05], [0.3, 0.06, 0.4], null, 0x4a4a4a, 0.02); // rack
  limb(P, M, [0.2, 0.42, 0.3], [0.22, 0.52, -1.0], 0.06, 0xb0b6ba, 'cyl', 0.02); // exhaust
  part(P, M, 'sph', [0, 1.28, -1.05], [0.3, 0.26, 0.3], null, o.cargo || 0xa88a52); // parcel / sack on the rack
  part(P, M, 'box', [0.34, 0.55, 0.9], [0.02, 0.2, 0.3], null, 0xf6c400, 0); // yellow side plate
  const hip = [0, 1.22, -0.5], sho = [0, 2.0, -0.28];
  limb(P, M, hip, sho, 0.25, shirt);
  part(P, M, 'sph', [0, 1.84, -0.3], [0.27, 0.22, 0.2], null, shirt, 0.02);
  for (const s of [-1, 1]) {
    limb(P, M, [s * 0.15, 1.2, -0.5], [s * 0.32, 1.1, 0.1], 0.1, 0x2c3350); limb(P, M, [s * 0.32, 1.1, 0.1], [s * 0.3, 0.52, 0.12], 0.085, 0x2c3350);
    part(P, M, 'box', [s * 0.3, 0.46, 0.2], [0.13, 0.1, 0.3], null, 0x1a1a1a, 0.02);
    limb(P, M, [s * 0.27, 1.9, -0.28], [s * 0.4, 1.62, 0.12], 0.075, shirt, 'cyl', 0.02); limb(P, M, [s * 0.4, 1.62, 0.12], [s * 0.46, 1.42, 0.5], 0.065, skin, 'cyl', 0.02);
  }
  part(P, M, 'sph', [0, 2.28, -0.22], [0.2, 0.22, 0.2], null, skin);
  part(P, M, 'sph', [0, 2.36, -0.22], [0.27, 0.23, 0.27], null, helm, 0.03); // helmet
  part(P, M, 'box', [0, 2.3, -0.02], [0.3, 0.1, 0.1], null, 0x1a1a1a, 0); // visor
}

// A parked / queued danfo (yellow, black stripe, window row). Faces +z.
export function danfoParts(P, M, o = {}) {
  part(P, M, 'box', [0, 1.7, 0], [3.0, 2.3, 7.2], null, 0xf6c400);
  part(P, M, 'box', [0, 1.2, 0], [3.04, 0.32, 7.24], null, 0x161616, 0);
  part(P, M, 'box', [0, 0.82, 0], [3.04, 0.3, 7.24], null, 0xe3ad00, 0);
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) part(P, M, 'box', [s * 1.51, 2.15, -2.7 + k * 1.3], [0.04, 0.8, 0.95], null, 0x26323c, 0);
  part(P, M, 'box', [0, 2.15, 3.61], [2.6, 0.85, 0.04], null, 0x26323c, 0);
  part(P, M, 'box', [0, 3.0, -0.4], [2.6, 0.18, 5.5], null, 0x2a2a2a, 0.02);
  part(P, M, 'box', [0, 3.4, -1.4 + (o.v || 0) * 1.2], [2.2, 0.8, 1.4], null, [0xb4471f, 0x4a8fd0, 0xc8102e][(o.v || 0) % 3]);
  part(P, M, 'box', [0, 0.75, 3.7], [3.2, 0.3, 0.3], null, 0x333333, 0.02);
  for (const s of [-1, 1]) for (const z of [-2.3, 2.3]) part(P, M, 'cyl', [s * 1.45, 0.62, z], [0.62, 0.4, 0.62], [0, 0, Math.PI / 2], 0x111111, 0.03);
  for (const s of [-1, 1]) part(P, M, 'sph', [s * 1.0, 0.95, 3.62], [0.17, 0.17, 0.08], null, 0xfff8c0, 0);
}

// Seeded, chunked crowd store: figures land in 60 m chunks so each chunk is culled on its own.
export function createCrowd(parent) {
  const chunks = new Map();
  const at = (d) => { const k = Math.floor(d / 60); if (!chunks.has(k)) chunks.set(k, createParts()); return chunks.get(k); };
  return {
    at,
    finish() {
      const root = new THREE.Group();
      for (const P of chunks.values()) root.add(partsToGroup(P));
      parent.add(root);
      return root;
    },
  };
}
