// Lays out one run: which hazards appear where, denser and nastier from farmyard to kitchen.
import { stageIndexAt, FINISH, TRACK_HALF } from '../core/config.js';

export function buildLayout(r) {
  const out = [];
  const lane = (m = 4.2) => (r() * 2 - 1) * m;
  const pick = (table) => { let t = r() * table.reduce((a, b) => a + b[1], 0); for (const [k, w] of table) { t -= w; if (t <= 0) return k; } return table[0][0]; };
  let d = 34, hideAt = 300;
  while (d < FINISH - 38) {
    const s = stageIndexAt(d);
    if (d > hideAt) { out.push({ kind: 'hide', x: (r() < 0.5 ? -1 : 1) * 4.0, d }); hideAt += s === 0 ? 9999 : 105; d += 12; continue; }
    const t0 = s === 0 ? [['crate', 3], ['basin', 2], ['trough', 2], ['clothes', 1.5], ['grain', 2]]
      : s === 1 ? [['danfo', 2.4], ['okada', 1.6], ['crateStack', 1.2], ['crate', 1], ['clothes', 1.2], ['basin', 0.8], ['grain', 1], ['knife', d > 520 ? 1.1 : 0]]
        : [['pot', 2.4], ['block', 1.6], ['knife', 3], ['grain', 1], ['clothes', 1], ['crate', 0.8]];
    const k = pick(t0);
    if (k === 'knife') out.push({ kind: 'knife', dir: r() < 0.5 ? 1 : -1, x: r() < 0.5 ? -5.8 : 0.4, d });
    else if (k === 'clothes') out.push({ kind: k, x: lane(2.8), d });
    else out.push({ kind: k, x: lane(k === 'danfo' ? 3.6 : 4.4), d });
    if (s >= 1 && r() < 0.35 && k !== 'knife') out.push({ kind: r() < 0.5 ? 'crate' : 'basin', x: lane(), d: d + 3 + r() * 3 });
    if (r() < 0.45) { const cx = lane(3.6); for (let i = 0; i < 5; i++) out.push({ kind: 'cob', x: cx, d: d - 20 + i * 2.2 }); }
    d += (s === 0 ? 20 - (d / 260) * 7 : s === 1 ? 15.5 - ((d - 260) / 540) * 4 : 14 - ((d - 800) / 300) * 3) + r() * 5;
  }
  for (let i = 0; i < 6; i++) out.push({ kind: 'cob', x: Math.sin(i) * 2, d: FINISH - 60 + i * 3 });
  return out.sort((a, b) => a.d - b.d);
}
export { TRACK_HALF };
