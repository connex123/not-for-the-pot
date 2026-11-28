// Debug/QA only (loaded just for ?debug=sim): runs a scripted bot through the real game loop without rendering, then drives the end screens.
//   ?debug=sim&stage=4        start at stage 5 (kitchen boss); stage is 0-4
//   &god=1                    refill lives every step (proves the boss can be finished and ESCAPED shows)
//   &seed=N                   layout seed
// Prints a JSON report into <pre id="debugOut"> and sets document.title to DEBUG_DONE.
import { ATTACKS, LANES } from '../run/bossFight.js';
import { TRACK_HALF } from '../core/config.js';
import { endInputFrame } from '../core/input.js';

const DT = 1 / 30;
const $ = (id) => document.getElementById(id);

export function runDebug({ run, state, hud, startRun, P, query }) {
  const out = { query, steps: 0, hits: [], boss: [], checks: {} };
  const held = new Set(), trace = [];
  const press = (code) => { if (!held.has(code)) { held.add(code); window.dispatchEvent(new KeyboardEvent('keydown', { code })); } };
  const release = (code) => { if (held.has(code)) { held.delete(code); window.dispatchEvent(new KeyboardEvent('keyup', { code })); } };
  const origToast = hud.toast; const toasts = [];
  hud.toast = (t, ...r) => { toasts.push(t); origToast(t, ...r); };

  function bot() {
    const tk = run.tk, brain = run.brain;
    let tx = tk.x, jump = false;
    // lane planner: oven jets (kitchen ovens and boss oven blasts) cannot be jumped, boss knives can, so ovens weigh far more
    const threats = []; // upcoming lane threats, nearest first: only the next two matter (a bot, like a player, dodges them in order)
    for (const h of run.hazardsAll()) { // a wall oven bursts across the lanes on its own side: x in [-5.35,1.25] (left oven) or [-1.25,5.35] (right)
      if (h.kind !== 'oven' || h.decor || h.done || h.d - tk.d < -2.5 || h.d - tk.d > 45) continue;
      threats.push({ ahead: h.d - tk.d, cost: LANES.map((lx) => (h.side < 0 ? lx < 1.7 : lx > -1.7) ? 100 : 0) });
    }
    let knifeAhead = null;
    for (const a of ATTACKS) {
      const ahead = a.d - tk.d;
      if (a.kind === 'lunge' || ahead < -2.5 || ahead > 45) continue;
      threats.push({ ahead, cost: [0, 1, 2].map((l) => a.lanes.includes(l) ? (a.kind === 'oven' ? 100 : 5) : 0) });
      if (a.kind === 'knife' && ahead > 4.5 && ahead < 8.5) knifeAhead = a;
    }
    const cost = [0, 0, 0];
    threats.sort((p, q) => p.ahead - q.ahead).slice(0, 2).forEach((t, i) => t.cost.forEach((c, l) => { cost[l] += c * (i ? 0.3 : 1); }));
    const best = [0, 1, 2].sort((p, q) => (cost[p] - cost[q]) || (Math.abs(LANES[p] - tk.x) - Math.abs(LANES[q] - tk.x)))[0];
    tx = cost.some((c) => c > 0) ? LANES[best] : tk.x;
    if (knifeAhead && LANES.some((lx, l) => knifeAhead.lanes.includes(l) && Math.abs(lx - tk.x) < 2.2)) jump = true; // can't dodge the knife by lane: hop it
    for (const h of run.hazardsAll()) {
      if (h.pickup || Math.abs(h.d - tk.d) > 10) continue;
      for (const b of h.boxes()) {
        if (b.slow || b.d + b.hd < tk.d || b.d - b.hd - tk.d > 6 || Math.abs(b.x - tk.x) - b.hw > 1.0) continue;
        if (b.y1 < 1.6 && b.y0 < 0.5) jump = true; else tx = b.x > tk.x ? b.x - b.hw - 1.3 : b.x + b.hw + 1.3;
      }
    }
    if (((brain.state === 'windup' && brain.t > 0.2) || brain.state === 'lunge') && brain.d > tk.d - 9) jump = true; // hop the lunge in the last part of the wind-up (final boss lunges too)
    if (run.sule.state() === 'throw') jump = true;
    tx = Math.max(-TRACK_HALF, Math.min(TRACK_HALF, tx));
    press('ArrowUp');
    if (tx - tk.x > 0.3) { press('ArrowRight'); release('ArrowLeft'); } else if (tx - tk.x < -0.3) { press('ArrowLeft'); release('ArrowRight'); } else { release('ArrowLeft'); release('ArrowRight'); }
    if (jump && tk.y === 0) { release('Space'); press('Space'); } else release('Space');
  }

  function step(god) {
    const before = state.lives;
    if (state.mode === 'play') bot();
    run.update(DT); endInputFrame(); out.steps++;
    trace.push([+run.tk.d.toFixed(1), +run.tk.x.toFixed(1), +run.tk.y.toFixed(1), run.brain.state, +run.brain.d.toFixed(1), +run.brain.x.toFixed(1)]); if (trace.length > 40) trace.shift();
    if (state.lives < before) out.hits.push({ d: Math.round(run.tk.d), lives: state.lives, text: toasts[toasts.length - 1], brain: run.brain.state });
    if (god && state.mode === 'play') state.lives = 9;
  }
  const until = (cond, max, god) => { for (let i = 0; i < max && !cond(); i++) step(god); return cond(); };
  const reset = (stage) => { run.reset(P.seed || 1, stage); state.mode = 'play'; run.override = null; };

  const stage = parseInt(new URLSearchParams(query).get('stage') || '0', 10), god = new URLSearchParams(query).get('god') === '1';
  reset(stage);
  until(() => state.mode !== 'play', 12000, god);
  out.result = { mode: state.mode, dist: Math.round(state.dist), lives: state.lives, bossBar: +state.bossBar.toFixed(2), reason: state.reason, medals: state.runMedals.slice() };
  out.trace = trace.slice(-30).map((r) => r.join(' '));
  // end screen: let the end timer elapse, then inspect the real DOM
  until(() => run.endShown, 400, god);
  const end = $('end');
  out.checks.endShown = !end.hidden; out.checks.endTitle = $('endTitle').textContent; out.checks.endClass = end.className; out.checks.endScore = $('endScore').textContent; out.checks.endStage = $('endStage').textContent;
  // RESTART from the end card must start a fresh run at the same stage
  const wasMode = state.mode;
  $('btnRestart').click();
  out.checks.restart = { from: wasMode, mode: state.mode, lives: state.lives, dist: Math.round(state.dist), t: +run.t.toFixed(2), endHidden: $('end').hidden, endShown: run.endShown, score: state.score, mult: state.mult, bossOn: state.bossOn, hazards: run.hazards.length };
  until(() => false, 30, true); // a second of fresh play still works
  out.checks.restartPlays = { mode: state.mode, dist: Math.round(state.dist) };
  // forced CAUGHT -> RESTART, and CAUGHT -> STAGE MAP
  const forceCaught = () => { reset(0); state.lives = 1; const b = run.brain; b.state = 'lunge'; b.d = run.tk.d - 0.4; b.x = run.tk.x; run.tk.y = 0; until(() => state.mode !== 'play', 60); until(() => run.endShown, 400); };
  forceCaught();
  out.checks.caught = { mode: state.mode, title: $('endTitle').textContent, sub: $('endSub').textContent, tableau: run.tableau ? 'present' : 'missing' };
  $('btnRestart').click();
  out.checks.caughtRestart = { mode: state.mode, lives: state.lives, dist: Math.round(state.dist), endHidden: $('end').hidden, t: +run.t.toFixed(2), score: state.score };
  forceCaught(); $('btnTitle').click();
  out.checks.stageMap = { mode: state.mode, titleHidden: $('title').hidden, endHidden: $('end').hidden, mapNodes: document.querySelectorAll('#mapHost .node').length };
  const pre = document.createElement('pre'); pre.id = 'debugOut'; pre.textContent = JSON.stringify(out, null, 1); document.body.appendChild(pre);
  document.title = 'DEBUG_DONE'; console.log('DEBUG_DONE ' + JSON.stringify(out));
}
