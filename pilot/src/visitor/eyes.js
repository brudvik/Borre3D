/**
 * @file Where the feet of the visitor are, and how the eyes follow them softly over steps and stairs.
 *
 * The feet always stand on the floor. Only the eyes lag behind, so that one who runs up a stair never falls through it.
 */
import { footing } from '../core/bridges.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';

/** Metres from the feet to the eyes. */
export const EYES = 1.7;

/** Where the visitor was in the last frame. */
let lastPlace = [0, 0];

/**
 * Height of the feet, or of what is right below a visitor who comes down through the air.
 */
export function feetHeight() {
  return state.feet ?? state.eyeHeight - EYES - state.hover;
}

/**
 * Finds the height of the eyes of a visitor on foot or in the air.
 *
 * @param {number} dt - time step in seconds
 */
export function placeEyes(dt) {
  const isWalking = !state.flying && Math.hypot(state.x - lastPlace[0], state.y - lastPlace[1]) < 1;
  lastPlace = [state.x, state.y];
  state.feet = state.flying ? null : footing(state.x, state.y, feetHeight());
  const eyes = (state.feet ?? groundHeight(state.x, state.y)) + EYES + state.hover;
  // those who step up or down do not jump, but those who go to another place do
  const step = Math.abs(eyes - state.eyeHeight);
  if (isWalking && state.stepDown === null && step > 0.12 && step < 2.5) state.stepDown = state.eyeHeight;
  if (state.stepDown !== null) state.stepDown += (eyes - state.stepDown) * (1 - Math.exp(-dt * 9));
  if (
    state.stepDown === null ||
    Math.abs(state.stepDown - eyes) < 0.02 ||
    Math.abs(state.stepDown - eyes) > 4
  )
    state.stepDown = null;
  state.eyeHeight = state.stepDown ?? eyes;
}
