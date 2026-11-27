// Tuning numbers, stage table and palette shared by every module.
export const TRACK_HALF = 5.4; // how far left/right the turkey may run
export const FINISH = 1100; // distance (m) of the kitchen back door
export const COURTYARD_END = 1190;
export const GRAVITY = 28;
export const JUMP_SPEED = 10.6;
export const MAX_LIVES = 3;

export const STAGES = [
  { id: 'yard', name: 'STAGE 1 · POULTRY PEN BREAKOUT', short: 'FARMYARD', from: 0, to: 260, speed: 13, farmer: 0.92 },
  { id: 'market', name: 'STAGE 2 · MILE 12 MARKET GAUNTLET', short: 'MARKET', from: 260, to: 800, speed: 14.5, farmer: 0.97 },
  { id: 'kitchen', name: "STAGE 3 · BABA TUNDE'S KITCHEN", short: 'KITCHEN', from: 800, to: FINISH, speed: 15.5, farmer: 1.0 },
];

export function stageIndexAt(d) {
  return d < STAGES[0].to ? 0 : d < STAGES[1].to ? 1 : 2;
}

export const COLORS = {
  gold: 0xf2b84b, ochre: 0xe9cf98, laterite: 0xc4814f, indigo: 0x1b2a8f, crimson: 0xc8102e,
  emerald: 0x10894a, danfo: 0xf6c400, rust: 0xb4471f, copper: 0xd0802f, cream: 0xf3dcae, ink: 0x1b0f08,
};

export function params() {
  const q = new URLSearchParams(location.search);
  return { shot: q.get('shot'), seed: parseInt(q.get('seed') || '0', 10) || 0 };
}
