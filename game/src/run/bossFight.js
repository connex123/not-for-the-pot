// The kitchen finale: Baba Tunde's three-phase boss fight. Phase 1 knife swipes and phase 2 oven blasts hit telegraphed lanes
// (red strip, then strike); phase 3 is a cornered double lunge. Every attack survived drains the boss bar; reach the back door.
import * as THREE from 'three';
import { glowMat, box } from '../core/toonKit.js';
import { glowTex, flameTex, chromeTex } from '../world/textureFactory.js';
import { BOSS_START } from '../core/config.js';
import { sfx } from '../audio/soundEngine.js';

export const LANES = [-3.4, 0, 3.4];
const HW = 1.75, HD = 2.4, WARN_AHEAD = 40, STRIKE_AHEAD = 9, STRIKE_TIME = 0.55;
export const PHASES = [{ name: 'PHASE 1 · KNIFE SWIPES', color: '#cfe6ff' }, { name: 'PHASE 2 · OVEN BLASTS', color: '#ff9a3a' }, { name: 'PHASE 3 · FINAL LUNGE', color: '#ff4a3a' }];
// d is the distance of the lane strike; lanes are indexes into LANES (never all three, so a safe lane always exists).
export const ATTACKS = [
  { d: 930, kind: 'knife', lanes: [1] }, { d: 955, kind: 'knife', lanes: [0, 1] }, { d: 980, kind: 'knife', lanes: [1, 2] }, { d: 1002, kind: 'knife', lanes: [0, 2] },
  { d: 1024, kind: 'oven', lanes: [0, 1] }, { d: 1044, kind: 'oven', lanes: [1, 2] }, { d: 1062, kind: 'oven', lanes: [0, 2] },
  { d: 1074, kind: 'lunge', lanes: [] }, { d: 1088, kind: 'lunge', lanes: [] },
];

export function createBossFight({ scene, tk, brain, hooks }) {
  const group = new THREE.Group(); scene.add(group);
  const steel = new THREE.MeshPhongMaterial({ map: chromeTex(), color: 0xf4f8fb, specular: 0xffffff, shininess: 140, emissive: 0x33414c });
  const fire = [0xe63a08, 0xff8a10, 0xffd860];
  // one visual per attack lane: red floor strip + blade/flame that appears on strike
  const marks = [];
  for (const [ai, a] of ATTACKS.entries()) for (const li of a.lanes) {
    const g = new THREE.Group(); g.position.set(LANES[li], 0, -a.d); g.visible = false; group.add(g);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), new THREE.MeshBasicMaterial({ color: a.kind === 'oven' ? 0xff6a00 : 0xe8081a, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); strip.rotation.x = -Math.PI / 2; strip.position.y = 0.08; g.add(strip);
    const chev = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), glowMat(0xffffff, 0.9, glowTex())); chev.rotation.x = -Math.PI / 2; chev.position.y = 0.1; g.add(chev);
    const hit = new THREE.Group(); hit.visible = false; g.add(hit);
    if (a.kind === 'knife') { const b = new THREE.Mesh(new THREE.BoxGeometry(HW * 1.9, 3.2, 0.22), steel); b.position.y = 1.7; hit.add(b); hit.add(box(HW * 1.9, 0.6, 0.5, 0xc2762c, 0.03)); hit.children[1].position.y = 3.5; }
    else for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(HW * (1 - k * 0.28), 5.2 - k * 0.9, 14, 1, true), new THREE.MeshBasicMaterial({ color: fire[k], transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); c.position.y = 2.6 - k * 0.3; hit.add(c); }
    marks.push({ ai, li, g, strip, chev, hit });
  }
  const s = { attacks: ATTACKS.length, done: 0, phase: 0, active: false, resolved: new Set(), struck: new Set(), hitDone: new Set(), t: 0, lungeSent: new Set() };
  const api = {
    total: ATTACKS.length,
    get remaining() { return Math.max(0, 1 - s.done / ATTACKS.length); },
    get phase() { return s.phase; },
    get active() { return s.active; },
    get doneCount() { return s.done; },
    reset() { s.done = 0; s.phase = 0; s.active = false; s.resolved.clear(); s.struck.clear(); s.hitDone.clear(); s.lungeSent.clear(); for (const m of marks) m.g.visible = false; },
    // Staged scene: show the telegraph strip for attack ai (screenshots).
    preview(ai, strike = false, atD = ATTACKS[ai].d) { s.active = true; s.phase = ATTACKS[ai].kind === 'knife' ? 0 : ATTACKS[ai].kind === 'oven' ? 1 : 2; s.done = ai; for (const m of marks) if (m.ai === ai) { m.g.position.z = -atD; m.g.visible = true; m.hit.visible = strike; } },
    update(dt, tm, onHit, onResolve) {
      s.t += dt;
      s.active = tk.d > BOSS_START - 30;
      for (const [ai, a] of ATTACKS.entries()) {
        const ahead = a.d - tk.d;
        if (a.kind === 'lunge') {
          if (ahead < 16 && !s.lungeSent.has(ai) && !s.resolved.has(ai)) { s.lungeSent.add(ai); onResolve && onResolve('lunge', ai); }
          if (tk.d > a.d + 4 && !s.resolved.has(ai)) { s.resolved.add(ai); s.done++; }
          continue;
        }
        const struck = s.struck.has(ai);
        if (!struck && ahead < STRIKE_AHEAD && ahead > -HD) { s.struck.add(ai); sfx[a.kind === 'knife' ? 'knife' : 'oven'](); hooks.shake(0.25); s.strikeT = s.strikeT || {}; s.strikeT[ai] = s.t; }
        const sinceStrike = struck ? s.t - s.strikeT[ai] : -1;
        for (const m of marks) if (m.ai === ai) {
          m.g.visible = ahead < WARN_AHEAD && ahead > -HD - 6 && sinceStrike < STRIKE_TIME + 0.4;
          m.strip.material.opacity = 0.35 + Math.sin(s.t * 18) * 0.2 + (struck ? 0.3 : 0);
          m.hit.visible = struck && sinceStrike < STRIKE_TIME; if (m.hit.visible) m.hit.scale.set(1, Math.min(1, sinceStrike * 9) * (1 + Math.sin(s.t * 30) * 0.05), 1);
          if (m.hit.visible && !s.hitDone.has(ai + ':' + m.li) && Math.abs(tk.d - a.d) < HD && Math.abs(tk.x - LANES[m.li]) < HW + 0.35 && (a.kind === 'oven' || tk.y < 1.2)) { s.hitDone.add(ai + ':' + m.li); onHit(a.kind); }
        }
        if (!s.resolved.has(ai) && tk.d > a.d + HD + 1) { s.resolved.add(ai); s.done++; }
      }
      const next = ATTACKS.findIndex((_, i) => !s.resolved.has(i)); // phase follows the first attack still to come
      s.phase = next < 0 ? 2 : ATTACKS[next].kind === 'knife' ? 0 : ATTACKS[next].kind === 'oven' ? 1 : 2;
    },
  };
  return api;
}
