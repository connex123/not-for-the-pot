// DOM HUD: score, timer, distance, lives, combo with meter, item slots, stage tag, boss bar, Baba Tunde gap + dart meters,
// and the Lagos route strip (5 stages, Iye and Baba Tunde markers). Panels hug the screen edges so the action stays clear.
import { STAGES, FINISH, MAX_LIVES, MAX_HEARTS, ITEMS } from '../core/config.js';
import { state } from '../core/gameState.js';
import { itemIcon } from './icons.js';
import { PHASES } from '../run/bossFight.js';

const $ = (id) => document.getElementById(id);
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const MARKUP = `
  <div class="pill score"><span class="lbl">SCORE</span><span id="hScore" class="num">00000</span></div>
  <div class="pill time"><span class="lbl">TIME</span><span id="hTime" class="num">0:00</span></div>
  <div class="pill dist"><span class="lbl">DISTANCE</span><span class="num"><span id="hDist">0</span><small> m</small></span></div>
  <div id="hStage">STAGE 1</div>
  <div class="pill lives"><span class="lbl">LIVES</span><span id="hLives" class="num hearts"></span></div>
  <div id="hCombo"><span class="lbl">COMBO</span><b id="hMult">×1</b><div class="cbar"><i id="hComboFill"></i></div></div>
  <div id="hBoss" hidden><div class="bossname">BABA TUNDE · KITCHEN BOSS</div><div class="bbar"><i id="hBossFill"></i></div><div id="hBossPhase">PHASE 1</div></div>
  <div class="meters">
    <div class="meter gap"><span>BABA TUNDE</span><div class="bar"><i id="hGapFill"></i></div><b id="hGapNum">10m</b></div>
    <div class="meter sta"><span>DART</span><div class="bar"><i id="hStaFill"></i></div></div>
  </div>
  <div id="hRoute"><div class="segs" id="hSegs"></div><em id="hMeI">I</em><em id="hMeB">B</em></div>
  <div id="hSlots"></div>
  <div id="toast"></div><div id="vignette"></div>`;

export function createHud() {
  const root = $('hud'); root.innerHTML = MARKUP;
  const segs = $('hSegs');
  STAGES.forEach((st, i) => { const s = document.createElement('div'); s.className = 'seg s' + i; s.style.flex = String(st.to - st.from); s.innerHTML = `<i></i><span>${st.short}</span>`; segs.appendChild(s); });
  const slots = $('hSlots');
  ITEMS.forEach((it) => { const s = document.createElement('div'); s.className = 'slot'; s.id = 'slot-' + it.id; s.style.setProperty('--c', it.color); s.innerHTML = `${itemIcon(it.id, 44)}<kbd>${it.key}</kbd><b>0</b><i></i>`; slots.appendChild(s); });
  const els = { score: $('hScore'), time: $('hTime'), dist: $('hDist'), lives: $('hLives'), stage: $('hStage'), mult: $('hMult'), cf: $('hComboFill'), combo: $('hCombo'), boss: $('hBoss'), bf: $('hBossFill'), bp: $('hBossPhase'), gf: $('hGapFill'), gn: $('hGapNum'), sf: $('hStaFill'), mi: $('hMeI'), mb: $('hMeB'), vig: $('vignette'), flash: $('flash') };
  const cache = new Map();
  const set = (k, v, fn) => { if (cache.get(k) === v) return; cache.set(k, v); fn(v); };
  const toastEl = $('toast');
  let toastT = 0;
  const segEls = [...segs.children];
  return {
    show(v) { root.hidden = !v; },
    stage(i) { els.stage.textContent = STAGES[i].name; },
    // big: huge centre banner; pill: compact label tucked under the boss bar
    toast(text, color = '#ffd23a', big = false, pill = false) { toastEl.textContent = text; toastEl.style.color = color; toastEl.className = pill ? 'pill2 show' : big ? 'big show' : 'show'; toastT = big ? 1.5 : 1.1; toastEl.style.animation = 'none'; void toastEl.offsetWidth; toastEl.style.animation = ''; },
    flash(kind) { els.flash.className = kind; void els.flash.offsetWidth; els.flash.classList.add('go'); },
    update(dt) {
      if (toastT > 0 && (toastT -= dt) <= 0) toastEl.className = '';
      set('score', Math.floor(state.score), (v) => { els.score.textContent = String(v).padStart(5, '0'); });
      set('time', Math.floor(state.time), (v) => { els.time.textContent = fmtTime(v); });
      set('dist', Math.floor(Math.min(state.dist, FINISH)), (v) => { els.dist.textContent = v; });
      set('lives', state.lives + '/' + Math.max(MAX_LIVES, state.lives), () => { const total = Math.max(MAX_LIVES, state.lives); els.lives.textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, total - state.lives)); });
      set('mult', state.mult, (v) => { els.mult.textContent = '×' + v; els.combo.dataset.m = v; });
      set('cf', Math.round(state.comboFill * 50), (v) => { els.cf.style.width = (v * 2) + '%'; });
      set('boss', state.bossOn ? 1 : 0, (v) => { els.boss.hidden = !v; });
      if (state.bossOn) { set('bf', Math.round(state.bossBar * 100), (v) => { els.bf.style.width = v + '%'; }); set('bp', state.bossPhase, (v) => { els.bp.textContent = PHASES[v].name; els.bp.style.color = PHASES[v].color; }); }
      const g = Math.max(0, Math.min(1, 1 - (state.gap - 1) / 16));
      set('gf', Math.round(g * 50), () => { els.gf.style.width = (g * 100) + '%'; });
      set('gn', Math.round(state.gap), (v) => { els.gn.textContent = Math.max(0, v) + 'm'; });
      set('vig', Math.round(Math.max(0, (state.gap - 1) < 5 ? (5 - (state.gap - 1)) / 5 : 0) * 20), (v) => { els.vig.style.opacity = String(v / 20 * 0.85); });
      set('sf', Math.round(state.stamina * 40), () => { els.sf.style.width = (state.stamina * 100) + '%'; });
      // route strip: stage segments fill as Iye passes; markers for Iye and Baba Tunde
      const pos = (d) => Math.max(0, Math.min(1, d / FINISH)) * 100;
      set('mi', Math.round(pos(state.dist) * 2), () => { els.mi.style.left = pos(state.dist) + '%'; });
      set('mb', Math.round(pos(state.dist - state.gap) * 2), () => { els.mb.style.left = pos(state.dist - state.gap) + '%'; });
      segEls.forEach((s, i) => { const st = STAGES[i]; const f = Math.max(0, Math.min(1, (state.dist - st.from) / (st.to - st.from))); set('seg' + i, Math.round(f * 50), () => { s.firstChild.style.width = (f * 100) + '%'; }); s.classList.toggle('cur', state.stage === i); });
      ITEMS.forEach((it) => {
        const el = $('slot-' + it.id), n = it.id === 'zobo' ? state.zoboDrunk : state.items[it.id], act = it.id === 'zobo' ? 0 : state.active[it.id];
        set('sl' + it.id, n + ':' + (act > 0 ? Math.ceil(act * 4) : 0), () => { el.classList.toggle('have', n > 0); el.classList.toggle('on', act > 0); el.children[2].textContent = it.id === 'zobo' ? '+' + n : '×' + n; el.children[3].style.width = act > 0 ? (act / (it.id === 'dash' ? 3.2 : it.id === 'disguise' ? 5 : 3.6) * 100) + '%' : '0'; });
      });
    },
  };
}
