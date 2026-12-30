/**
 * @file Carries a visitor who is inside a vehicle, and lets go of those who jump to another place.
 */
import { state } from '../core/state.js';
import { gait } from './gait.js';
import { canStand } from './collision.js';

/** Seconds it takes to step up or down, or to sit down. */
const STEP_TIME = 0.45;

/**
 * Puts the visitor in a vehicle.
 *
 * @param {Object} place - `vehicle` with a `group`, `along` and `across` in metres, `walk`, which
 *   moves the visitor, and `isSteering` for one who steers with the arrows
 */
export function boardVehicle(place) {
  const angle = place.vehicle.group.rotation.y;
  state.passenger = {
    ...place,
    angle,
    eyes: state.eyeHeight,
    blend: 1,
    moved: 0,
    east: state.x,
    north: state.y,
  };
  state.walkVelocity = [0, 0];
  state.feet = null;
}

/**
 * Where a place in a vehicle is on the ground.
 *
 * @param {Object} place - vehicle, along and across
 * @param {number} [across] - another distance to the right
 */
function placeOnGround({ vehicle, along, across: own }, across = own) {
  const { position, rotation } = vehicle.group;
  const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
  return [position.x + cos * along + sin * across, -position.z + sin * along - cos * across];
}

/**
 * Lets the visitor out beside the vehicle, if there is room.
 *
 * @param {Object} place - where the visitor is
 * @param {number} across - metres to the right of the middle of the vehicle
 */
export function leaveVehicle(place, across) {
  const ground = placeOnGround(place, across);
  if (!canStand(...ground)) return;
  [state.x, state.y] = ground;
  state.passenger = null;
  // the eyes sink from the height of the floor to the ground
  state.stepDown = state.eyeHeight;
}

/**
 * Moves a passenger for one frame, after the vehicle has moved.
 *
 * @param {{forward: number, sideways: number}} input - from the keys or the joystick
 * @param {number} dt - time step in seconds
 * @returns {boolean} true when the visitor is in a vehicle
 */
export function carryPassenger(input, dt) {
  const place = state.passenger;
  if (!place) return false;
  const isGone = Math.hypot(state.x - place.east, state.y - place.north) > 0.3;
  if (state.flying || state.orbiting || state.photoMode || isGone) {
    state.passenger = null;
    return false;
  }
  const before = [place.along, place.across, place.vehicle];
  const { height } = place.walk(place, input, dt);
  if (state.passenger != place) return false;
  // the view turns with the vehicle
  const { rotation, position } = place.vehicle.group;
  const turned = Math.atan2(Math.sin(rotation.y - place.angle), Math.cos(rotation.y - place.angle));
  if (before[2] == place.vehicle) {
    state.yaw += turned;
    gait.yaw += turned;
  }
  place.angle = rotation.y;
  place.moved =
    before[2] == place.vehicle ? Math.hypot(place.along - before[0], place.across - before[1]) : 0;
  [state.x, state.y] = [place.east, place.north] = placeOnGround(place);
  const target = position.y + height + Math.sin(rotation.z) * place.along;
  // a step up or down is softened, but not the slow rise of a stair
  if (Math.abs(height - (place.target ?? -99)) > 0.3) Object.assign(place, { blend: 1, from: place.eyes });
  place.target = height;
  place.blend = Math.max(0, place.blend - dt / STEP_TIME);
  const u = place.blend * place.blend * (3 - 2 * place.blend);
  place.eyes = target + (place.from - target) * u;
  state.eyeHeight = place.eyes;
  state.hover = 0;
  return true;
}
