/**
 * @file Drives the bus from stop to stop, in the same traffic as the cars.
 */
import { roadHeight } from '../core/bridges.js';
import { isNorwegianSunday, norwegianTime } from '../core/norwegian-time.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { train } from '../railway/moving-train.js';
import { drive } from '../traffic/driver.js';
import { pointOnRoute } from '../traffic/routes.js';
import { cars, longVehicles } from '../traffic/traffic.js';
import { HOUSES, movingObstacles } from '../visitor/collision.js';
import { BUS_STOPS, VILLAGE_STOP, createBusLine } from './bus-line.js';
import { buildBus } from './bus-model.js';
import { BUS } from './bus-shapes.js';
import { buildBusStops } from './bus-stops.js';
import { arriveAtStop, createBusTimetable, waitAtStop } from './bus-timetable.js';

/**
 * What others can follow: the parts from buildBus, the line, the timetable, how fast it drives in metres per second,
 * and the sound to make now (`start`, `door` or `horn`). The tests use `jumpTo` to skip a part of the way.
 */
export const bus = { model: null, line: null, timetable: null, speed: 0, signal: null, jumpTo };

/** The bus in the traffic, as the drivers see it. */
const vehicle = { number: 0, nose: 2.9, braking: 1.3, speed: 0, waited: 0, distance: 0, rolled: 0 };

/** The space it takes up for those on foot. */
const busObstacle = [0, 0, 0, BUS.half + 0.1, BUS.side + 0.08];

/** The bus in the register of houses. */
const busRecord = HOUSES.find((house) => house.name == 'bussen');

/** Called when the bus has moved. */
let tellBusMoved = () => {};

/**
 * Sets who wants to know that the bus has moved.
 *
 * @param {function(Object): void} listener - gets the bus from the register
 */
export function onBusMoved(listener) {
  tellBusMoved = listener;
}

/**
 * Puts the bus on the road, with its wheels on the ground.
 */
function placeBus() {
  const { front, back } = BUS.axles;
  const [A, B] = [front, back].map((ahead) => pointOnRoute(vehicle.route, vehicle.distance + ahead));
  const [za, zb] = [roadHeight(...A), roadHeight(...B)];
  const angle = Math.atan2(A[1] - B[1], A[0] - B[0]);
  const share = -back / (front - back);
  const between = (from, to) => from + (to - from) * share;
  const [x, y, z] = [between(B[0], A[0]), between(B[1], A[1]), between(zb, za)];
  const { group } = bus.model;
  group.position.set(x, z, -y);
  group.rotation.set(0, angle, Math.atan2(za - zb, front - back));
  busObstacle.splice(0, 3, x, y, angle);
  longVehicles.splice(0, 3);
  for (const along of [-3.6, 0, 3.6])
    longVehicles.push({
      x: x + Math.cos(angle) * along,
      y: y + Math.sin(angle) * along,
      heading: angle,
      number: -1,
    });
  if (!busRecord) return;
  busRecord.boxes[0] = [x, y, angle, 2 * BUS.half, 2 * BUS.side, z + 0.3, BUS.roof - 0.3];
  tellBusMoved(busRecord);
}

/**
 * Puts the bus at a stop with its door open.
 *
 * @param {number} at - number of the stop
 */
function standAtStop(at) {
  const plan = {
    now: norwegianTime,
    isSunday: isNorwegianSunday,
    isBoarded: () => state.passenger?.vehicle == bus.model,
  };
  bus.timetable = createBusTimetable(
    BUS_STOPS.map(({ isEnd }) => !!isEnd),
    plan,
    at,
  );
  Object.assign(vehicle, { distance: bus.line.stops[at], speed: 0, waited: 0 });
  [vehicle.x, vehicle.y] = pointOnRoute(vehicle.route, vehicle.distance);
  bus.speed = 0;
  bus.model.showDestination(!BUS_STOPS[at].toSkoppum);
  placeBus();
}

/**
 * Builds the bus and its stops, and starts at Kirkebakken.
 */
export function startBus() {
  bus.line = createBusLine(DATA.roads, DATA.scene);
  bus.model = buildBus();
  vehicle.route = bus.line.route;
  scene.add(bus.model.group);
  movingObstacles.push(busObstacle);
  buildBusStops(bus.line);
  standAtStop(VILLAGE_STOP);
}

/**
 * Brings the bus to Kirkebakken, for visitors who ask to see it.
 */
export function bringBus() {
  standAtStop(VILLAGE_STOP);
}

/**
 * Moves the bus to another place on the round, with those who are on board.
 *
 * @param {number} distance - metres from the start of the round
 * @param {number} next - number of the stop ahead
 */
function jumpTo(distance, next) {
  Object.assign(vehicle, { distance, speed: 5, waited: 0 });
  [vehicle.x, vehicle.y] = pointOnRoute(vehicle.route, distance);
  bus.timetable.next = next;
  placeBus();
}

/**
 * Metres along the round from the bus to a place ahead.
 *
 * @param {number} distance - metres from the start of the round
 */
function metresAhead(distance) {
  const length = vehicle.route.points.length - 1;
  return (((distance - vehicle.distance) % length) + length) % length;
}

/**
 * Moves the bus for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateBus(dt) {
  const { timetable, line, model } = bus;
  model.group.visible = !state.photoMode;
  if (timetable.next === null) {
    const { timer } = timetable;
    if (waitAtStop(timetable, dt)) bus.signal = 'start';
    else if (timer > 3 && timetable.timer <= 3) bus.signal = 'door';
    return;
  }
  const { length } = vehicle.route.points;
  if (vehicle.distance > length - 12) vehicle.distance -= length - 1;
  const stop = vehicle.distance + metresAhead(line.stops[timetable.next]);
  const barrier = line.barriers.find((place) => place > vehicle.distance - 0.5) ?? Infinity;
  const onFoot = !state.orbiting && !state.photoMode && !state.passenger && state.hover < 2.5;
  const people = onFoot ? [{ x: state.x, y: state.y }] : [];
  const others = cars.filter(({ active }) => active);
  const before = vehicle.distance;
  drive(
    vehicle,
    people,
    others,
    dt,
    Math.min(stop, train.red > 0 || train.barrier > 0.02 ? barrier : Infinity),
  );
  if (line.horns.some((place) => before < place && vehicle.distance >= place)) bus.signal = 'horn';
  bus.speed = vehicle.speed;
  vehicle.rolled += vehicle.distance - before;
  model.turnWheels(vehicle.rolled);
  if (vehicle.distance > stop - 0.25) {
    Object.assign(vehicle, { speed: 0, waited: 0 });
    bus.speed = 0;
    arriveAtStop(timetable);
    bus.signal = 'door';
    model.showDestination(!BUS_STOPS[timetable.at].toSkoppum);
  }
  if (vehicle.distance != before) placeBus();
}
