/**
 * @file The drivers: keep the speed, stop for people, cars and barriers, and drive on when the road is clear.
 */
import { pointOnRoute } from './routes.js';

/** Acceleration in metres per second squared. */
const CAR_ACCELERATION = 1.5;

/** Braking in metres per second squared. */
const CAR_BRAKING = 3.2;

/** Anything this close to the path is in the way, in metres. */
const CLEARANCE = 2.1;

/** Distance from the middle of the car to where it should stop before an obstacle. */
const STOP_BEFORE = 5.6;

/** The hardest braking, in metres per second squared. A driver who would need more than this goes on. */
const HARD_BRAKING = 6;

/** Cosine of the largest angle between two vehicles that drive the same way. */
const SAME_WAY = 0.7;

/** Nobody overtakes the queue when closed barriers are this near, in metres. */
const QUEUE = 60;

/** Seconds a driver waits for a car on another way before driving on, so that two never wait for each other. */
const PATIENCE = 5;

/**
 * The direction of the road at a place on a route, in radians.
 *
 * @param {Object} route - from createRoute
 * @param {number} distance - metres from the start
 */
function headingOnRoute(route, distance) {
  const [a, b] = [-1.2, 1.2].map((step) => pointOnRoute(route, distance + step));
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}

/**
 * How far ahead a vehicle in the same lane is, or null when it is behind, beside or on another way.
 *
 * @param {Object} car - the car
 * @param {Object} other - the other vehicle: x and y in metres, and its `heading` in radians
 * @param {number} reach - how far the driver looks, in metres
 */
function gapInLane(car, other, reach) {
  const [dx, dy] = [other.x - car.x, other.y - car.y];
  if (other.heading === undefined || Math.hypot(dx, dy) > reach + CLEARANCE) return null;
  const heading = headingOnRoute(car.route, car.distance);
  const along = dx * Math.cos(heading) + dy * Math.sin(heading);
  // of two at the same place, the one with the lowest number drives first
  if (along < -0.25 || (along < 0.25 && other.number > car.number)) return null;
  let [nearest, gap] = [CLEARANCE, null];
  for (let ahead = 0; ahead < reach + CLEARANCE; ahead += 0.5) {
    const [x, y] = pointOnRoute(car.route, car.distance + ahead);
    const away = Math.hypot(other.x - x, other.y - y);
    if (away < nearest) [nearest, gap] = [away, ahead];
  }
  if (gap === null || Math.cos(other.heading - headingOnRoute(car.route, car.distance + gap)) < SAME_WAY)
    return null;
  return gap;
}

/**
 * The nearest vehicle ahead in the same lane. A driver never loses patience with it, however long it stands.
 *
 * @param {Object} car - the car
 * @param {Object[]} vehicles - the others
 * @param {number} reach - how far the driver looks, in metres
 * @returns {{leader: Object, room: number, inLane: Set}} the room is in metres, or Infinity. Everyone in the lane
 */
function findLeader(car, vehicles, reach) {
  const found = { leader: null, room: Infinity, inLane: new Set() };
  for (const other of vehicles) {
    const gap = gapInLane(car, other, reach);
    if (gap === null) continue;
    found.inLane.add(other);
    // where two lanes meet, both may see the other one ahead
    if (other.leader == car && car.number < other.number) continue;
    if (gap - CLEARANCE < found.room) Object.assign(found, { leader: other, room: gap - CLEARANCE });
  }
  return found;
}

/**
 * How far ahead the first obstacle is.
 *
 * @param {Object} car - the car
 * @param {Object[]} obstacles - what is in the way: x and y in metres
 * @param {number} reach - how far the driver looks, in metres
 * @returns {number} metres, or Infinity
 */
export function clearAhead(car, obstacles, reach) {
  const near = obstacles.filter(({ x, y }) => Math.hypot(x - car.x, y - car.y) < reach + CLEARANCE);
  if (!near.length) return Infinity;
  for (let ahead = 2.5 + (car.nose ?? 0); ahead < reach; ahead += 1.5) {
    const [px, py] = pointOnRoute(car.route, car.distance + ahead);
    if (near.some(({ x, y }) => Math.hypot(x - px, y - py) < CLEARANCE)) return ahead;
  }
  return Infinity;
}

/**
 * Drives one step.
 *
 * @param {Object} car - route, distance, speed, waited, and x and y in metres. A long one also has `nose`, how much
 *   further it is to its front than in a car, and may have its own `braking`
 * @param {Object[]} people - where people and long vehicles are: x and y in metres
 * @param {Object[]} otherCars - the other cars
 * @param {number} dt - time step in seconds
 * @param {number} [barrier] - where on the route to wait for closed barriers, or Infinity when they are open
 */
export function drive(car, people, otherCars, dt, barrier = Infinity) {
  const left = barrier - car.distance;
  // a car that has passed the line, or cannot stop before it, clears the crossing
  const closed = left > -0.5 && (car.speed * car.speed) / (2 * HARD_BRAKING) <= Math.max(0, left) + 0.5;
  const queueing = closed && left < QUEUE;
  const { nose = 0, braking = CAR_BRAKING } = car;
  const reach = 9 + nose + (car.speed * car.speed) / (2 * braking) + car.speed * 0.6;
  const ignoreCars = !queueing && car.waited > PATIENCE + car.number;
  const person = clearAhead(car, people, reach);
  const { leader, room, inLane } = findLeader(car, [...otherCars, ...people], reach);
  const crossing = otherCars.filter((other) => !inLane.has(other));
  const vehicle = ignoreCars ? Infinity : clearAhead(car, crossing, reach);
  const free = Math.max(
    0,
    Math.min(Math.min(person, vehicle, room) - STOP_BEFORE - nose, closed ? left : Infinity),
  );
  const allowed = Math.min(car.route.speeds[Math.floor(car.distance)] ?? 0, Math.sqrt(2 * braking * free));
  if (car.speed > allowed) car.speed = Math.max(allowed, car.speed - CAR_BRAKING * 2.2 * dt);
  else car.speed = Math.min(allowed, car.speed + CAR_ACCELERATION * dt);
  if (car.speed < 0.05 && free == 0) car.speed = 0;
  if (ignoreCars && car.speed > 4) car.waited = 0;
  else if (car.speed < 0.3 && vehicle < person && !queueing) car.waited += dt;
  car.distance += car.speed * dt;
  [car.x, car.y] = pointOnRoute(car.route, car.distance);
  car.heading = headingOnRoute(car.route, car.distance);
  car.leader = leader;
}
