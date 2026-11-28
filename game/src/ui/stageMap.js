// The Lagos stage map on the title screen: five stage nodes along a road, with emblems, best scores, feather medals and padlocks.
import { STAGES, ITEMS } from '../core/config.js';
import { state } from '../core/gameState.js';
import { MEDAL_COLORS } from '../run/stageMedals.js';
import { stageIcon, feather, lock, itemIcon } from './icons.js';

const NODES = [[74, 300], [190, 186], [318, 292], [430, 150], [550, 262]];
const COLORS = ['#a8702f', '#c8402a', '#d8a800', '#1b7ac8', '#10894a'];
const ROAD = 'M74,300 C100,200 150,168 190,186 C250,222 268,292 318,292 C380,292 380,160 430,150 C492,140 500,252 550,262';

export function createStageMap({ onPick }) {
  const host = document.getElementById('mapHost');
  const legend = document.getElementById('legend');
  legend.innerHTML = ITEMS.map((it) => `<div class="chip" style="--c:${it.color}">${itemIcon(it.id, 38)}<span><b>${it.name}</b><small>${it.blurb}${it.key === '+' ? '' : ' · key ' + it.key}</small></span></div>`).join('');
  function render() {
    const nodes = NODES.map(([x, y], i) => {
      const open = i < state.unlocked, sel = i === state.selectedStage, medal = state.medals[i] || 0, best = state.stageBest[i] || 0;
      const feathers = [1, 2, 3].map((k, j) => feather(k <= medal ? MEDAL_COLORS[medal] : '#4a3a2a', 20).replace('<svg ', `<svg x="${x - 33 + j * 22}" y="${y + 66}" `)).join('');
      return `<g class="node ${open ? 'open' : 'locked'} ${sel ? 'sel' : ''}" data-i="${i}">
        ${sel ? `<circle cx="${x}" cy="${y}" r="42" class="selring"/>` : ''}
        <circle cx="${x}" cy="${y}" r="34" fill="${open ? COLORS[i] : '#7a7066'}" stroke="#2a1206" stroke-width="5"/>
        ${open ? stageIcon(i, 44).replace('<svg ', `<svg x="${x - 22}" y="${y - 22}" `) : lock(32).replace('<svg ', `<svg x="${x - 16}" y="${y - 16}" `)}
        <circle cx="${x - 30}" cy="${y - 28}" r="14" fill="#fff2d0" stroke="#2a1206" stroke-width="3"/><text x="${x - 30}" y="${y - 21}" class="num" text-anchor="middle">${i + 1}</text>
        <text x="${x}" y="${y + 62}" class="nm" text-anchor="middle" ${open ? '' : 'opacity=".6"'}>${STAGES[i].short}</text>
        ${open ? feathers : ''}
        <text x="${x}" y="${y + 105}" class="bs" text-anchor="middle">${open ? (best ? 'BEST ' + best : 'NOT YET RUN') : 'LOCKED'}</text>
      </g>`;
    }).join('');
    host.innerHTML = `<svg viewBox="0 0 620 420" width="100%" height="100%" class="lagosmap">
      <rect x="3" y="3" width="614" height="414" rx="22" fill="#f1dfae" stroke="#2a1206" stroke-width="6"/>
      <path d="M3 25 Q3 3 25 3 H250 Q210 60 120 70 Q50 80 3 140Z" fill="#7fc4d8" stroke="#2a1206" stroke-width="3"/>
      <text x="26" y="52" class="lag">LAGOS LAGOON</text>
      <path d="M0 96 L200 28" stroke="#6a5a4a" stroke-width="7" stroke-dasharray="4 7"/>
      <path d="${ROAD}" fill="none" stroke="#2a1206" stroke-width="16" stroke-linecap="round"/>
      <path d="${ROAD}" fill="none" stroke="#f6c400" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 12"/>
      <text x="520" y="52" class="lag" text-anchor="middle">IKEJA ↗</text><text x="590" y="392" class="lag" text-anchor="end">BACK DOOR = FREEDOM!</text>
      ${nodes}</svg>`;
    host.querySelectorAll('.node.open').forEach((n) => { n.onclick = () => { state.selectedStage = +n.dataset.i; onPick(+n.dataset.i); }; });
  }
  return {
    render,
    select(dir) { state.selectedStage = Math.max(0, Math.min(state.unlocked - 1, state.selectedStage + dir)); render(); },
  };
}
