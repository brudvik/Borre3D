/**
 * @file Moves a visitor who stands on the track out of the way of a train.
 */
import { state } from '../core/state.js';
import { movingObstacles } from '../visitor/collision.js';

/**
 * Moves the visitor to the nearest side of the vehicles.
 *
 * @param {number} first - number of the first vehicle among the obstacles that move
 * @param {number} count - number of vehicles
 */
export function clearTrack(first, count) {
  if (state.flying || state.orbiting || state.photoMode || state.passenger) return;
  for (const [x, y, angle, length, width] of movingObstacles.slice(first, first + count)) {
    const along = (state.x - x) * Math.cos(angle) + (state.y - y) * Math.sin(angle);
    const beside = -(state.x - x) * Math.sin(angle) + (state.y - y) * Math.cos(angle);
    if (Math.abs(along) > length + 2 || Math.abs(beside) > width) continue;
    const step = Math.sign(beside || 1) * (width + 0.15) - beside;
    state.x -= Math.sin(angle) * step;
    state.y += Math.cos(angle) * step;
  }
}
