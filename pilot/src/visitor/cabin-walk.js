/**
 * @file Walking inside something that moves, such as a coach: where one can go between the seats, and sitting down.
 *
 * Places are given along the vehicle, forward from its middle, and across it, to the right.
 */

/** Metres per second inside a vehicle. */
const INDOOR_SPEED = 1.5;

/** How long one must push towards a seat before sitting down, in seconds. */
const TIME_TO_SIT = 0.3;

/**
 * Turns the wish of the visitor into a step along and across the vehicle.
 *
 * @param {{forward: number, sideways: number}} input - from the keys or the joystick
 * @param {number} yaw - direction of view in radians, counter-clockwise from north
 * @param {number} angle - direction of the vehicle in radians, counter-clockwise from east
 * @param {number} dt - time step in seconds
 * @returns {number[]} metres along and across
 */
export function stepInside({ forward, sideways }, yaw, angle, dt) {
  const strength = Math.max(1, Math.hypot(forward, sideways));
  const east = (-Math.sin(yaw) * forward + Math.cos(yaw) * sideways) / strength;
  const north = (Math.cos(yaw) * forward + Math.sin(yaw) * sideways) / strength;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const length = INDOOR_SPEED * dt;
  return [(east * cos + north * sin) * length, (east * sin - north * cos) * length];
}

/**
 * Walks one step, sits down or gets up.
 *
 * @param {Object} place - `along`, `across`, `seat` (null when standing) and `push` (seconds pushed towards a seat)
 * @param {number[]} step - metres along and across, from stepInside
 * @param {Object} cabin - `isFree(along, across)`, and `seatAt(along, side)` that gives a free seat or null
 * @param {number} dt - time step in seconds
 */
export function walkInside(place, [along, across], cabin, dt) {
  if (place.seat) {
    // pushing towards the aisle, or along it, is getting up
    const isUp = across * Math.sign(place.seat.across - place.seat.aisle) < -Math.abs(along) * 0.6;
    place.push = isUp ? place.push + dt : 0;
    if (place.push < TIME_TO_SIT) return;
    Object.assign(place, { along: place.seat.along, across: place.seat.aisle, seat: null, push: 0 });
    return;
  }
  if (cabin.isFree(place.along + along, place.across + across)) {
    place.along += along;
    place.across += across;
    place.push = 0;
    return;
  }
  if (cabin.isFree(place.along + along, place.across)) place.along += along;
  else if (cabin.isFree(place.along, place.across + across)) place.across += across;
  const seat = Math.abs(across) > Math.abs(along) * 0.8 ? cabin.seatAt(place.along, Math.sign(across)) : null;
  place.push = seat ? place.push + dt : 0;
  if (place.push < TIME_TO_SIT) return;
  Object.assign(place, { seat, along: seat.along, across: seat.across, push: 0 });
}
