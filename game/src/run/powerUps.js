// Power-up logic: pickups go to HUD item slots (keys 1-3) or apply at once (zobo); timers for dash/disguise/decoy.
import * as THREE from 'three';
import { state } from '../core/gameState.js';
import { ITEMS, MAX_HEARTS } from '../core/config.js';
import { wasPressed } from '../core/input.js';
import { sfx } from '../audio/soundEngine.js';
import { ankara } from '../world/textureFactory.js';
import { sph, at } from '../core/toonKit.js';

const DURATION = { dash: 3.2, disguise: 5.0, decoy: 3.6 };
const NAMES = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export function createPowerUps({ scene, turkeyGroup, tk, brain, hud, fx }) {
  const cloak = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), new THREE.MeshLambertMaterial({ map: ankara(6), side: THREE.DoubleSide }));
  cloak.position.set(0, 0.5, 0); cloak.scale.set(1, 1.1, 1.25); cloak.visible = false; turkeyGroup.add(cloak);
  const bait = new THREE.Group(); for (let i = 0; i < 5; i++) bait.add(at(sph(0.28, 0xe8a83a, 0.03), Math.cos(i * 1.3) * 0.4, 0.3 + (i % 2) * 0.3, Math.sin(i * 1.3) * 0.4));
  bait.visible = false; scene.add(bait);
  const api = {
    reset() { Object.assign(state.items, { dash: 0, disguise: 0, decoy: 0 }); Object.assign(state.active, { dash: 0, disguise: 0, decoy: 0 }); state.zoboDrunk = 0; cloak.visible = false; bait.visible = false; brain.decoyT = 0; },
    collect(type) {
      const it = NAMES[type]; sfx.powerup(); fx.burst(tk.x, 1.6, -tk.d, 14, [0xffd23a, 0xffffff]);
      if (type === 'zobo') { state.zoboDrunk++; if (state.lives < MAX_HEARTS) state.lives++; hud.toast('ZOBO! +1 LIFE', it.color); return; }
      state.items[type] = Math.min(3, state.items[type] + 1); hud.toast(`${it.name}  [${it.key}]`, it.color);
    },
    use(type) {
      if (state.items[type] <= 0 || state.active[type] > 0) return;
      state.items[type]--; state.active[type] = DURATION[type]; sfx.powerup();
      if (type === 'dash') hud.toast('SUYA DASH!', '#ff7a3a', true);
      if (type === 'disguise') hud.toast('ANKARA DISGUISE!', '#6aa0ff', true);
      if (type === 'decoy') {
        hud.toast('PUFF-PUFF!', '#ffd060', true); bait.visible = true; bait.position.set(brain.x * 0.5, 0, -Math.max(brain.d + 5, tk.d - 9)); brain.decoyT = DURATION.decoy;
      }
    },
    update(dt) {
      for (const k of ['dash', 'disguise', 'decoy']) if (state.active[k] > 0) state.active[k] = Math.max(0, state.active[k] - dt);
      if (wasPressed('item1')) api.use('dash'); if (wasPressed('item2')) api.use('disguise'); if (wasPressed('item3')) api.use('decoy');
      cloak.visible = state.active.disguise > 0;
      if (bait.visible) { bait.rotation.y += dt * 2; if (state.active.decoy <= 0) bait.visible = false; }
      tk.disguised = state.active.disguise > 0; tk.dashing = state.active.dash > 0;
    },
  };
  return api;
}
