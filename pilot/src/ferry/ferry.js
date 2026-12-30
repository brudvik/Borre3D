/**
 * @file Moves the ferries between Horten and Moss, and the cars and lorries that drive on board and on land.
 *
 * Everything follows from one clock. It shows the real time in Norway, unless the visitor has asked for a ferry or has
 * hurried over the fjord. It waits while the visitor stands in the way of a car.
 */
import { switchLamps } from '../core/indoor-light.js';
import { norwegianTime } from '../core/norwegian-time.js';
import { reducedMotion } from '../core/stage.js';
import { state } from '../core/state.js';
import { movingObstacles } from '../visitor/collision.js';
import { BERTHS, SEA_LEVEL, besideBerth } from './berths.js';
import { beforeDeparture, metresDriven, sinceUnloading, vehiclesOn } from './cargo.js';
import { recordFerry } from './ferry-record.js';
import { sailingPlace } from './ferry-route.js';
import { nextDeparture, shipAt } from './ferry-timetable.js';
import { VEHICLE_SIZE } from './lorry-model.js';
import { PARKED_IN_MOSS } from './moss-quay.js';
import { deckPlace, poseOnWay, vehicleWay } from './quay-traffic.js';
import { GANGWAY } from './ramp.js';
import { buildShip } from './ship-model.js';
import { DECKS, HULL_HALF, SHIPS } from './ship-plan.js';
import { SHIP_LAMPS } from './ship-paint.js';
import { buildVehiclePool, clearVehicles, flushVehicles, showVehicle } from './vehicle-pool.js';

/**
 * What others can follow: the ships from buildShip, what each of them does (from shipAt), seconds after midnight on
 * the clock of the ferry, how fast it goes, and the sound to make now.
 */
export const ferry = { ships: [], status: [], clock: 0, rate: 1, signal: null, bring: bringFerry };

/** Seconds before the departure when a visitor who asks for the ferry comes to the quay. */
const BEFORE_DEPARTURE = 170;

/** A visitor on board does not wait longer than this before the cars drive on board, in seconds. */
const BOARDED_WAIT = 142;

/** Vehicles are drawn when they are nearer than this, in metres. */
const IN_SIGHT = { cars: 700, ship: 9000, inside: 220 };

/** When nobody is nearer to a ferry or a quay than this, the clock goes back to the real time, in metres. */
const NOBODY_NEAR = 2600;

/** The longest time a car waits for the visitor, in seconds. */
const DRIVER_PATIENCE = 25;

/** How many vehicles can stand in the way of the visitor. */
const NEAREST_VEHICLES = 40;

/** Height above the wheels where one passes over a vehicle, on the stairs beside the ferry, in metres. */
const VEHICLE_ROOM = 2.4;

/** Room for the vehicles among the obstacles that move. */
const vehicleObstacles = Array.from({ length: NEAREST_VEHICLES }, () => [1e7, 1e7, 0, 1, 1]);

/** The vehicles that are drawn in this frame: pose, size, and whether they drive. */
let shown = [];

/** Seconds a car has waited for the visitor. */
let waitedForVisitor = 0;

/**
 * Builds the ships and the vehicles, and starts the clock.
 */
export function startFerry() {
  ferry.ships = SHIPS.map(buildShip);
  buildVehiclePool();
  movingObstacles.push(...vehicleObstacles);
  ferry.clock = norwegianTime();
  updateFerry(0);
}

/**
 * Brings Bastø I to Horten, shortly before she leaves, for visitors who ask to see her.
 */
export function bringFerry() {
  ferry.clock = nextDeparture(0, ferry.clock, 0).at - BEFORE_DEPARTURE;
  ferry.rate = 1;
  if (!ferry.ships.length) return;
  // the visitor is about to be placed beside her, so she must be there already
  placeShip(ferry.ships[0], shipAt(0, ferry.clock));
  recordFerry(ferry.ships[0].group);
}

/**
 * The number of the ship that the visitor is on, or -1.
 */
export function shipOfVisitor() {
  return ferry.ships.indexOf(state.passenger?.vehicle);
}

/**
 * Moves a ship to where it is at this time.
 *
 * @param {Object} ship - from buildShip
 * @param {Object} status - from shipAt
 */
function placeShip(ship, status) {
  const reach = HULL_HALF.length * ship.scale[0];
  let place;
  if (status.isSailing) place = sailingPlace(status.last.from, status.since, reach, status.crossing);
  else {
    const berth = BERTHS[status.berth];
    const [x, y] = besideBerth(berth, reach, 0);
    place = { x, y, angle: status.berth ? berth.out : berth.out + Math.PI, pace: 0 };
  }
  const { x, y, angle, pace } = place;
  const swell = reducedMotion ? 0 : Math.sin(ferry.clock * 0.7) * 0.02 * (1 + pace);
  ship.group.position.set(x, SEA_LEVEL + swell, -y);
  ship.group.rotation.set(0, angle, 0);
  Object.assign(ship, { pace, course: status.last.from ? angle : angle + Math.PI });
  const away = Math.hypot(x - state.x, y - state.y);
  ship.group.visible = away < IN_SIGHT.ship && !state.photoMode;
  ship.inside.visible = away < IN_SIGHT.inside;
  ship.plank.visible = !status.isSailing && ship.scale[0] < 1;
  const stairs = (reach - GANGWAY.out) * (status.berth ? -1 : 1);
  ship.plank.position.x = stairs / ship.scale[0];
  ship.gates.forEach((gate, i) => (gate.visible = status.isSailing || i != (stairs > 0 ? 1 : 0)));
  const { mesh, strength } = ship.wake;
  mesh.visible = ship.group.visible && pace > 0.02;
  strength.value = Math.min(1, pace * 1.3);
  mesh.position.set(x, mesh.position.y, -y);
  mesh.rotation.y = ship.course;
  return away;
}

/**
 * Shows a vehicle that stands on the car deck.
 *
 * @param {Object} vehicle - from vehiclesOn
 * @param {number} from - the side it came on board
 * @param {Object} ship - from buildShip
 */
function showOnDeck(vehicle, from, { group, scale }) {
  const [along, across] = deckPlace(vehicle, from, scale);
  const { position, rotation } = group;
  const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
  addShown(vehicle, {
    x: position.x + cos * along + sin * across,
    y: -position.z + sin * along - cos * across,
    z: position.y + DECKS.car,
    angle: rotation.y + (from ? 0 : Math.PI),
    tilt: 0,
  });
}

/**
 * Draws a vehicle, and remembers where it is.
 *
 * @param {Object} vehicle - from vehiclesOn
 * @param {Object} pose - where it is
 * @param {boolean} [drives] - whether it moves
 */
function addShown(vehicle, pose, drives = false) {
  showVehicle(vehicle, pose);
  shown.push({ ...pose, ...VEHICLE_SIZE[vehicle.type], drives });
}

/**
 * Shows a vehicle on its way on a quay.
 *
 * @param {number} berth - 0 in Horten and 1 in Moss
 * @param {string} kind - `queueing`, `loading` or `unloading`
 * @param {Object} vehicle - from vehiclesOn
 * @param {number} time - seconds since it started
 * @param {number} ship - number of the ship
 */
function showOnQuay(berth, kind, vehicle, time, ship) {
  const way = vehicleWay(berth, kind, vehicle, ship, SHIPS[ship].scale);
  const distance = metresDriven(way.length, time);
  const isThere = distance >= way.length - 0.01;
  if (isThere && kind == 'unloading') return;
  addShown(vehicle, poseOnWay(berth, way, distance, VEHICLE_SIZE[vehicle.type].axles), time > 0 && !isThere);
}

/**
 * Shows the vehicles of a ship: on her deck, and on the quays.
 *
 * @param {number} number - number of the ship
 * @param {number} away - metres from the visitor to the ship
 */
function showCargo(number, away) {
  const [ship, status] = [ferry.ships[number], ferry.status[number]];
  const { last, next, since, until, isSailing, berth } = status;
  const isNear = (at) => Math.hypot(BERTHS[at].tip[0] - state.x, BERTHS[at].tip[1] - state.y) < IN_SIGHT.cars;
  const onDeck = away < IN_SIGHT.inside * 2;
  if (isSailing) {
    if (onDeck) for (const vehicle of vehiclesOn(last)) showOnDeck(vehicle, last.from, ship);
  } else if (isNear(berth)) {
    const landed = since - status.crossing;
    for (const vehicle of vehiclesOn(last)) {
      const time = sinceUnloading(vehicle, landed);
      if (time < 0) showOnDeck(vehicle, last.from, ship);
      else showOnQuay(berth, 'unloading', vehicle, time, number);
    }
  }
  if (!isNear(next.from)) return;
  for (const vehicle of vehiclesOn(next)) {
    const now = beforeDeparture(vehicle, until);
    if (now) showOnQuay(next.from, now.phase, vehicle, now.time, number);
  }
}

/**
 * Is there a vehicle at this point?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function hitsVehicle(x, y) {
  return shown.some((vehicle) => {
    const [dx, dy] = [x - vehicle.x, y - vehicle.y];
    const [cos, sin] = [Math.cos(vehicle.angle), Math.sin(vehicle.angle)];
    return (
      Math.abs(dx * cos + dy * sin) < vehicle.half + 0.2 && Math.abs(dx * sin - dy * cos) < vehicle.side + 0.2
    );
  });
}

/**
 * Does the visitor stand in front of a car that drives?
 */
function visitorIsInTheWay() {
  if (state.flying || state.orbiting) return false;
  return shown.some(({ x, y, z, angle, half, side, drives }) => {
    if (!drives || Math.abs(state.eyeHeight - 1.7 - z) > 2) return false;
    const [dx, dy] = [state.x - x, state.y - y];
    const ahead = dx * Math.cos(angle) + dy * Math.sin(angle);
    return (
      ahead > 0 && ahead < half + 4 && Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle)) < side + 0.6
    );
  });
}

/**
 * Moves the clock of the ferry.
 *
 * @param {number} dt - time step in seconds
 */
function advanceClock(dt) {
  const aboard = shipOfVisitor();
  const places = [
    ...BERTHS.map(({ tip }) => tip),
    ...ferry.ships.map(({ group: { position: p } }) => [p.x, -p.z]),
  ];
  const isNear = places.some(([x, y]) => Math.hypot(x - state.x, y - state.y) < NOBODY_NEAR);
  if (!isNear && aboard < 0) {
    ferry.clock = norwegianTime();
    ferry.rate = 1;
    return;
  }
  waitedForVisitor = visitorIsInTheWay() ? waitedForVisitor + dt : 0;
  if (waitedForVisitor > 0 && waitedForVisitor < DRIVER_PATIENCE) return;
  ferry.clock = (ferry.clock + dt * ferry.rate) % 86400;
  if (aboard < 0) return;
  const { isSailing, until, since, crossing } = shipAt(aboard, ferry.clock);
  // those who come on board early do not have to wait for the timetable, but the cars are let on land first
  if (!isSailing && until > BOARDED_WAIT + 20 && since > crossing + 120) ferry.clock += until - BOARDED_WAIT;
}

/**
 * Moves the ferries for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateFerry(dt) {
  advanceClock(dt);
  clearVehicles();
  shown = [];
  ferry.ships.forEach((ship, number) => {
    const before = ferry.status[number];
    const status = (ferry.status[number] = shipAt(number, ferry.clock));
    if (before && status.isSailing != before.isSailing) ferry.signal = { ship: number, kind: 'horn' };
    const away = placeShip(ship, status);
    if (!state.photoMode) showCargo(number, away);
  });
  const [x, y] = BERTHS[1].tip;
  if (Math.hypot(x - state.x, y - state.y) < IN_SIGHT.cars && !state.photoMode)
    for (const { pose, ...vehicle } of PARKED_IN_MOSS) showVehicle(vehicle, pose);
  switchLamps(SHIP_LAMPS, true);
  flushVehicles();
  vehicleObstacles.forEach((obstacle, i) => {
    const vehicle = shown[i];
    if (!vehicle) obstacle[0] = 1e7;
    else {
      const { x, y, z, angle, half, side } = vehicle;
      obstacle.splice(0, 7, x, y, angle, half + 0.1, side + 0.1, z - 1.2, z + VEHICLE_ROOM);
    }
  });
  recordFerry(ferry.ships[0].group);
}
