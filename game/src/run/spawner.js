// Lays out one run: which hazards, hiding spots and power-ups appear where, denser and nastier from the pen to the kitchen.
import { stageIndexAt, FINISH, STAGES, BOSS_START } from '../core/config.js';

// Weighted hazard tables per stage (pen, market, oshodi, balogun, kitchen).
const TABLES = [
  [['crate', 3], ['basin', 2], ['trough', 2], ['clothes', 1.5], ['grain', 2]],
  [['danfo', 2.4], ['okada', 1.6], ['crateStack', 1.2], ['crate', 1], ['clothes', 1.2], ['basin', 0.8], ['grain', 1]],
  [['danfo', 2.2], ['okada', 2.6], ['conductorBus', 2.2], ['crateStack', 1], ['crate', 0.8], ['grain', 0.6]],
  [['okada', 2], ['conductorBus', 1.4], ['clothes', 2.2], ['crateStack', 1.2], ['basin', 1], ['knife', 1.4], ['danfo', 1]],
  [['pot', 2.4], ['block', 1.6], ['knife', 3], ['grain', 1], ['clothes', 1], ['crate', 0.8]],
];
const STEP = [[20, 13], [15.5, 11.5], [14.5, 11], [14, 11], [14, 11]]; // spacing between hazards, start -> end of the stage
const HIDE_EVERY = [95, 105, 100, 105, 120];
const ITEM_TYPES = [['dash', 2], ['disguise', 2], ['decoy', 2], ['zobo', 1]];

export function buildLayout(r, startD = 0) {
  const out = [];
  const lane = (m = 4.2) => (r() * 2 - 1) * m;
  const pick = (table) => { let t = r() * table.reduce((a, b) => a + b[1], 0); for (const [k, w] of table) { t -= w; if (t <= 0) return k; } return table[0][0]; };
  let d = Math.max(34, startD + 30), hideAt = startD + 80, itemAt = startD + 55;
  while (d < FINISH - 38) {
    const s = stageIndexAt(d), st = STAGES[s], boss = d >= BOSS_START - 6;
    if (d > hideAt) { out.push({ kind: s === 0 ? 'basket' : 'hide', x: (r() < 0.5 ? -1 : 1) * 4.0, d }); hideAt += HIDE_EVERY[s]; d += 12; continue; }
    if (d > itemAt) { out.push({ kind: 'item', type: pick(ITEM_TYPES), x: lane(3.8), d: d + 4 }); itemAt += 62 + r() * 24; }
    if (boss) { // arena: the boss attacks are the hazards; leave stew pots and corn on the floor
      if (r() < 0.6) out.push({ kind: 'pot', x: (r() < 0.5 ? -1 : 1) * 5.3, d });
      d += 22; continue;
    }
    const k = pick(TABLES[s]);
    if (k === 'knife') out.push({ kind: 'knife', dir: r() < 0.5 ? 1 : -1, x: r() < 0.5 ? -5.8 : 0.4, d });
    else if (k === 'clothes') out.push({ kind: k, x: lane(2.8), d });
    else if (k === 'conductorBus') out.push({ kind: k, x: (r() < 0.5 ? -1 : 1) * 4.1, d });
    else out.push({ kind: k, x: lane(k === 'danfo' ? 3.6 : 4.4), d });
    if (s >= 1 && r() < 0.35 && k !== 'knife' && k !== 'conductorBus') out.push({ kind: r() < 0.5 ? 'crate' : 'basin', x: lane(), d: d + 3 + r() * 3 });
    if (r() < 0.45) { const cx = lane(3.6); for (let i = 0; i < 5; i++) out.push({ kind: 'cob', x: cx, d: d - 20 + i * 2.2 }); }
    const f = Math.min(1, (d - st.from) / (st.to - st.from));
    d += STEP[s][0] + (STEP[s][1] - STEP[s][0]) * f + r() * 5;
  }
  for (let i = 0; i < 6; i++) out.push({ kind: 'cob', x: Math.sin(i) * 2, d: FINISH - 60 + i * 3 });
  return out.sort((a, b) => a.d - b.d);
}
