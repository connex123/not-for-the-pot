// Title screen, controls card and pause overlay (plain DOM layered over the 3D scene).
const $ = (id) => document.getElementById(id);

import { createStageMap } from './stageMap.js';

export function createTitleScreen({ onStart, getBest, onPick }) {
  const host = $('screens');
  host.insertAdjacentHTML('beforeend', `
  <section id="title" class="screen" hidden>
    <div class="logo"><div class="l1">NOT FOR</div><div class="l2">THE POT!</div></div>
    <div class="ribbon">5 STAGES · 3 ENEMIES · 4 POWER-UPS · KITCHEN BOSS</div>
    <div class="bestline" id="titleBest"></div>
    <div class="mapPanel"><h3>LAGOS ESCAPE MAP · PICK A STAGE</h3><div id="mapHost"></div></div>
    <div id="legend"></div>
    <div class="menu"><button id="btnStart" class="btn big">▶ START <kbd>ENTER</kbd></button><button id="btnControls" class="btn">CONTROLS <kbd>H</kbd></button></div>
    <div class="hint">A/D MOVE · SPACE JUMP · SHIFT DART · C HIDE · 1 2 3 ITEMS · P PAUSE</div>
    <div class="tagline">Run, Iye, run! Baba Tunde wants you for the feast.</div>
  </section>
  <section id="controls" class="screen card" hidden>
    <div class="panel"><h2>HOW TO ESCAPE</h2>
      <ul><li><b>A / D</b> or <b>← →</b> — sidestep (dodge buses, dive-tackles, knives)</li>
      <li><b>SPACE</b> — jump crates, basins, troughs, the knife blade</li>
      <li><b>SHIFT</b> — dart: a short burst of speed (drains the DART bar)</li>
      <li><b>C</b> (hold) — duck under washing lines; under a glowing canopy it hides you</li>
      <li><b>1 / 2 / 3</b> — use items: Suya dash, Ankara disguise, Puff-puff decoy (Zobo heals on pickup)</li>
      <li><b>W / S</b> — run a little faster / slower</li>
      <li><b>MOUSE</b> — swing the camera · <b>P</b> pause</li></ul>
      <p>Baba Tunde winds up before he dives: sidestep or jump and he faceplants. Don’t let the gap close. Ovens roar before they burst; the knife shows a red strike band. Sule hurls a net across the lane (jump it or sidestep) and conductors snatch from bus doors. Ride combos, earn feather medals, then survive Baba Tunde in his kitchen!</p>
      <button id="btnBack" class="btn">BACK <kbd>ENTER</kbd></button></div>
  </section>
  <section id="pause" class="screen card" hidden><div class="panel"><h2>PAUSED</h2><p>Baba Tunde is catching his breath too.</p><button id="btnResume" class="btn big">RESUME <kbd>P</kbd></button><button id="btnQuit" class="btn">TITLE <kbd>T</kbd></button></div></section>`);
  const map = createStageMap({ onPick });
  $('btnStart').onclick = () => onStart('start'); $('btnControls').onclick = () => onStart('controls');
  $('btnBack').onclick = () => onStart('title'); $('btnResume').onclick = () => onStart('resume'); $('btnQuit').onclick = () => onStart('title');
  const show = (id, v) => { $(id).hidden = !v; };
  return {
    showTitle(v) { show('title', v); if (v) { map.render(); const b = getBest(); $('titleBest').textContent = b.runs ? `BEST ${b.bestDist} m · SCORE ${b.bestScore} · PARDONS ${b.pardons}` : 'FIRST RUN? GOOD LUCK, GOBBLER.'; } },
    select: (dir) => map.select(dir), refresh: () => map.render(),
    showControls: (v) => show('controls', v), showPause: (v) => show('pause', v),
  };
}
