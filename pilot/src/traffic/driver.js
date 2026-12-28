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

/** Nobody overtakes the queue when closed barriers are this near, in metres. */
const QUEUE = 60;

/** Seconds a driver waits for another car before driving on, so that two never wait for each other. */
const PATIENCE = 5;

/**
 * How far ahead the first obstacle is.
 *
 * @param {Object} car - the car
 * @param {number[][]} obstacles - points in the way: metres east and north
 * @param {number} reach - how far the driver looks, in metres
 * @returns {number} metres, or Infinity
 */
export function clearAhead(car, obstacles, reach) {
  const near = obstacles.filter(([x, y]) => Math.hypot(x - car.x, y - car.y) < reach + CLEARANCE);
  if (!near.length) return Infinity;
  for (let ahead = 2.5 + (car.nose ?? 0); ahead < reach; ahead += 1.5) {
    const [px, py] = pointOnRoute(car.route, car.distance + ahead);
    if (near.some(([x, y]) => Math.hypot(x - px, y - py) < CLEARANCE)) return ahead;
  }
  return Infinity;
}

/**
 * Drives one step.
 *
 * @param {Object} car - route, distance, speed, waited, and x and y in metres. A long one also has `nose`, how much
 *   further it is to its front than in a car, and may have its own `braking`
 * @param {number[][]} people - where people stand
 * @param {number[][]} otherCars - where the other cars are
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
  const vehicle = ignoreCars ? Infinity : clearAhead(car, otherCars, reach);
  const free = Math.max(
    0,
    Math.min(Math.min(person, vehicle) - STOP_BEFORE - nose, closed ? left : Infinity),
  );
  const allowed = Math.min(car.route.speeds[Math.floor(car.distance)] ?? 0, Math.sqrt(2 * braking * free));
  if (car.speed > allowed) car.speed = Math.max(allowed, car.speed - CAR_BRAKING * 2.2 * dt);
  else car.speed = Math.min(allowed, car.speed + CAR_ACCELERATION * dt);
  if (car.speed < 0.05 && free == 0) car.speed = 0;
  if (ignoreCars && car.speed > 4) car.waited = 0;
  else if (car.speed < 0.3 && vehicle < person && !queueing) car.waited += dt;
  car.distance += car.speed * dt;
  [car.x, car.y] = pointOnRoute(car.route, car.distance);
}
