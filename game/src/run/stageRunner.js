// The run itself: turkey physics, hazard collisions, farmer events, stages, scoring, caught/escaped.
import * as THREE from 'three';
import { STAGES, stageIndexAt, TRACK_HALF, FINISH, GRAVITY, JUMP_SPEED, BOSS_START } from '../core/config.js';
import { state, saveRun, resetRunState } from '../core/gameState.js';
import { mulberry32 } from '../core/rng.js';
import { isDown, wasPressed } from '../core/input.js';
import { sfx, setAmbience } from '../audio/soundEngine.js';
import { buildLayout } from './spawner.js';
import { createFeathers } from './feathers.js';
import * as ob from '../hazards/obstacles.js';
import { danfo, okada } from '../hazards/traffic.js';
import { createKnife } from '../hazards/carvingKnife.js';
import { createOven } from '../hazards/oven.js';
import { conductorBus } from '../hazards/conductorBus.js';
import { createPowerUp } from '../hazards/powerUpPickup.js';
import { createPowerUps } from './powerUps.js';
import { createCombo } from './comboScore.js';
import { createStageMedals, MEDAL_NAMES } from './stageMedals.js';
import { createSuleFlank } from './suleFlank.js';
import { createBossFight } from './bossFight.js';
import { createCaughtTableau } from '../world/caughtTableau.js';

const STAGE_TOASTS = ['', 'MILE 12 MARKET!', 'OSHODI DANFO PARK!', 'BALOGUN XMAS LANE!', "BABA TUNDE'S KITCHEN!"];
const AMBIENCE = [0, 1, 1, 1, 2];
const HIT_TEXT = { knife: 'SLICED!', oven: 'SCORCHED!', danfo: 'HORN! BONK!', okada: 'HORN! BONK!', net: 'NETTED!', conductor: 'GRABBED!' };

const MAKERS = {
  crate: (i) => ob.crate(i.x, i.d), crateStack: (i) => ob.crate(i.x, i.d, true), basin: (i) => ob.basin(i.x, i.d), trough: (i) => ob.trough(i.x, i.d),
  pot: (i) => ob.pot(i.x, i.d), block: (i) => ob.chopBlock(i.x, i.d), clothes: (i) => ob.clothesline(i.x, i.d), grain: (i) => ob.grain(i.x, i.d),
  cob: (i) => ob.cob(i.x, i.d), hide: (i) => ob.hideSpot(i.x, i.d), danfo: (i) => danfo(i.x, i.d), okada: (i) => okada(i.x, i.d), conductorBus: (i) => conductorBus(i.x, i.d), item: (i) => createPowerUp(i.type, i.x, i.d), basket: (i) => ob.hideBasket(i.x, i.d),
  oven: (i) => createOven(i.side, i.x, i.d, { decor: !!i.decor, face: !!i.face }),
  knife: (i) => createKnife(i.dir || 1, i.x, i.d),
};
const overlap = (b, x, d, y0, y1, hw, hd, m = 0) => Math.abs(b.x - x) < b.hw + hw + m && Math.abs(b.d - d) < b.hd + hd + m && b.y0 < y1 + m && b.y1 > y0 - m;

export function createRun({ scene, turkey, farmer, brain, hud, worldOvens, hooks }) {
  const fx = createFeathers(scene);
  const tk = { x: 0, d: 0, y: 0, vy: 0, vx: 0, speed: 0, crouch: false, hiding: false, invuln: 0, slowT: 0, knockT: 0, air: false, dart: false };
  const run = { startD: 2, tk, brain, hazards: [], t: 0, endTimer: 0, bonus: 0, pose: {}, override: null, fx, toastCd: 0 };
  let layoutSeed = 1, lastBossDone = 0, bossIntro = false;
  const combo = createCombo(), medals = createStageMedals(), items = createPowerUps({ scene, turkeyGroup: turkey.group, tk, brain, hud, fx });
  const sule = createSuleFlank({ scene, tk, hooks: { toast: (t, c) => hud.toast(t, c), damage: (k) => { if (tk.invuln <= 0 && state.mode === 'play') damage(k); } } });
  const boss = createBossFight({ scene, tk, brain, hooks });
  const tableau = createCaughtTableau(scene);
  Object.assign(run, { combo, medals, items, sule, boss, tableau });

  run.clear = () => { for (const h of run.hazards) scene.remove(h.group); run.hazards = []; };
  run.addHazard = (item) => { const h = MAKERS[item.kind](item); h.group.position.set(h.x, 0, -h.d); scene.add(h.group); run.hazards.push(h); return h; };
  run.reset = (seed = 1, startStage = 0) => {
    layoutSeed = seed; run.clear(); resetRunState(); run.startD = startStage ? STAGES[startStage].from + 2 : 2;
    Object.assign(tk, { x: 0, d: run.startD, disguised: false, dashing: false, y: 0, vy: 0, vx: 0, speed: 0, crouch: false, hiding: false, invuln: 0, slowT: 0, knockT: 0, air: false, dart: false });
    brain.reset(tk.d); run.t = 0; run.bonus = 0; run.endTimer = 0; run.override = null; run.endShown = false;
    for (const it of buildLayout(mulberry32(seed * 7919 + 13), startStage ? STAGES[startStage].from : 0)) run.addHazard(it);
    for (const o of worldOvens) { o.done = false; o.setState('idle'); }
    tableau.show(false); combo.reset(); items.reset(); sule.reset(seed); boss.reset(); lastBossDone = 0; bossIntro = false;
    state.stage = state.reached = state.startStage = startStage; medals.begin(startStage, 0); state.bossOn = false; state.bossBar = 1; state.bossPhase = 0;
    hud.stage(startStage);
  };
  run.hazardsAll = () => [...run.hazards, ...worldOvens];

  function toast(text, color, big) { hud.toast(text, color, big); }
  function damage(kind, lethal) {
    state.lives--; medals.hit(); combo.drop(); tk.invuln = 2.0; tk.knockT = 0.5; hooks.shake(0.5);
    brain.d = Math.min(tk.d - 1.9, brain.d + 1.6);
    fx.burst(tk.x, 1.2, -tk.d, 22); sfx.hit(); hud.flash('hit');
    toast(HIT_TEXT[kind] || 'BONK!', '#ff5a3a');
    if (state.lives <= 0) endCaught('feathers');
  }
  function endCaught(why) {
    if (state.mode !== 'play') return;
    state.mode = 'caught'; state.reason = why; run.endTimer = 1.7; sfx.lose(); sfx.gobble(); hud.flash('hit'); toast('CAUGHT!', '#ff3a2a', true);
    brain.state = 'grab'; setAmbience(0, false); saveRun(false);
  }
  function endEscaped() {
    state.mode = 'escaped'; run.endTimer = 2.3; medals.finish(state.dispScore); hud.stage(STAGES.length - 1); state.score += 2000 + state.lives * 500; sfx.win(); sfx.gobble();
    brain.state = 'windup'; brain.speed = 0; toast('FREEDOM!', '#7dff8a', true); fx.burst(tk.x, 2, -tk.d, 40, [0xf2b84b, 0x10894a, 0xc8102e, 0xf3dcae]); saveRun(true);
  }

  run.update = (dt) => {
    run.t += dt; const t = run.t;
    const mode = state.mode;
    const si = stageIndexAt(tk.d), st = STAGES[si];
    if (mode === 'play') {
      state.time += dt;
      if (si !== state.stage) {
        const rank = medals.finish(state.dispScore); state.stage = state.reached = si; medals.begin(si, state.dispScore); hud.stage(si); setAmbience(AMBIENCE[si]);
        toast(`STAGE CLEAR · ${MEDAL_NAMES[rank]} FEATHER`, ['#c8804a', '#d6dde4', '#ffd23a'][rank - 1], true); sfx.win(); if (si === 2 || si === 3) sfx.horn();
        run.nextToast = STAGE_TOASTS[si]; run.nextToastAt = run.t + 1.5;
      }
      if (run.nextToast && run.t >= run.nextToastAt) { toast(run.nextToast, '#ffd23a', true); run.nextToast = ''; }
      const dir = (isDown('right') ? 1 : 0) - (isDown('left') ? 1 : 0);
      tk.vx += (dir * 9.5 - tk.vx) * Math.min(1, dt * 12);
      tk.x = Math.max(-TRACK_HALF, Math.min(TRACK_HALF, tk.x + tk.vx * dt));
      const zone = run.hazards.find((h) => h.zone && Math.abs(h.x - tk.x) < 2.3 && Math.abs(h.d - tk.d) < 2.6);
      tk.crouch = isDown('hide');
      const wasHiding = tk.hiding;
      tk.hiding = !!zone && tk.crouch && tk.y === 0;
      items.update(dt); combo.update(dt); sule.update(dt, si >= 1 && si <= 3, tk.speed);
      if (tk.hiding && !wasHiding) toast('SHHH… STAY HIDDEN', '#9fe0ff');
      tk.invuln = Math.max(0, tk.invuln - dt); tk.slowT = Math.max(0, tk.slowT - dt); tk.knockT = Math.max(0, tk.knockT - dt);
      if (wasPressed('jump') && tk.y === 0 && !tk.hiding) { tk.vy = JUMP_SPEED; sfx.jump(); }
      if (tk.y > 0 || tk.vy > 0) { tk.vy -= GRAVITY * dt; tk.y += tk.vy * dt; if (tk.y <= 0) { tk.y = 0; tk.vy = 0; } }
      tk.air = tk.y > 0.05;
      const wantDart = isDown('dart') && state.stamina > 0.04 && !tk.hiding;
      if (wantDart) { state.stamina = Math.max(0, state.stamina - 0.42 * dt); if (!tk.dart) sfx.flap(); } else state.stamina = Math.min(1, state.stamina + (tk.hiding ? 0.5 : 0.13) * dt);
      tk.dart = wantDart;
      let mult = (isDown('fwd') ? 1.08 : 1) * (isDown('back') ? 0.55 : 1) * (wantDart ? 1.5 : 1) * (tk.dashing ? 1.55 : 1) * (tk.slowT > 0 && !tk.dashing ? 0.5 : 1) * (tk.knockT > 0 ? 0.7 : 1);
      tk.speed = tk.hiding ? 0 : st.speed * mult;
      tk.d += tk.speed * dt;
      state.gap = tk.d - brain.d; state.dist = tk.d;
      for (const ev of brain.update(dt, { x: tk.x, d: tk.d, y: tk.y, vx: tk.vx, hiding: tk.hiding || tk.disguised }, { base: st.speed, factor: st.farmer, boldness: Math.min(2, Math.floor(si / 2)) })) {
        if (ev === 'spotted') { sfx.spotted(); toast('SPOTTED!', '#ff4a2a', true); hud.flash('spot'); sfx.gobble(); }
        else if (ev === 'lunge') sfx.lunge();
        else if (ev === 'caught') endCaught('lunge');
        else if (ev === 'miss') { const p = combo.points(200); run.bonus += p; combo.bump(2); sfx.stumble(); toast(`DODGED! +${p}`, '#7dff8a'); }
        else if (ev === 'search') { sfx.search(); toast('HE\'S SEARCHING…', '#9fe0ff'); }
        else if (ev === 'cornered') { sfx.cornered(); toast('CORNERED! BREAK FOR THE MIDDLE', '#ff9a3a'); }
        else if (ev === 'lost') { const p = combo.points(300); run.bonus += p; combo.bump(2); sfx.lost(); toast(`HE LOST YOU! +${p}`, '#7dff8a'); }
      }
      if (state.mode === 'play' && state.gap < 1.15 && brain.state === 'chase') endCaught('cornered');
      // boss fight in the kitchen arena
      if (tk.d > BOSS_START - 70) {
        if (!bossIntro && tk.d > BOSS_START - 30) { bossIntro = true; sfx.boss(); toast('BOSS: BABA TUNDE!', '#ff4a3a', true); }
        boss.update(dt, t, (kind) => { if (tk.invuln <= 0 && state.mode === 'play') damage(kind, true); }, () => { brain.state = 'windup'; brain.t = 0; brain.lungeX = tk.x; brain.d = Math.max(brain.d, tk.d - 4.2); sfx.spotted(); toast('FINAL LUNGE! DODGE!', '#ff4a3a', true); });
        if (boss.doneCount > lastBossDone) { lastBossDone = boss.doneCount; if (tk.invuln <= 0) { const p = combo.points(250); run.bonus += p; combo.bump(2); toast(`BOSS DENTED +${p}`, '#7dff8a'); } }
      }
      state.bossOn = tk.d > BOSS_START - 30; state.bossBar = boss.remaining; state.bossPhase = boss.phase;
      // hazards
      for (const h of run.hazardsAll()) {
        const near = Math.abs(h.d - tk.d) < 80 || h.active;
        h.group.visible = Math.abs(h.d - tk.d) < 150;
        if (near || h.state) h.update(dt, { tk, t });
        h.group.position.x = h.x; h.group.position.z = -h.d;
        if (h.spin) h.spin.rotation.y += dt * 4;
        if (h.pickup) { if (!h.taken && Math.abs(h.x - tk.x) < (h.item ? 1.5 : 1.1) && Math.abs(h.d - tk.d) < (h.item ? 1.5 : 1.1) && tk.y < 2.6) { h.taken = true; h.group.visible = false; if (h.item) items.collect(h.item); else { state.cobs++; state.stamina = Math.min(1, state.stamina + 0.12); sfx.pickup(); } } continue; }
        if (Math.abs(h.d - tk.d) > 12 || state.mode !== 'play') continue;
        const hh = tk.crouch ? 0.9 : 1.9;
        for (const b of h.boxes()) {
          if (overlap(b, tk.x, tk.d, tk.y, tk.y + hh, 0.55, 0.6)) {
            if (b.slow) { if (tk.slowT <= 0) toast('SLIPPERY GRAIN!', '#ffd23a'); tk.slowT = 0.8; }
            else if (tk.invuln <= 0 && !tk.hiding) { h.hit = true; damage(b.kind || h.kind, b.lethal); }
          } else if (!h.counted && !b.slow && (b.lethal || h.kind === 'danfo' || h.kind === 'okada') && tk.invuln <= 0 && overlap(b, tk.x, tk.d, tk.y, tk.y + hh, 0.55, 0.6, 0.5)) {
            h.counted = true; const p = combo.points(100); run.bonus += p; state.closeCalls++; if (combo.bump(2)) toast(`COMBO ×${state.mult}!`, '#ffb020', true); else toast(`CLOSE CALL! +${p}`, '#ffd23a'); sfx.close();
          }
        }
        if (!h.passed && !h.hit && !h.zone && h.d < tk.d - 2.5 && h.boxes().some((b) => !b.slow)) { // sailed past a solid hazard untouched: clean dodge
          h.passed = true; if (!h.counted) { run.bonus += combo.points(30); if (combo.bump(1)) toast(`COMBO ×${state.mult}!`, '#ffb020', true); }
        }
      }
      state.score = Math.max(state.score, 0);
      state.dispScore = Math.floor((tk.d - run.startD) * 10) + run.bonus + state.cobs * 50 + (state.escBonus || 0);
      if (tk.d >= FINISH && state.mode === 'play') { endEscaped(); }
    } else if (mode === 'caught' || mode === 'escaped') {
      run.endTimer -= dt;
      if (mode === 'escaped') { if (tk.d < FINISH + 14) { tk.d += 13 * dt; tk.speed = 13; } else { tk.speed = 0; } tk.vx *= 0.9; tk.y = 0; tk.invuln = 0; }
      else tk.speed = 0;
      if (run.endTimer <= 0 && !run.endShown) { run.endShown = true; hooks.showEnd(mode); }
      for (const h of run.hazardsAll()) h.update(dt, { tk: { d: 1e5, x: 0 }, t });
    }
    run.syncVisuals(dt);
  };

  // Moves meshes and animates actors from the current numbers (also used by screenshot scenes).
  run.syncVisuals = (dt) => {
    const t = run.t, m = state.mode;
    if (m === 'caught' || m === 'escaped' || m === 'play') state.score = (state.dispScore || 0) + (m === 'escaped' ? 2000 + state.lives * 500 : 0);
    const pose = Object.assign({ speed: tk.speed, air: tk.air, crouch: tk.crouch || tk.hiding, t, flash: tk.invuln > 0, victory: m === 'escaped' && tk.speed === 0, caught: m === 'caught', sacked: m === 'caught' }, run.override || {});
    turkey.group.scale.setScalar(m === 'caught' ? 0.95 : 1.15); farmer.group.scale.setScalar(run.farmerScale || (state.bossOn && m === 'play' ? 1.3 : 0.9)); // the boss is bigger
    turkey.group.position.set(tk.x, tk.y, -tk.d);
    turkey.update(dt, { ...pose, yaw: -tk.vx * 0.05 + (pose.yaw || 0) });
    farmer.group.position.set(brain.x, 0, -brain.d);
    const fpose = { speed: brain.speed, state: brain.state, t, cheer: false };
    if (state.bossOn && m === 'play') fpose.knife = true; // boss fight: Baba Tunde runs at Iye with the carving knife raised (chopping while he runs)
    if (m === 'caught') { farmer.group.position.set(brain.x, 0, -tk.d - 0.6); fpose.state = 'grab'; fpose.ladle = true; fpose.grin = true; }
    farmer.update(dt, { ...fpose, ...(run.farmerOverride || {}) });
    tableau.show(m === 'caught');
    if (m === 'caught') { // Iye stuffed in the burlap sack (head out of the mouth), held over the steaming pot
      const px = farmer.group.position.x - 2.7, pz = farmer.group.position.z - 0.3, sy = 1.9 + Math.sin(t * 7) * 0.08;
      turkey.group.position.set(px, sy + 0.88, pz + 0.3); /* low in the bag so only the neck and head clear the tie */ tableau.place(px, pz, sy, t);
    }
    if (m === 'escaped' || m === 'caught') for (const h of run.hazards) if (h.spin) h.spin.rotation.y += 0;
    fx.update(dt);
  };
  return run;
}
