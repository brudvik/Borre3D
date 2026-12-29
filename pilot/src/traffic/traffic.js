/**
 * @file The few cars that drive through the village.
 */
import { SCENE } from '../core/helpers.js';
import { isMobile, scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { roadHeight } from '../core/bridges.js';
import { groundHeight } from '../core/terrain.js';
import { train } from '../railway/moving-train.js';
import { sharedUniforms } from '../shading/uniforms.js';
import { movingObstacles } from '../visitor/collision.js';
import { buildCar, headlights } from '../outdoors/car-model.js';
import { drive } from './driver.js';
import { barrierStop, createRoutes, pointOnRoute } from './routes.js';

/** Kinds and colours of the cars. They are assumed. */
const FLEET = [
  ['van', '#5f98ac'],
  ['car', '#2f3d38'],
  ['car', '#8c2f2a'],
  ['car', '#cfc7ae'],
  ['car', '#54707f'],
  ['car', '#4d5a3c'],
  ['van', '#8a7a5c'],
  ['car', '#22252b'],
];

/** The cars that drive. */
export const cars = [];

/** Points along long vehicles that others drive: x, y, `heading` and `number`. The cars never pass through them. */
export const longVehicles = [];

/** The van that was on Sandeveien when the aerial photo was taken. It is only shown with the photo. */
let photographedVan = null;

/** The routes, made when the traffic starts. */
let routes = null;

/** Random whole number below a limit. */
const pick = (limit) => Math.floor(Math.random() * limit);

/**
 * Puts a car at the start of a random route, unless somebody is there.
 *
 * @param {Object} car - the car
 */
function sendCar(car) {
  const route = routes[pick(routes.length)];
  const [x, y] = pointOnRoute(route, 3);
  const others = [...cars.filter((other) => other.active), ...longVehicles];
  const taken = others.some((other) => Math.hypot(other.x - x, other.y - y) < 25);
  if (taken || Math.hypot(state.x - x, state.y - y) < 60) {
    car.pause = 3;
    return;
  }
  Object.assign(car, { route, distance: 3, speed: 8, waited: 0, active: true, x, y, leader: null });
}

/**
 * Places the car on the road, tilted like the ground.
 *
 * @param {Object} car - the car
 */
function placeCar(car) {
  const front = pointOnRoute(car.route, car.distance + 1.3);
  const back = pointOnRoute(car.route, car.distance - 1.25);
  const [zf, zb] = [roadHeight(...front), roadHeight(...back)];
  const angle = Math.atan2(front[1] - back[1], front[0] - back[0]);
  car.group.position.set((front[0] + back[0]) / 2, (zf + zb) / 2, -(front[1] + back[1]) / 2);
  car.group.rotation.set(0, angle, Math.atan2(zf - zb, 2.55));
  car.obstacle.splice(0, 3, car.x, car.y, angle);
}

/**
 * Builds the cars, and spreads them along the roads.
 */
export function startTraffic() {
  routes = createRoutes(DATA.roads, DATA.scene.northRoad);
  for (const route of routes) route.barrierStop = barrierStop(route);
  const add = (type, colour) => {
    const group = new THREE.Group();
    buildCar(type, colour, group);
    scene.add(group);
    return group;
  };
  FLEET.slice(0, isMobile ? 4 : 8).forEach(([type, colour], number) => {
    const obstacle = [0, 0, 0, 2.35, 1.05];
    movingObstacles.push(obstacle);
    const route = routes[number % routes.length];
    const distance = route.points.length * (0.08 + 0.11 * number);
    const [x, y] = pointOnRoute(route, distance);
    const car = { number, group: add(type, colour), obstacle, route, distance, x, y };
    cars.push(Object.assign(car, { speed: 6, waited: 0, pause: 0, active: true }));
    placeCar(car);
  });
  const [x, y, type, colour, degrees] = SCENE.cars[0];
  photographedVan = add(type, colour);
  photographedVan.position.set(x, groundHeight(x, y), -y);
  photographedVan.rotation.y = (degrees * Math.PI) / 180;
}

/**
 * Drives all cars for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateTraffic(dt) {
  photographedVan.visible = state.photoMode;
  headlights.emissiveIntensity = 1.6 * (1 - sharedUniforms.daylight.value);
  const onFoot = !state.orbiting && !state.photoMode && state.hover < 2.5;
  const people = onFoot ? [{ x: state.x, y: state.y }] : [];
  for (const car of cars) {
    if (!car.active) {
      car.pause -= dt;
      if (car.pause <= 0) sendCar(car);
      // out of the way for people, too
      if (!car.active) car.obstacle.splice(0, 2, 1e6, 1e6);
    }
    car.group.visible = car.active && !state.photoMode;
    if (!car.active) continue;
    const others = cars.filter((other) => other != car && other.active);
    drive(
      car,
      [...people, ...longVehicles],
      others,
      dt,
      train.red > 0 || train.barrier > 0.02 ? car.route.barrierStop : Infinity,
    );
    placeCar(car);
    // a car at the end of the road stays there while somebody is looking
    const seen = Math.hypot(state.x - car.x, state.y - car.y) < 70;
    if (car.distance > car.route.points.length - 4 && !seen)
      Object.assign(car, { active: false, pause: 10 + pick(30) });
  }
}
