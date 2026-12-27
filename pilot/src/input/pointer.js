/**
 * @file Looking around with mouse or finger, two fingers to get closer or higher, and the wheel.
 */
import { view } from '../core/stage.js';
import { state } from '../core/state.js';

/** The fingers (or the mouse) on the view: id and last position. */
const pointers = new Map();

/** Keeps a number between two limits. */
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** The distance between two fingers, in pixels. */
function fingerDistance() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

/**
 * Moves closer to the village in the view from the air, or changes the altitude when flying.
 *
 * @param {number} pixels - positive to get closer
 */
function pinch(pixels) {
  if (state.orbiting) state.orbitDistance = clamp(state.orbitDistance - pixels * 1.2, 60, 900);
  else if (state.flying) state.flightTarget -= pixels * (0.06 + state.hover * 0.004);
}

/**
 * Turns the head, or moves around the village in the view from the air.
 *
 * @param {number} right - pixels to the right
 * @param {number} down - pixels down
 */
function drag(right, down) {
  if (state.orbiting) {
    state.orbitAngle -= right * 0.005;
    state.orbitDistance = clamp(state.orbitDistance + down * 0.6, 60, 900);
  } else if (!state.photoMode) {
    state.yaw += right * 0.0042;
    state.pitch = clamp(state.pitch + down * 0.0042, -1.2, 1.2);
  }
}

/**
 * Connects mouse, touch and wheel.
 */
export function initPointerInput() {
  view.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    // a tap with two fingers is not a tap on a house
    state.pressed = pointers.size == 1 ? [e.clientX, e.clientY, performance.now()] : null;
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', (e) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const before = pointers.size == 2 && fingerDistance();
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (before) pinch(fingerDistance() - before);
    else if (pointers.size == 1) drag(e.clientX - last[0], e.clientY - last[1]);
  });
  for (const n of ['pointerup', 'pointercancel'])
    view.addEventListener(n, (e) => pointers.delete(e.pointerId));
  view.addEventListener(
    'wheel',
    (e) => {
      if (state.orbiting) {
        state.orbitDistance = clamp(state.orbitDistance + e.deltaY * 0.12, 60, 900);
        e.preventDefault();
      } else if (state.flying) {
        state.flightTarget += -e.deltaY * (0.02 + state.hover * 0.0015);
        e.preventDefault();
      }
    },
    { passive: false },
  );
}
