// Keyboard and mouse state. Actions are read by name so modules never see key codes.
const MAP = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], fwd: ['ArrowUp', 'KeyW'], back: ['ArrowDown', 'KeyS'],
  jump: ['Space'], dart: ['ShiftLeft', 'ShiftRight'], hide: ['KeyC', 'ControlLeft', 'KeyE'],
  pause: ['KeyP', 'Escape'], confirm: ['Enter'], restart: ['KeyR'], title: ['KeyT'], item1: ['Digit1', 'KeyQ'], item2: ['Digit2', 'KeyF'], item3: ['Digit3', 'KeyG'], controls: ['KeyH', 'F1'],
};
const held = new Set();
const pressed = new Set();
export const mouse = { x: 0, y: 0, moved: false };

export function initInput(target) {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'F1') e.preventDefault();
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  target.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    mouse.moved = true;
  });
}
export const isDown = (a) => MAP[a].some((c) => held.has(c));
export const wasPressed = (a) => MAP[a].some((c) => pressed.has(c));
export const endInputFrame = () => pressed.clear();
