/**
 * @file Switches between walking and flying.
 */
import { TAU, byId } from '../core/helpers.js';
import { isMobile, view } from '../core/stage.js';
import { state } from '../core/state.js';
import { floorAt } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { landOnFerry } from '../ferry/ferry-riding.js';
import { canStand, isFree } from './collision.js';
import { EYES } from './eyes.js';
import { keys } from './movement.js';
import { markPlaceButton } from './place-buttons.js';
import { showPhoto } from './view.js';

/** How far the last landing moved the visitor, in metres. */
let relocatedBy = 0;

/**
 * Starts or stops flying. Landing may move the visitor to the nearest free place.
 *
 * @param {boolean} on - new setting
 * @param {boolean} immediate - skip the gradual change
 */
export function setFlying(on, immediate) {
  relocatedBy = 0;
  if (on && !state.flying) {
    state.flightHeight = groundHeight(state.x, state.y) + 1.7 + state.hover;
    state.flightTarget = state.flightHeight + 14;
  } else if (!on && state.flying && !immediate && !landOnFerry(state.x, state.y, state.flightHeight - EYES)) {
    let floor = floorAt(state.x, state.y, state.flightHeight - EYES);
    if (floor !== null && !isFree(state.x, state.y, floor)) floor = null;
    if (floor === null && !canStand(state.x, state.y)) {
      let b = null;
      for (let r = 2; r < 5200 && !b; r += r < 60 ? 2 : r < 400 ? 8 : 40)
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * TAU;
          if (canStand(state.x + Math.cos(a) * r, state.y + Math.sin(a) * r)) {
            b = [state.x + Math.cos(a) * r, state.y + Math.sin(a) * r];
            break;
          }
        }
      if (b) {
        relocatedBy = Math.hypot(b[0] - state.x, b[1] - state.y);
        [state.x, state.y] = b;
      }
    }
    state.feet = floor ?? groundHeight(state.x, state.y);
    state.hover = Math.max(0, Math.min(40, state.flightHeight - state.feet - EYES));
  }
  state.flying = on;
  state.velocity = [0, 0, 0];
  byId('fly-button').setAttribute('aria-pressed', on);
  byId('altitude').hidden = !on;
  for (const k of ['r', 'c']) keys[k] = 0;
}

/**
 * Moves the visitor to a point. One who flies stays in the air, and one who walks lands on the nearest free place.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {number[]} metres east and north of where they came, and the compass direction in degrees
 */
export function goToGround(x, y) {
  if (state.photoMode) showPhoto(false);
  const wasFlying = state.flying;
  state.orbiting = false;
  state.passenger = null;
  setFlying(true);
  [state.x, state.y] = [x, y];
  if (wasFlying) {
    // hills may be higher there
    state.flightTarget = Math.max(state.flightTarget, groundHeight(x, y) + 15);
    state.flightHeight = Math.max(state.flightHeight, state.flightTarget);
  } else {
    state.flightHeight = groundHeight(x, y) + EYES;
    setFlying(false);
  }
  return [state.x, state.y, ((((-state.yaw * 180) / Math.PI) % 360) + 360) % 360];
}

/**
 * Handles the fly button: takes off or lands, and explains it to the visitor.
 */
export function toggleFlight() {
  if (state.photoMode) showPhoto(false);
  if (state.orbiting) {
    state.orbiting = false;
    state.x = state.orbitX;
    state.y = state.orbitY;
    state.hover = 0;
    markPlaceButton();
    setFlying(true);
    state.flightHeight = groundHeight(state.x, state.y) + 60;
    state.flightTarget = state.flightHeight;
  } else setFlying(!state.flying);
  const h = byId('hint');
  h.textContent = state.flying
    ? isMobile
      ? 'Du flyr dit du ser. Styr med spaken, og bruk Opp og Ned for høyden.'
      : 'Du flyr dit du ser. W A S D flytter deg, mellomrom går opp, C går ned, Shift gir fart. F lander.'
    : relocatedBy > 40
      ? 'Der var det ikke noe å stå på. Du landet på nærmeste sted der du kan gå.'
      : 'Du går igjen.';
  h.style.opacity = 1;
  clearTimeout(toggleFlight.t);
  toggleFlight.t = setTimeout(
    () => (h.style.opacity = 0),
    state.flying ? 9000 : relocatedBy > 40 ? 6000 : 2500,
  );
  view.focus();
}
