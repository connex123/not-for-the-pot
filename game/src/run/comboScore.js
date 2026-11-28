// Combo multiplier: clean dodges and near-misses build a chain; every 3 links raise the multiplier (x1..x5); a hit drops it.
import { state } from '../core/gameState.js';

const LINKS_PER_STEP = 3, MAX_MULT = 5, HOLD_TIME = 6;
export function createCombo() {
  let hold = 0;
  const refresh = () => {
    state.mult = Math.min(MAX_MULT, 1 + Math.floor(state.chain / LINKS_PER_STEP));
    state.comboFill = state.mult >= MAX_MULT ? 1 : (state.chain % LINKS_PER_STEP) / LINKS_PER_STEP + Math.min(0.3, hold / HOLD_TIME * 0.3);
  };
  return {
    reset() { hold = 0; state.chain = 0; refresh(); },
    // links: 1 for a clean dodge, 2 for a near-miss. Returns true when the multiplier stepped up.
    bump(links = 1) { const before = state.mult; state.chain += links; hold = HOLD_TIME; refresh(); return state.mult > before; },
    points(base) { return Math.round(base * state.mult); },
    drop() { state.chain = 0; hold = 0; refresh(); },
    update(dt) {
      if (state.chain > 0 && (hold -= dt) <= 0) { state.chain--; hold = 1.2; }
      refresh();
    },
  };
}
