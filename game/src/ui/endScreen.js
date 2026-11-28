// End card for CAUGHT or ESCAPED: comic caption, run stats (score, distance, time, stage reached, best), per-stage medals, RESTART / STAGE MAP.
import { STAGES, FINISH } from '../core/config.js';
import { MEDAL_COLORS } from '../run/stageMedals.js';
import { stageIcon, feather } from './icons.js';

const $ = (id) => document.getElementById(id);
const CAUGHT_LINES = ['Into the sack, into the pot. Christmas jollof is served.', 'Out of feathers. Baba Tunde has the pot hot.', 'Bagged! The stew is bubbling, Iye is NOT amused.'];
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function createEndScreen({ onRestart, onTitle }) {
  $('screens').insertAdjacentHTML('beforeend', `
  <section id="end" class="screen" hidden>
    <div class="endcard"><div class="stamp" id="endStamp">PARDONED</div><div class="endlogo">NOT FOR <span>THE POT!</span></div><h1 id="endTitle">ESCAPED!</h1><div class="sub" id="endSub"></div>
      <div class="rows"><div><span>SCORE</span><b id="endScore">0</b></div><div><span>DISTANCE</span><b id="endDist">0 m</b></div><div><span>TIME</span><b id="endTime">0:00</b></div><div><span>STAGE REACHED</span><b id="endStage">1/5</b></div><div><span>BEST</span><b id="endBest">0</b></div></div>
      <div class="medalrow" id="endMedals"></div>
      <button id="btnRestart" class="btn big">↻ RESTART <kbd>R</kbd></button><button id="btnTitle" class="btn">STAGE MAP <kbd>T</kbd></button></div>
  </section>`);
  $('btnRestart').onclick = onRestart; $('btnTitle').onclick = onTitle;
  return {
    show(v, st, escaped) {
      $('end').hidden = !v; if (!v) return;
      $('end').className = 'screen ' + (escaped ? 'win' : 'lose');
      $('endTitle').textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
      $('endSub').textContent = escaped ? 'Out the back door. Christmas dinner will be rice and stew.' : (st.reason === 'feathers' ? CAUGHT_LINES[1] : CAUGHT_LINES[st.runs % 2 ? 0 : 2]);
      const stamp = $('endStamp'); stamp.hidden = !(escaped && st.lives >= 3); stamp.textContent = 'PARDONED';
      $('endScore').textContent = Math.floor(st.score); $('endDist').textContent = Math.floor(Math.min(st.dist, FINISH)) + ' m';
      $('endTime').textContent = fmtTime(st.time); $('endStage').textContent = `${st.reached + 1}/5 · ${STAGES[st.reached].short}`;
      $('endBest').textContent = (st.newBest ? 'NEW ' : '') + st.bestScore;
      $('endMedals').innerHTML = STAGES.map((s, i) => { const m = st.runMedals[i] || 0; return `<div class="mt ${m ? 'got' : ''}">${stageIcon(i, 30)}<div>${[1, 2, 3].map((k) => feather(k <= m ? MEDAL_COLORS[m] : '#4a3a2a', 22)).join('')}</div>${s.short}</div>`; }).join('');
    },
  };
}
