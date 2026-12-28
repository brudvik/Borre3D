/**
 * @file How it feels to walk: the head follows the steps, and the eyes follow the mouse softly.
 */
import { reducedMotion } from '../core/stage.js';
import { state } from '../core/state.js';
import { playFootstep } from '../sound/footsteps.js';

/** Moving further than this between two frames is a jump to another place, in metres. */
const JUMP = 3;

/** What the camera needs: height and sideways shift in metres, and the smoothed direction of view. */
export const gait = { rise: 0, shift: 0, yaw: 0, pitch: 0, speed: 0, steps: 0 };

/** Position in the last frame. */
const last = { x: Infinity, y: 0 };

/** Length of one step in metres: longer when running. */
const stepLength = (speed) => 0.6 + 0.2 * speed;

/**
 * Follows the visitor for one frame, and plays the sound of each step.
 *
 * @param {number} dt - time step in seconds
 */
export function updateGait(dt) {
  // a passenger moves with the vehicle, but only takes steps inside it
  const moved = state.passenger ? state.passenger.moved : Math.hypot(state.x - last.x, state.y - last.y);
  const jumped = moved > JUMP + 40 * dt * (state.flying ? 10 : 1);
  last.x = state.x;
  last.y = state.y;
  if (jumped) {
    state.walkVelocity = [0, 0];
    gait.speed = 0;
  }
  // nobody turns this far between two frames, so it is a jump, too
  const turned = Math.abs(state.yaw - gait.yaw) > 1;
  const follow = jumped || turned || reducedMotion ? 1 : 1 - Math.exp(-dt * 22);
  gait.yaw += (state.yaw - gait.yaw) * follow;
  gait.pitch += (state.pitch - gait.pitch) * follow;

  const walking = !jumped && !state.flying && state.hover < 0.05 && dt > 0;
  gait.speed += ((walking ? moved / dt : 0) - gait.speed) * (1 - Math.exp(-dt * 10));
  if (walking && moved > 1e-4) {
    const before = Math.floor(gait.steps);
    gait.steps += moved / stepLength(gait.speed);
    if (Math.floor(gait.steps) > before && gait.speed > 0.5)
      playFootstep(state.x, state.y, gait.speed, state.passenger);
  }
  // the head is lowest when the foot lands, and leans towards the foot that carries the weight
  const effort = reducedMotion ? 0 : Math.min(1, gait.speed / 3.2) + Math.min(1, gait.speed / 8);
  gait.rise = -Math.cos(gait.steps * 2 * Math.PI) * 0.02 * effort;
  gait.shift = Math.sin(gait.steps * Math.PI) * 0.011 * effort;
}
