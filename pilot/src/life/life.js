/**
 * @file Everything that lives and moves by itself: animals, birds and smoke.
 */
import { state } from '../core/state.js';
import { buildBirds, updateBirds } from './birds.js';
import { buildLivestock, updateLivestock } from './livestock.js';
import { buildSmoke, updateSmoke } from './smoke.js';

/** Seconds since the start, for everything that moves here. */
let time = 0;

/**
 * Builds the animals, the birds and the smoke.
 */
export function buildLife() {
  buildLivestock();
  buildBirds();
  buildSmoke();
}

/**
 * Moves everything for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateLife(dt) {
  time += dt;
  updateSmoke(time, !state.photoMode);
  updateBirds(time, !state.photoMode);
  updateLivestock(time, !state.photoMode);
}
