/**
 * @file Moves the visitor: walking, flying, and circling in the overview.
 */
import { footing, isTooSteep } from '../core/bridges.js';
import { camera, reducedMotion, scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { floorAt } from '../core/storeys.js';
import { groundHeight, insideDetailed } from '../core/terrain.js';
import { boardCutter } from '../boats/cutter-riding.js';
import { boardMotorBoat } from '../boats/motor-boat-riding.js';
import { boardBus } from '../bus/bus-riding.js';
import { boardFerry } from '../ferry/ferry-riding.js';
import { deckUnder } from '../ferry/ship-places.js';
import { boardTrain } from '../railway/riding.js';
import { insideHouse, isFree } from './collision.js';
import { EYES, feetHeight } from './eyes.js';

/** Held keys, by movement. */
export const keys = {};

/** The longest step that is tried at once, in metres: shorter than a railing is thick. */
const LONGEST_STEP = 0.12;

/** Nobody walks over the edge of a stair or a landing that is higher than this, in metres. */
const HIGHEST_DROP = 1.5;

/** Position of the joystick, -1..1. */
export const stick = { x: 0, y: 0 };

/**
 * Circles above the place, seen from the air.
 *
 * @param {number} dt - time step in seconds
 */
export function moveOrbiting(dt) {
  scene.fog.near = 400;
  scene.fog.far = 5200;
  state.orbitAngle += (((keys.a || 0) - (keys.d || 0)) * 0.8 + (reducedMotion ? 0 : 0.02)) * dt;
  state.orbitDistance = Math.max(
    60,
    Math.min(900, state.orbitDistance + ((keys.s || 0) - (keys.w || 0)) * 70 * dt),
  );
  const lz = groundHeight(state.orbitX, state.orbitY);
  camera.position.set(
    state.orbitX + Math.sin(state.orbitAngle) * state.orbitDistance,
    lz + state.orbitDistance * 0.42,
    -state.orbitY + Math.cos(state.orbitAngle) * state.orbitDistance,
  );
  camera.lookAt(state.orbitX, lz, -state.orbitY);
}

/**
 * Moves one step while flying, and slides along houses.
 *
 * @param {number} strength - length of the input, 0..1 or more
 * @param {number} forward - forward input
 * @param {number} sideways - input to the right
 * @param {number} dt - time step in seconds
 */
export function moveFlying(strength, forward, sideways, dt) {
  const h = Math.max(0, state.flightHeight - groundHeight(state.x, state.y)),
    v = ((9 + Math.min(110, h * 0.55)) * (keys.shift ? 3 : 1)) / Math.max(1, strength),
    cp = Math.cos(state.pitch),
    m = [
      (-Math.sin(state.yaw) * forward * cp + Math.cos(state.yaw) * sideways) * v,
      (Math.cos(state.yaw) * forward * cp + Math.sin(state.yaw) * sideways) * v,
      Math.sin(state.pitch) * forward * v +
        ((keys.r || 0) - (keys.c || 0)) * (5 + h * 0.4) * (keys.shift ? 2 : 1),
    ],
    e = 1 - Math.exp(-dt * (reducedMotion ? 30 : 5));
  for (let i = 0; i < 3; i++) state.velocity[i] += (m[i] - state.velocity[i]) * e;
  let X = Math.max(-6900, Math.min(13000, state.x + state.velocity[0] * dt)),
    Y = Math.max(-5750, Math.min(8300, state.y + state.velocity[1] * dt));
  state.flightTarget += state.velocity[2] * dt;
  // quays, landings and the decks of the ferry carry those who come from above
  const above = state.flightHeight - EYES;
  const floor = (p, q) =>
    Math.max(groundHeight(p, q), 0.35, floorAt(p, q, above) ?? 0, deckUnder(p, q, above)?.height ?? 0) + 1.6;
  state.flightTarget = Math.max(floor(X, Y), Math.min(900, state.flightTarget));
  let Z = state.flightHeight + (state.flightTarget - state.flightHeight) * (1 - Math.exp(-dt * 6));
  Z = Math.max(Z, floor(X, Y));
  if (!insideHouse(state.x, state.y, state.flightHeight) && insideHouse(X, Y, Z)) {
    if (!insideHouse(X, state.y, Z)) Y = state.y;
    else if (!insideHouse(state.x, Y, Z)) X = state.x;
    else {
      X = state.x;
      Y = state.y;
    }
    if (insideHouse(X, Y, Z)) Z = state.flightTarget = state.flightHeight;
  }
  state.x = X;
  state.y = Y;
  state.flightHeight = Z;
  state.hover = Math.max(0.001, state.flightHeight - groundHeight(state.x, state.y) - 1.7);
}

/**
 * Moves one step on foot, and slides along obstacles.
 *
 * @param {number} dt - time step in seconds
 * @param {number} strength - length of the input, 0..1 or more
 * @param {number} forward - forward input
 * @param {number} sideways - input to the right
 */
export function moveWalking(dt, strength, forward, sideways) {
  if (state.hover) state.hover = state.hover < 0.03 ? 0 : state.hover * Math.exp(-dt * 5);
  // the speed rises and falls softly, and stops a little faster than it starts
  const top = strength > 0.05 ? ((keys.shift ? 8 : 3.2) * Math.min(1, strength)) / strength : 0,
    wanted = [
      (-Math.sin(state.yaw) * forward + Math.cos(state.yaw) * sideways) * top,
      (Math.cos(state.yaw) * forward + Math.sin(state.yaw) * sideways) * top,
    ],
    ease = 1 - Math.exp(-dt * (reducedMotion ? 40 : top ? 7 : 10)),
    velocity = state.walkVelocity;
  for (const i of [0, 1]) velocity[i] += (wanted[i] - velocity[i]) * ease;
  if (Math.hypot(...velocity) < 0.03) {
    state.walkVelocity = [0, 0];
    return;
  }
  const count = Math.ceil((Math.hypot(...velocity) * dt) / LONGEST_STEP);
  for (let i = 0; i < count && !state.passenger; i++) takeStep(velocity, dt / count);
}

/**
 * Takes one short step, unless something is in the way.
 *
 * @param {number[]} velocity - metres per second east and north; set to zero where the visitor is stopped
 * @param {number} dt - time step in seconds
 */
function takeStep(velocity, dt) {
  const X = state.x + velocity[0] * dt,
    Y = state.y + velocity[1] * dt,
    feet = feetHeight(),
    isDry = (p, q) => (insideDetailed(p, q, 5) && groundHeight(p, q) > 0.42) || floorAt(p, q, feet) !== null,
    stuck = !isFree(state.x, state.y, feet),
    isAbyss = (p, q) => floorAt(state.x, state.y, feet) !== null && footing(p, q, feet) < feet - HIGHEST_DROP,
    ok = (p, q) =>
      isDry(p, q) &&
      !isAbyss(p, q) &&
      (stuck || isFree(p, q, feet)) &&
      !isTooSteep([state.x, state.y], [p, q], feet);
  if (boardTrain(X, Y) || boardBus(X, Y) || boardFerry(X, Y, feet)) return;
  if (boardCutter(X, Y, feet) || boardMotorBoat(X, Y)) return;
  if (ok(X, Y)) {
    state.x = X;
    state.y = Y;
  } else if (ok(X, state.y)) {
    state.x = X;
    velocity[1] = 0;
  } else if (ok(state.x, Y)) {
    state.y = Y;
    velocity[0] = 0;
  } else velocity[0] = velocity[1] = 0;
  if (state.feet !== null) state.feet = footing(state.x, state.y, feet);
}
