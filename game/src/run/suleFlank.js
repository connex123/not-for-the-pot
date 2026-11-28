// Sule's flank-and-net ambush: he overtakes down a side lane, plants himself ahead, and hurls an aimed net across the lane.
// Dodge by sidestepping after the throw or by jumping the low net. Seeded so staged and live runs agree.
import * as THREE from 'three';
import { createSule } from '../actors/sule.js';
import { wovenCage, glowTex } from '../world/textureFactory.js';
import { glowMat } from '../core/toonKit.js';
import { sfx } from '../audio/soundEngine.js';
import { mulberry32 } from '../core/rng.js';

export function createSuleFlank({ scene, tk, hooks }) {
  const sule = createSule(); sule.group.visible = false; scene.add(sule.group);
  const net = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshLambertMaterial({ map: wovenCage(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  net.rotation.x = -Math.PI / 2; net.visible = false; scene.add(net);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.09, 6, 24), new THREE.MeshLambertMaterial({ color: 0xe8d8a8 })); net.add(rim);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), glowMat(0xff3a2a, 0.45, glowTex())); strip.rotation.x = -Math.PI / 2; strip.visible = false; scene.add(strip);
  let r = mulberry32(1), state = 'off', timer = 8, side = 1, x = 7, d = 0, lineD = 0, t = 0, nx = 0, nvx = 0, hit = false, runT = 0, alt = 1, faceYaw = null;
  const api = {
    group: sule.group, state: () => state, pos: () => ({ x, d }),
    reset(seed) { faceYaw = null; r =mulberry32(seed * 31 + 5); state = 'off'; timer = 7 + r() * 5; sule.group.visible = net.visible = strip.visible = false; alt = r() < 0.5 ? 1 : -1; },
    // Staged scenes (screenshots) pose him directly.
    pose(s, sd, ld, st, netX, px = s * 6.8, yaw = null) { faceYaw = yaw; side = s; x = px; d = sd; lineD = ld; state = st; t = 0.2; nx = netX; strip.visible = false; net.visible = st === 'throw'; hit = false; sule.group.visible = true; api.draw(0.6); },
    update(dt, enabled, tkSpeed) {
      t += dt; runT += dt;
      if (state === 'off') {
        if (enabled && (timer -= dt) <= 0) { side = alt = -alt; x = side * 6.8; d = tk.d - 16; state = 'run'; t = 0; sule.group.visible = true; hooks.toast('SULE FLANKS!', '#c9a0ff'); sfx.search(); }
      } else if (state === 'run') {
        d += (tkSpeed * 1.3 + 5) * dt;
        if (d > tk.d + 26) { state = 'ready'; t = 0; lineD = d; strip.visible = true; sfx.spotted(); }
      } else if (state === 'ready') {
        if (tk.d >= lineD - 7.5 || t > 3) { // throw: the net lands on the turkey's lane at the moment it arrives, so jump or sidestep
          const arrive = Math.max(0.25, (lineD - tk.d) / Math.max(8, tkSpeed)); nx = x; nvx = (tk.x - x) / arrive; net.visible = true; state = 'throw'; t = 0; hit = false; sfx.net();
        }
      } else if (state === 'throw') {
        nx += nvx * dt;
        if (!hit && Math.abs(lineD - tk.d) < 1.5 && Math.abs(nx - tk.x) < 1.9 && tk.y < 0.9 && !tk.hiding && tk.invuln <= 0) { hit = true; hooks.damage('net'); }
        if (t > 1.1 || tk.d > lineD + 4) { state = 'done'; t = 0; net.visible = false; strip.visible = false; }
      } else if (state === 'done') {
        d -= 8 * dt; if (t > 1.6 || d < tk.d - 30) { state = 'off'; timer = 10 + r() * 8; sule.group.visible = false; }
      }
      if (!enabled && state !== 'off' && tk.d > lineD + 6) { state = 'off'; timer = 8; sule.group.visible = net.visible = strip.visible = false; }
      api.draw(dt);
    },
    draw(dt) {
      sule.group.position.set(x, 0, -d);
      const facing = faceYaw !== null ? faceYaw : state === 'run' || state === 'done' ? 0 : side * Math.PI / 2;
      sule.group.rotation.y = state === 'done' ? Math.PI : facing;
      sule.update(runT, { run: state === 'run' || state === 'done' ? 1 : 0, raise: state === 'ready' ? 1 : state === 'throw' ? Math.max(0, 1 - t * 4) : 0, alert: state === 'ready' });
      net.position.set(nx, 0.75, -lineD); net.rotation.z += dt * 6; strip.position.set(0, 0.07, -lineD);
      strip.material.opacity = 0.3 + Math.sin(runT * 16) * 0.15;
    },
  };
  return api;
}
