/**
 * @file Looking around with mouse or finger, and the wheel.
 */
import { view } from '../core/stage.js';
import { state } from '../core/state.js';

/** Last position of the pointer while dragging. */
let dragFrom = null;

/**
 * Connects mouse, touch and wheel.
 */
export function initPointerInput() {
  view.addEventListener('pointerdown', (e) => {
    dragFrom = [e.clientX, e.clientY];
    state.pressed = [e.clientX, e.clientY, performance.now()];
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', (e) => {
    if (!dragFrom) return;
    const a = e.clientX - dragFrom[0],
      b = e.clientY - dragFrom[1];
    dragFrom = [e.clientX, e.clientY];
    if (state.orbiting) {
      state.orbitAngle -= a * 0.005;
      state.orbitDistance = Math.max(60, Math.min(900, state.orbitDistance + b * 0.6));
    } else if (!state.photoMode) {
      state.yaw += a * 0.0042;
      state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch + b * 0.0042));
    }
  });
  for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, () => (dragFrom = null));
  view.addEventListener(
    'wheel',
    (e) => {
      if (state.orbiting) {
        state.orbitDistance = Math.max(60, Math.min(900, state.orbitDistance + e.deltaY * 0.12));
        e.preventDefault();
      } else if (state.flying) {
        state.flightTarget += -e.deltaY * (0.02 + state.hover * 0.0015);
        e.preventDefault();
      }
    },
    { passive: false },
  );
}
