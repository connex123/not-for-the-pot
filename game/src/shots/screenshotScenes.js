// Deterministic staged scenes for ?shot=<name>: real turkey, farmer, world, hazards and HUD, posed for the store contact sheet.
import * as THREE from 'three';
import { state } from '../core/gameState.js';
import { params } from '../core/config.js';
import { mulberry32 } from '../core/rng.js';
import { createParts, partsToGroup, matAt, person, okadaParts, danfoParts, SKIN, ANK } from '../world/crowd.js';

// Seeded mid-street life for the staged shots only (the live run keeps the lane clear): walkers, hawkers, okadas and danfos between d0 and d1.
function streetScene(scene, d0, d1, n, seed, xc = 0, xw = 8.4, tag = 0) {
  const rc = mulberry32(seed * 131 + 7 + tag), P = createParts(), M0 = matAt(0, 0, 0);
  const GOODS = [0xd2321a, 0xf29a1a, 0x3f8a3a, 0xf6d23a, 0x8a4a22];
  for (let k = 0; k < n; k++) {
    const d = d0 + (d1 - d0) * (k + rc() * 0.8) / n, x = xc + (rc() - 0.5) * xw, roll = rc();
    if (roll < 0.2) okadaParts(P, matAt(x, 0, -d, rc() < 0.5 ? 0.1 : Math.PI - 0.1, 1.15), { body: [0xc8102e, 0x1b2a8f, 0x10894a, 0x222222][k % 4], shirt: ANK[k % ANK.length][0], helmet: [0xf5a31a, 0xffffff, 0xc8102e][k % 3], skin: SKIN[k % 5] });
    else if (roll < 0.28) { danfoParts(P, matAt(x * 0.8, 0, -d, rc() < 0.5 ? 0.08 : Math.PI - 0.08, 0.9), { v: k }); }
    else person(P, matAt(x, 0, -d, rc() < 0.5 ? 0 : Math.PI + (rc() - 0.5) * 0.6, 1.12), { kind: roll < 0.45 ? 'hawker' : 'walk', skin: SKIN[Math.floor(rc() * 5)], pal: ANK[Math.floor(rc() * ANK.length)], female: rc() < 0.55, phase: rc() * 6.28, i: k, bag: rc() < 0.3 ? GOODS[k % 5] : 0 });
  }
  const g = partsToGroup(P); scene.add(g); return g;
}

export function stageShot(name, env) {
  const { run, camera, hud, titleScreen, endScreen, chase, sky, scene } = env;
  const seed = params().seed || 1;
  const { tk, brain } = run;
  run.reset(1);
  run.clear();
  const place = (d, x, gap, sp = 14) => { tk.d = d; tk.x = x; tk.speed = sp; brain.d = d - gap; brain.x = x * 0.9; brain.speed = sp; brain.state = 'chase'; };
  hud.show(false); titleScreen.showTitle(false); endScreen.show(false);
  const setHud = (score, dist, lives, stage, gap, sta) => { Object.assign(state, { score, dist, lives, stage, gap, stamina: sta }); hud.show(true); hud.stage(stage); };
  state.mode = 'shot';
  if (name === '1-chase') {
    place(469, 0.3, 5.0, 15);
    run.override = { speed: 15, yaw: 0.45 }; brain.state = 'windup'; brain.speed = 8; brain.x = 2.5;
    run.addHazard({ kind: 'danfo', x: -4.4, d: 469 - 9 });
    env.street = streetScene(scene, 430, 459, 26, seed); env.street2 = streetScene(scene, 449, 464, 7, seed, -1.4, 3.2, 5);
    // okada in open mid-ground on the right side of the street, clear of turkey, knife and farmer
    const ok = run.addHazard({ kind: 'okada', x: -4.1, d: 469 + 1.6 }); ok.group.rotation.y = Math.PI * 0.62; ok.group.scale.setScalar(0.9); // 3/4 view: headlamp, bars, rider and helmet face the camera
    // knife between camera and turkey, high in frame and nearer than the bird: handle, bolster, blade and tip all unobstructed
    const kn = run.addHazard({ kind: 'knife', dir: 1, x: -2.6, d: 469 + 2.5 }); kn.group.scale.setScalar(0.5); kn.hover = 5.2; kn.setState('tell', 0.45);
    const ov = run.addHazard({ kind: 'oven', side: -1, x: -4.8, d: 469 - 26, decor: true, face: true }); ov.setState('tell', 0.9);
    for (let i = 0; i < 3; i++) run.addHazard({ kind: 'cob', x: 2.0, d: 469 + 2 + i * 2.0 });
    setHud(4690, 469, 3, 1, 5.0, 0.78); state.dispScore = 4690;
    env.cam = () => chase.cinematic([tk.x + 2.4, 3.0, -tk.d - 7.0], [tk.x - 1.8, 1.9, -tk.d + 1.6], 48);
  } else if (name === '2-title') {
    place(300, 0.0, 14, 0); run.override = { speed: 0, victory: true, t: 0.65, yaw: 0.3 };
    brain.d = 285; brain.x = -5; brain.state = 'search';
    run.addHazard({ kind: 'danfo', x: 4.2, d: 330 }); run.addHazard({ kind: 'hide', x: -4.4, d: 296 });
    env.street = streetScene(scene, 268, 296, 14, seed);
    titleScreen.showTitle(true);
    env.cam = () => chase.cinematic([tk.x - 3.2, 1.9, -tk.d - 6.4], [tk.x + 2.8, 1.6, -tk.d + 0.2], 40);
  } else if (name === '3-kitchen') {
    place(905, -0.5, 4.8, 15); run.override = { speed: 15, yaw: 0.4 };
    brain.state = 'lunge'; brain.speed = 30; brain.d = 900.0; brain.x = 2.4; brain.state = 'windup'; brain.speed = 10;
    const ov = run.hazardsAll().find((o) => o.kind === 'oven' && o.d > 905 && o.side < 0); ov.setState('fire', 0.55); ov.d = 905 - 5; ov.group.position.z = -ov.d;
    const kn = run.addHazard({ kind: 'knife', dir: 1, x: -4.3, d: 905 - 2 }); kn.group.scale.setScalar(0.72); kn.hover = 3.6; kn.setState('tell', 0.45);
    run.addHazard({ kind: 'pot', x: 3.2, d: 905 + 5 });
    setHud(9770, 905, 2, 2, 4.8, 0.5); state.dispScore = 9770; hud.toast('SPOTTED!', '#ff4a2a', true);
    env.cam = () => chase.cinematic([tk.x + 2.4, 3.0, -tk.d - 7.0], [tk.x - 1.8, 1.9, -tk.d + 1.6], 50);
  } else if (name === '4-escaped') {
    state.mode = 'escaped'; place(FINISH_X, 2.6, 20, 0); tk.d = 1118; brain.d = 1099; brain.x = 0; brain.state = 'windup'; brain.speed = 0;
    run.override = { speed: 0, victory: true, t: 0.4, yaw: 0.5 };
    Object.assign(state, { score: 13250, dist: 1100, lives: 3, bestScore: 13250, bestDist: 1100, newBest: true, stage: 2, gap: 19, stamina: 1, reason: '' });
    for (let i = 0; i < 3; i++) run.addHazard({ kind: 'cob', x: -2 + i * 2, d: 1130 + i * 3 });
    endScreen.show(true, state, true);
    env.cam = () => chase.cinematic([tk.x + 0.4, 1.7, -tk.d - 7.4], [tk.x - 4.2, 2.4, -1100], 50);
  }
  env.cam();
  run.fx.burst(tk.x, 2, -tk.d, name === '4-escaped' ? 40 : 0, [0xf2b84b, 0x10894a, 0xc8102e, 0xf3dcae]);
}
const FINISH_X = 1118;
