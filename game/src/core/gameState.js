// Run state plus persistent best score (localStorage, optional).
import { MAX_LIVES, STAGES } from './config.js';

const KEY = 'nfp-lagos-v1';
export const state = {
  mode: 'title', // title | controls | play | paused | caught | escaped | shot
  score: 0, lives: MAX_LIVES, dist: 0, stamina: 1, gap: 10, stage: 0, cobs: 0, closeCalls: 0,
  bestDist: 0, bestScore: 0, pardons: 0, runs: 0, newBest: false, time: 0, reason: '',
  bossOn: false, bossBar: 1, bossPhase: 0, chain: 0, mult: 1, comboFill: 0, items: { dash: 0, disguise: 0, decoy: 0 }, active: { dash: 0, disguise: 0, decoy: 0 }, zoboDrunk: 0,
  runMedals: [0, 0, 0, 0, 0], reached: 0, startStage: 0, selectedStage: 0,
  medals: [0, 0, 0, 0, 0], stageBest: [0, 0, 0, 0, 0], unlocked: 1, // saved: best medal rank (0 none, 1 bronze, 2 silver, 3 gold), best stage score, stages open on the map
};

export function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    state.bestDist = s.bestDist || 0; state.bestScore = s.bestScore || 0; state.pardons = s.pardons || 0; state.runs = s.runs || 0;
    state.medals = (s.medals || state.medals).slice(0, STAGES.length); state.stageBest = (s.stageBest || state.stageBest).slice(0, STAGES.length); state.unlocked = Math.max(1, s.unlocked || 1);
  } catch { /* storage unavailable */ }
}
export function saveRun(escaped) {
  state.runs++;
  state.newBest = state.score > state.bestScore;
  state.bestScore = Math.max(state.bestScore, state.score);
  state.bestDist = Math.max(state.bestDist, Math.floor(state.dist));
  if (escaped && state.lives === MAX_LIVES) state.pardons++;
  try {
    localStorage.setItem(KEY, JSON.stringify({ bestDist: state.bestDist, bestScore: state.bestScore, pardons: state.pardons, runs: state.runs, medals: state.medals, stageBest: state.stageBest, unlocked: state.unlocked }));
  } catch { /* ignore */ }
}
export function resetRunState() {
  Object.assign(state, { score: 0, lives: MAX_LIVES, dist: 0, stamina: 1, gap: 10, stage: 0, cobs: 0, closeCalls: 0, time: 0, newBest: false, reason: '', chain: 0, mult: 1, comboFill: 0, items: { dash: 0, disguise: 0, decoy: 0 }, active: { dash: 0, disguise: 0, decoy: 0 }, zoboDrunk: 0, runMedals: [0, 0, 0, 0, 0], reached: 0 });
}
