// Run state plus persistent best score (localStorage, optional).
import { MAX_LIVES } from './config.js';

const KEY = 'nfp-lagos-v1';
export const state = {
  mode: 'title', // title | controls | play | paused | caught | escaped | shot
  score: 0, lives: MAX_LIVES, dist: 0, stamina: 1, gap: 10, stage: 0, cobs: 0, closeCalls: 0,
  bestDist: 0, bestScore: 0, pardons: 0, runs: 0, newBest: false, time: 0, reason: '',
};

export function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    state.bestDist = s.bestDist || 0; state.bestScore = s.bestScore || 0; state.pardons = s.pardons || 0; state.runs = s.runs || 0;
  } catch { /* storage unavailable */ }
}
export function saveRun(escaped) {
  state.runs++;
  state.newBest = state.score > state.bestScore;
  state.bestScore = Math.max(state.bestScore, state.score);
  state.bestDist = Math.max(state.bestDist, Math.floor(state.dist));
  if (escaped && state.lives === MAX_LIVES) state.pardons++;
  try {
    localStorage.setItem(KEY, JSON.stringify({ bestDist: state.bestDist, bestScore: state.bestScore, pardons: state.pardons, runs: state.runs }));
  } catch { /* ignore */ }
}
export function resetRunState() {
  Object.assign(state, { score: 0, lives: MAX_LIVES, dist: 0, stamina: 1, gap: 10, stage: 0, cobs: 0, closeCalls: 0, time: 0, newBest: false, reason: '' });
}
