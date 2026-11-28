// Per-stage bronze/silver/gold feather medals: gold = no hits, silver = one hit, bronze = any finish. Best medal and best stage score are saved.
import { STAGES } from '../core/config.js';
import { state } from '../core/gameState.js';

export const MEDAL_NAMES = ['', 'BRONZE', 'SILVER', 'GOLD'];
export const MEDAL_COLORS = ['#6b5a4a', '#c8804a', '#d6dde4', '#ffd23a'];
export function createStageMedals() {
  let cur = { stage: 0, hits: 0, scoreAt: 0 };
  return {
    begin(stage, score) { cur = { stage, hits: 0, scoreAt: score }; },
    hit() { cur.hits++; },
    // Called as the turkey leaves a stage alive. Returns the medal rank earned (1..3).
    finish(score) {
      const i = cur.stage, rank = cur.hits === 0 ? 3 : cur.hits === 1 ? 2 : 1;
      state.runMedals[i] = Math.max(state.runMedals[i], rank);
      state.medals[i] = Math.max(state.medals[i] || 0, rank);
      state.stageBest[i] = Math.max(state.stageBest[i] || 0, Math.floor(score - cur.scoreAt));
      state.unlocked = Math.max(state.unlocked, Math.min(STAGES.length, i + 2));
      return rank;
    },
  };
}
