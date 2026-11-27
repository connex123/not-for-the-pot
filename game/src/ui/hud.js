// DOM HUD: big score, distance, lives, stage name, progress, farmer-gap and dart meters, toasts and flashes.
import { STAGES, FINISH, MAX_LIVES } from '../core/config.js';
import { state } from '../core/gameState.js';

const $ = (id) => document.getElementById(id);
export function createHud() {
  const root = $('hud'), score = $('hScore'), dist = $('hDist'), lives = $('hLives'), stageEl = $('hStage'), fill = $('hProgFill'), me = $('hProgTurkey');
  const gapFill = $('hGapFill'), gapNum = $('hGapNum'), staFill = $('hStaFill'), toastEl = $('toast'), vig = $('vignette'), flashEl = $('flash');
  let toastT = 0, last = '';
  return {
    show(v) { root.hidden = !v; },
    stage(i) { stageEl.textContent = STAGES[i].name; },
    toast(text, color = '#ffd23a', big = false) { toastEl.textContent = text; toastEl.style.color = color; toastEl.className = big ? 'big show' : 'show'; toastT = big ? 1.5 : 1.1; toastEl.style.animation = 'none'; void toastEl.offsetWidth; toastEl.style.animation = ''; },
    flash(kind) { flashEl.className = kind; void flashEl.offsetWidth; flashEl.classList.add('go'); },
    update(dt) {
      if (toastT > 0 && (toastT -= dt) <= 0) toastEl.className = '';
      const key = `${state.score}|${Math.floor(state.dist)}|${state.lives}|${Math.round(state.gap * 2)}|${Math.round(state.stamina * 40)}`;
      if (key === last) return; last = key;
      score.textContent = String(Math.floor(state.score)).padStart(5, '0');
      dist.textContent = Math.floor(Math.min(state.dist, FINISH));
      lives.textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, MAX_LIVES - state.lives));
      const p = Math.min(1, state.dist / FINISH) * 100; fill.style.width = p + '%'; me.style.left = p + '%';
      const g = Math.max(0, Math.min(1, 1 - (state.gap - 1) / 16)); gapFill.style.width = (g * 100) + '%';
      gapNum.textContent = Math.max(0, state.gap).toFixed(0) + ' m';
      vig.style.opacity = String(Math.max(0, (state.gap - 1) < 5 ? (5 - (state.gap - 1)) / 5 : 0) * 0.85);
      staFill.style.width = (state.stamina * 100) + '%';
    },
  };
}
