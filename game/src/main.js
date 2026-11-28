// Boot and main loop: renderer, scene, world, actors, UI, modes (title/play/pause/end) and ?shot= staging.
import * as THREE from 'three';
import { params } from './core/config.js';
import { initInput, wasPressed, endInputFrame, mouse } from './core/input.js';
import { state, loadSave } from './core/gameState.js';
import { initTextures } from './world/textureFactory.js';
import { createSkyAndHaze } from './world/skyAndHaze.js';
import { buildFarmyard } from './world/farmyard.js';
import { buildMarket } from './world/market.js';
import { buildOshodiDanfoPark } from './world/oshodiDanfoPark.js';
import { buildBalogunLane } from './world/balogunLane.js';
import { buildKitchen } from './world/kitchen.js';
import { createTurkey } from './actors/turkey.js';
import { createFarmer } from './actors/farmer.js';
import { createBrain } from './actors/farmerBrain.js';
import { createRun } from './run/stageRunner.js';
import { createChaseCamera } from './run/chaseCamera.js';
import { createHud } from './ui/hud.js';
import { createTitleScreen } from './ui/titleScreen.js';
import { createEndScreen } from './ui/endScreen.js';
import { initAudio, sfx, setAmbience, wobbleAmbience } from './audio/soundEngine.js';
import { stageShot } from './shots/screenshotScenes.js';
import { runDebug } from './shots/debugSim.js';

const P = params();
const SHOT = !!P.shot;
function boot() {
  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(SHOT ? 2 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  initTextures(renderer); loadSave();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.3, 700);
  const sky = createSkyAndHaze(scene, renderer);
  buildFarmyard(scene);
  const market = buildMarket(scene, P.seed || 1), oshodi = buildOshodiDanfoPark(scene, P.seed || 1), balogun = buildBalogunLane(scene, P.seed || 1), kitchen = buildKitchen(scene);
  const turkey = createTurkey(), farmer = createFarmer(), brain = createBrain();
  scene.add(turkey.group, farmer.group);
  const hud = createHud(), chase = createChaseCamera(camera);
  const worldOvens = [...market.ovens, ...oshodi.ovens, ...balogun.ovens, ...kitchen.ovens];
  let titleScreen, endScreen;
  const hooks = { shake: (a) => chase.shake(a), showEnd: (m) => { hud.show(false); endScreen.show(true, state, m === 'escaped'); } };
  const run = createRun({ scene, turkey, farmer, brain, hud, worldOvens, hooks });

  function toTitle() {
    state.mode = 'title'; run.reset(1); run.clear(); run.reset(Math.floor(Math.random() * 1e6));
    state.selectedStage = Math.min(state.selectedStage, state.unlocked - 1);
    run.tk.d = 300; run.tk.speed = 0; brain.d = 285; brain.x = -4; brain.state = 'search'; run.override = { speed: 0, victory: true, t: 0.65 };
    hud.show(false); endScreen.show(false); titleScreen.showControls(false); titleScreen.showPause(false); titleScreen.showTitle(true); setAmbience(1, true);
    snap = true;
  }
  function startRun(stage = state.selectedStage) {
    initAudio(); sfx.click(); state.selectedStage = stage;
    run.reset(Math.floor(Math.random() * 1e6), stage); state.mode = 'play'; run.override = null;
    titleScreen.showTitle(false); titleScreen.showControls(false); titleScreen.showPause(false); endScreen.show(false); hud.show(true); hud.stage(stage);
    setAmbience(stage === 4 ? 2 : stage ? 1 : 0); snap = true; sfx.gobble();
  }
  const onMenu = (what) => {
    initAudio();
    if (what === 'start') startRun();
    else if (what === 'controls') { state.mode = 'controls'; titleScreen.showTitle(false); titleScreen.showControls(true); }
    else if (what === 'title') toTitle();
    else if (what === 'resume') { state.mode = 'play'; titleScreen.showPause(false); }
  };
  titleScreen = createTitleScreen({ onStart: onMenu, getBest: () => state, onPick: (i) => startRun(i) });
  endScreen = createEndScreen({ onRestart: () => startRun(state.startStage), onTitle: toTitle });
  let snap = true;

  const env = { run, camera, hud, titleScreen, endScreen, chase, sky, scene };
  let ready = 0;
  if (SHOT) {
    Math.random = (() => { let a = 12345 + P.seed; return () => (a = (a * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
    stageShot(P.shot, env);
  } else toTitle();
  if (P.debug === 'sim' && !SHOT) setTimeout(() => runDebug({ run, state, hud, startRun, P, query: location.search }), 0); // QA bot, only with ?debug=sim (after input is wired)

  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  initInput(canvas); window.addEventListener('pointerdown', initAudio, { once: true });

  let last = performance.now(), frames = 0;
  function frame(now) {
    const dt = SHOT ? 1 / 30 : Math.min(0.05, (now - last) / 1000); last = now;
    if (!SHOT) {
      const m = state.mode;
      if (m === 'title' && (wasPressed('confirm'))) onMenu('start');
      else if (m === 'title' && wasPressed('controls')) onMenu('controls');
      else if (m === 'title' && (wasPressed('left') || wasPressed('right'))) titleScreen.select(wasPressed('right') ? 1 : -1);
      else if (m === 'controls' && (wasPressed('confirm') || wasPressed('pause') || wasPressed('controls'))) onMenu('title');
      else if (m === 'play' && wasPressed('pause')) { state.mode = 'paused'; titleScreen.showPause(true); }
      else if (m === 'paused' && wasPressed('pause')) onMenu('resume');
      else if (m === 'paused' && wasPressed('title')) onMenu('title');
      else if ((m === 'caught' || m === 'escaped') && run.endShown && (wasPressed('restart') || wasPressed('confirm'))) startRun(state.startStage);
      else if ((m === 'caught' || m === 'escaped') && run.endShown && wasPressed('title')) onMenu('title');
      if (state.mode === 'play' || state.mode === 'caught' || state.mode === 'escaped') run.update(dt);
      else if (state.mode === 'title' || state.mode === 'controls') { run.t += dt; run.syncVisuals(dt); for (const h of run.hazardsAll()) h.update(dt, { tk: { d: 1e5, x: 0 }, t: run.t }); }
      wobbleAmbience(run.t);
    } else {
      run.t = 1.0;
      for (const h of run.hazardsAll()) h.update(0.0001, { tk: { d: 1e5, x: 0 }, t: run.t });
      run.syncVisuals(dt);
      env.cam();
    }
    const tk = run.tk;
    if (!SHOT) chase.update(dt, tk, mouse, snap), snap = false;
    if (!SHOT && (state.mode === 'title' || state.mode === 'controls')) { const a = run.t * 0.15; chase.cinematic([tk.x - 3.2 + Math.sin(a) * 0.6, 1.9, -tk.d - 6.4], [tk.x + 1.0, 1.6, -tk.d + 0.2], 40); }
    sky.follow(camera, { x: tk.x, z: -tk.d });
    sky.setIndoor(tk.d > 790 && tk.d < 1100 ? 1 : 0);
    hud.update(dt);
    renderer.render(scene, camera);
    endInputFrame();
    frames++;
    if (SHOT && frames === 8) { document.title = 'SHOT_READY'; console.log('SHOT_READY'); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
try { boot(); } catch (e) { console.error('BOOT_FAIL', e && e.stack || e); document.title = 'BOOT_FAIL'; }
