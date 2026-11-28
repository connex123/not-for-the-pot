// Tuning numbers, stage table and palette shared by every module.
export const TRACK_HALF = 5.4; // how far left/right the turkey may run
export const FINISH = 1100; // distance (m) of the kitchen back door
export const COURTYARD_END = 1190;
export const GRAVITY = 28;
export const JUMP_SPEED = 10.6;
export const MAX_LIVES = 3;

export const BOSS_START = 900; // Baba Tunde's boss arena begins inside the kitchen
export const STAGES = [
  { id: 'pen', name: 'STAGE 1 · THE POULTRY PEN', short: 'PEN', label: 'Poultry Pen', from: 0, to: 260, speed: 13, farmer: 0.92 },
  { id: 'market', name: 'STAGE 2 · MILE 12 MARKET', short: 'MILE 12', label: 'Mile 12 Market', from: 260, to: 480, speed: 14, farmer: 0.96 },
  { id: 'oshodi', name: 'STAGE 3 · OSHODI DANFO PARK', short: 'OSHODI', label: 'Oshodi Danfo Park', from: 480, to: 650, speed: 14.8, farmer: 0.98 },
  { id: 'balogun', name: 'STAGE 4 · BALOGUN XMAS LANE', short: 'BALOGUN', label: 'Balogun Christmas Lane', from: 650, to: 800, speed: 15.2, farmer: 1.0 },
  { id: 'kitchen', name: "STAGE 5 · BABA TUNDE'S KITCHEN", short: 'KITCHEN', label: "Baba Tunde's Kitchen", from: 800, to: FINISH, speed: 15.8, farmer: 1.0 },
];

export function stageIndexAt(d) {
  for (let i = 1; i < STAGES.length; i++) if (d < STAGES[i].from) return i - 1;
  return STAGES.length - 1;
}

// The four power-ups: key = item slot key on the keyboard, instant items apply on pickup.
export const ITEMS = [
  { id: 'dash', name: 'SUYA DASH', key: '1', color: '#ff5a2a', blurb: 'speed burst' },
  { id: 'disguise', name: 'ANKARA DISGUISE', key: '2', color: '#2b6bff', blurb: 'hide anywhere' },
  { id: 'decoy', name: 'PUFF-PUFF DECOY', key: '3', color: '#f2b84b', blurb: 'lure Baba Tunde' },
  { id: 'zobo', name: 'ZOBO CALABASH', key: '+', color: '#c2185b', blurb: '+1 life' },
];
export const MAX_HEARTS = 5;

export const COLORS = {
  gold: 0xf2b84b, ochre: 0xe9cf98, laterite: 0xc4814f, indigo: 0x1b2a8f, crimson: 0xc8102e,
  emerald: 0x10894a, danfo: 0xf6c400, rust: 0xb4471f, copper: 0xd0802f, cream: 0xf3dcae, ink: 0x1b0f08,
};

export function params() {
  const q = new URLSearchParams(location.search);
  return { shot: q.get('shot'), seed: parseInt(q.get('seed') || '0', 10) || 0, debug: q.get('debug') };
}
