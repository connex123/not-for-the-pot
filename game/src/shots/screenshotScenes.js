// Deterministic staged scenes for ?shot=<name>: real turkey, farmer, world, hazards and HUD, posed for the store contact sheet.
import * as THREE from 'three';
import { state } from '../core/gameState.js';
import { params } from '../core/config.js';
import { bossRig } from '../run/chaseCamera.js';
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

// Sample progress so the stage map and end card show medals, best scores and open/locked stages.
function sampleSave() {
  Object.assign(state, { unlocked: 4, selectedStage: 3, medals: [3, 2, 2, 1, 0], stageBest: [3120, 4880, 5410, 2260, 0], bestScore: 14820, bestDist: 1100, runs: 9, pardons: 2 });
}
const hudState = (o) => { Object.assign(state, o); state.dispScore = o.score; };

export function stageShot(name, env) {
  const { run, camera, hud, titleScreen, endScreen, chase, sky, scene } = env;
  const seed = params().seed || 1;
  const { tk, brain } = run;
  run.reset(1);
  run.clear();
  const place = (d, x, gap, sp = 14) => { tk.d = d; tk.x = x; tk.speed = sp; brain.d = d - gap; brain.x = x * 0.9; brain.speed = sp; brain.state = 'chase'; };
  hud.show(false); titleScreen.showTitle(false); endScreen.show(false);
  state.mode = 'shot'; sampleSave();
  if (name === '1-chase') {
    place(469, 0.3, 5.0, 15);
    run.override = { speed: 15, yaw: 0.45 }; brain.state = 'windup'; brain.speed = 8; brain.x = 1.7; brain.d = 469 - 5.2;
    run.farmerScale = 1.1; run.farmerOverride = { yaw: 0.3, noMark: true }; // Baba Tunde big, turned toward Iye, arms reaching
    run.addHazard({ kind: 'danfo', x: -4.4, d: 469 - 9 });
    env.street = streetScene(scene, 430, 459, 26, seed); env.street2 = streetScene(scene, 449, 464, 7, seed, -1.4, 3.2, 5);
    // okada in open mid-ground on the left of the street, clear of turkey, knife and farmer
    const ok = run.addHazard({ kind: 'okada', x: -4.1, d: 469 + 1.6 }); ok.group.rotation.y = Math.PI * 0.62; ok.group.scale.setScalar(0.9);
    // knife between camera and turkey, high in frame and nearer than the bird: handle, bolster, blade and tip all unobstructed
    const kn = run.addHazard({ kind: 'knife', dir: 1, x: -2.6, d: 469 + 2.5 }); kn.group.scale.setScalar(0.5); kn.hover = 5.2; kn.setState('tell', 0.45);
    const ov = run.addHazard({ kind: 'oven', side: -1, x: -4.8, d: 469 - 26, decor: true, face: true }); ov.setState('tell', 0.9);
    const pu = run.addHazard({ kind: 'item', type: 'dash', x: -1.9, d: 469 + 1.4 }); pu.group.scale.setScalar(0.8); // pickup sparkle low on the right, clear of Iye and the knife
    run.sule.pose(1, 469 - 3, 469 - 3, 'ready', 3, 4.6, Math.PI * 0.2); // Sule three-quarter to camera on the right: face, raised net and "!" readable
    hudState({ score: 4690, dist: 469, lives: 3, stage: 1, gap: 5.0, stamina: 0.78, time: 74, chain: 7, mult: 3, comboFill: 0.33, zoboDrunk: 1, items: { dash: 1, disguise: 1, decoy: 2 }, active: { dash: 0, disguise: 0, decoy: 0 }, bossOn: false });
    hud.show(true); hud.stage(1);
    env.cam = () => chase.cinematic([tk.x + 3.2, 3.0, -tk.d - 7.0], [tk.x - 1.0, 1.9, -tk.d + 1.6], 48);
  } else if (name === '2-title-map') {
    place(300, 0.0, 14, 0); run.override = { speed: 0, victory: true, t: 0.65, yaw: 0.3 };
    brain.d = 285; brain.x = -5; brain.state = 'search';
    run.addHazard({ kind: 'danfo', x: 4.2, d: 330 }); run.addHazard({ kind: 'hide', x: -4.4, d: 296 });
    env.street = streetScene(scene, 268, 296, 14, seed);
    titleScreen.showTitle(true);
    env.cam = () => chase.cinematic([tk.x - 6.65, 1.7, -tk.d - 1.5], [tk.x + 1.7, 3.1, -tk.d + 3.8], 62);
  } else if (name === '3-kitchen-boss') {
    // The real live boss framing: Iye dodges toward the middle lane, Baba Tunde runs at her from behind (gap 8) with the knife raised;
    // the camera is the live bossRig, so this is what a player sees.
    const D = 1064;
    place(D, 0.6, 8, 15); run.override = { speed: 15, yaw: 0.12 };
    brain.x = -1.7; brain.speed = 15;
    run.farmerScale = 1.3; run.farmerOverride = { knife: true, noMark: true };
    const ov = run.hazardsAll().find((o) => o.kind === 'oven' && o.d > 1000 && o.side < 0); ov.setState('fire', 0.55); ov.d = D + 7; ov.group.position.z = -ov.d;
    run.addHazard({ kind: 'pot', x: 5.4, d: D + 4 });
    run.boss.preview(3, false, D + 12); // telegraphed red strips on BOTH warned lanes (left and right); the middle is safe
    hudState({ score: 9770, dist: D, lives: 2, stage: 4, gap: 12, stamina: 0.5, time: 131, chain: 10, mult: 4, comboFill: 0.33, zoboDrunk: 0, items: { dash: 0, disguise: 1, decoy: 1 }, active: { dash: 0, disguise: 0, decoy: 0 }, bossOn: true, bossBar: run.boss.remaining, bossPhase: run.boss.phase });
    hud.show(true); hud.stage(4); hud.toast('KNIFE SWIPE: LEFT + RIGHT LANES!', '#ff6a4a', false, true);
    env.cam = () => { const r = bossRig(tk, tk.d - brain.d); chase.cinematic(r.pos, r.look, r.fov); };
  } else if (name === '4-caught') {
    state.mode = 'caught'; place(708, 0, 1, 0); tk.d = 708; brain.d = 707.5; brain.x = 0; brain.state = 'grab'; brain.speed = 0;
    run.override = { speed: 0 };
    env.street = streetScene(scene, 672, 700, 16, seed, 0, 12, 9); // street life behind the tableau only, so nothing blocks the sack and pot
    hudState({ score: 11260, dist: 708, lives: 0, stage: 3, gap: 0, stamina: 0.3, time: 118, runMedals: [3, 2, 2, 0, 0], reached: 3, newBest: false, reason: 'lunge', chain: 0, mult: 1, comboFill: 0 });
    state.bestScore = 14820; hud.stage(3);
    endScreen.show(true, state, false);
    run.farmerScale = 1.2;
    env.cam = () => chase.cinematic([tk.x - 4.4, 4.0, -tk.d - 12.5], [tk.x - 5.9, 2.9, -tk.d - 1.2], 46); // Baba far left, sack and pot in the left half (the card covers the right)
  }
  env.cam();
  run.fx.burst(tk.x, 2, -tk.d, 0, [0xf2b84b, 0x10894a, 0xc8102e, 0xf3dcae]);
}
