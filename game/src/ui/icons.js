// Inline SVG icons (no image files): the four power-ups, the five stage emblems, feather medals and a padlock.
const svg = (inner, size = 40) => `<svg viewBox="0 0 40 40" width="${size}" height="${size}">${inner}</svg>`;
const INK = '#2a1206';
const ITEM_ART = {
  dash: `<path d="M9 9 Q31 3 33 21 Q30 33 19 37 Q17 23 9 9Z" fill="#e0321a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="5" width="9" height="5" rx="2" fill="#2f8a2a" stroke="${INK}" stroke-width="2" transform="rotate(-25 10 8)"/>`,
  disguise: `<rect x="5" y="8" width="30" height="24" rx="3" fill="#1b2a8f" stroke="${INK}" stroke-width="2.5"/><circle cx="14" cy="16" r="4.5" fill="#f4b41a"/><circle cx="27" cy="24" r="4.5" fill="#c8102e"/><path d="M5 20 L35 20" stroke="#10894a" stroke-width="3"/>`,
  decoy: `<circle cx="14" cy="24" r="8" fill="#e8a83a" stroke="${INK}" stroke-width="2.5"/><circle cx="27" cy="24" r="8" fill="#d88a2a" stroke="${INK}" stroke-width="2.5"/><circle cx="20" cy="13" r="8" fill="#f0b84a" stroke="${INK}" stroke-width="2.5"/>`,
  zobo: `<ellipse cx="20" cy="26" rx="12" ry="11" fill="#8a1c3a" stroke="${INK}" stroke-width="2.5"/><circle cx="20" cy="12" r="6.5" fill="#8a1c3a" stroke="${INK}" stroke-width="2.5"/><rect x="16" y="3" width="8" height="5" rx="2" fill="#d8b070" stroke="${INK}" stroke-width="2"/>`,
};
const STAGE_ART = [
  `<rect x="6" y="18" width="28" height="17" fill="#8a5a30" stroke="${INK}" stroke-width="2.5"/><path d="M3 19 L20 6 L37 19Z" fill="#c8a070" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="27" r="5" fill="#f5ead2" stroke="${INK}" stroke-width="2"/><circle cx="23" cy="25" r="1.6" fill="#c8102e"/>`,
  `<rect x="7" y="22" width="26" height="13" fill="#7a4a24" stroke="${INK}" stroke-width="2.5"/><path d="M3 22 L8 8 H32 L37 22Z" fill="#c8102e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 8 L12 22 M22 8 L22 22 M30 8 L32 22" stroke="#f4b41a" stroke-width="3"/>`,
  `<rect x="3" y="12" width="34" height="19" rx="4" fill="#f6c400" stroke="${INK}" stroke-width="2.5"/><rect x="3" y="20" width="34" height="4" fill="#161616"/><rect x="7" y="14" width="8" height="5" fill="#9fd8f0"/><rect x="18" y="14" width="8" height="5" fill="#9fd8f0"/><circle cx="11" cy="32" r="4.5" fill="#222" stroke="${INK}" stroke-width="2"/><circle cx="29" cy="32" r="4.5" fill="#222" stroke="${INK}" stroke-width="2"/>`,
  `<path d="M2 10 Q20 22 38 10" fill="none" stroke="${INK}" stroke-width="2.5"/><circle cx="8" cy="15" r="3.8" fill="#ff3a3a" stroke="${INK}" stroke-width="1.8"/><circle cx="16" cy="18" r="3.8" fill="#ffd23a" stroke="${INK}" stroke-width="1.8"/><circle cx="25" cy="18" r="3.8" fill="#3aff7a" stroke="${INK}" stroke-width="1.8"/><circle cx="33" cy="15" r="3.8" fill="#4a9aff" stroke="${INK}" stroke-width="1.8"/><path d="M12 24 L28 24 L24 37 L16 37Z" fill="#c8102e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="22" r="3" fill="#fff"/>`,
  `<path d="M6 36 V20 Q6 6 20 6 Q34 6 34 20 V36Z" fill="#a8481f" stroke="${INK}" stroke-width="2.5"/><path d="M13 36 V25 Q13 17 20 17 Q27 17 27 25 V36Z" fill="#ff8a14" stroke="${INK}" stroke-width="2"/><path d="M20 33 Q15 29 20 21 Q25 29 20 33Z" fill="#ffd860"/>`,
];
export const itemIcon = (id, size = 40) => svg(ITEM_ART[id], size);
export const stageIcon = (i, size = 40) => svg(STAGE_ART[i], size);
export const feather = (color, size = 18) => `<svg viewBox="0 0 40 40" width="${size}" height="${size}"><path d="M20 2 C32 12 32 28 20 38 C8 28 8 12 20 2Z" fill="${color}" stroke="${INK}" stroke-width="3"/><path d="M20 6 V38" stroke="${INK}" stroke-width="2.5"/></svg>`;
export const lock = (size = 26) => `<svg viewBox="0 0 40 40" width="${size}" height="${size}"><rect x="8" y="17" width="24" height="19" rx="3" fill="#e8d8b0" stroke="${INK}" stroke-width="3"/><path d="M12 17 V12 Q12 5 20 5 Q28 5 28 12 V17" fill="none" stroke="${INK}" stroke-width="4"/></svg>`;
