/**
 * @file Runs the train by the timetable, and keeps the barriers, the obstacles and the register up to date.
 */
import { isNorwegianSunday, norwegianTime } from '../core/norwegian-time.js';
import { state } from '../core/state.js';
import { HOUSES, movingObstacles } from '../visitor/collision.js';
import { RAILWAY } from './alignment.js';
import { runsOn } from './departures.js';
import { whistleSignal } from './whistle-signals.js';
import { pointOfMove, planRounds } from './run-round.js';
import { OPEN_CROSSINGS } from './crossings.js';
import { STATIONS, stationDistances } from './stations.js';
import { createTimetable, crossingIsClosed, middleOfCoaches, stepTrain } from './timetable.js';

/**
 * What others can follow: the timetable, or null before the train is built, how far the barriers are down, the seconds
 * since the road signals turned red (0 when the road is clear), where the vehicles are, the whistle signal to give now,
 * and the last one that was given. The locomotive is the first vehicle.
 */
export const train = {
  timetable: null,
  barrier: 0,
  red: 0,
  places: [],
  vehicles: [],
  signal: null,
  lastSignal: null,
};

/** The barriers start to come down this long after the signals turn red, in seconds. */
const BARRIER_DELAY = 4;

/** Seconds since the model started, for the flashing signals. */
let clock = 0;

/** The parts that move. */
let parts = null;

/** Metres rolled towards Horten by each vehicle, for the wheels. */
let rolled = [];

/** The moves when the locomotive runs around its train, at Skoppum and in Horten. */
let rounds = null;

/** The train in the register of houses. */
const record = HOUSES.find((house) => house.name == 'toget');

/** Called when the train has moved. */
let tellMoved = () => {};

/**
 * Sets who wants to know that the train has moved.
 *
 * @param {function(Object): void} listener - gets the train from the register
 */
export function onTrainMoved(listener) {
  tellMoved = listener;
}

/**
 * Two points under a vehicle, four metres before and behind its middle: east, north and height.
 *
 * @param {Object} vehicle - from buildTrain
 * @param {number} number - 0 for the locomotive
 */
function pointsUnder({ offset }, number) {
  const { timetable } = train;
  const { front, phase, turn, at } = timetable;
  if (number) {
    const middle = middleOfCoaches(timetable) + offset;
    return [RAILWAY.at(middle - 4), RAILWAY.at(middle + 4)];
  }
  if (phase != 'turning') return [RAILWAY.at(front - 4), RAILWAY.at(front + 4)];
  const moves = rounds[at ? 1 : 0];
  const isOver = turn.move == moves.length;
  const move = moves[isOver ? turn.move - 1 : turn.move];
  const along = isOver ? move.length : turn.along;
  return [-4, 4].map((metres) => pointOfMove(move, along + metres * move.way));
}

/**
 * Puts every vehicle where it should be on the track.
 */
function placeVehicles() {
  const { direction, phase, turn, at } = train.timetable;
  parts.vehicles.forEach((vehicle, i) => {
    const { group, length, height } = vehicle;
    const [A, B] = pointsUnder(vehicle, i);
    const x = (A[0] + B[0]) / 2;
    const y = (A[1] + B[1]) / 2;
    const angle = Math.atan2(B[1] - A[1], B[0] - A[0]);
    const z = (A[2] + B[2]) / 2;
    const step = (x - group.position.x) * Math.cos(angle) + (-group.position.z - y) * -Math.sin(angle);
    if (Math.abs(step) < 5) rolled[i] += step;
    group.position.set(x, z + 0.375, -y);
    group.rotation.set(0, angle, Math.atan2(B[2] - A[2], 8));
    // the train is not in the way for those who are under or over it, at the bridges
    const meets = state.eyeHeight > z + 0.3 && state.eyeHeight - 1.7 < z + height;
    movingObstacles[parts.firstObstacle + i].splice(0, 3, meets ? x : 1e6, y, angle);
    record.boxes[i] = [x, y, angle, length, 3.1, z + 0.4, height];
  });
  record.title = direction > 0 ? 'Persontog mot Horten' : 'Persontog mot Skoppum';
  const move = phase == 'turning' ? rounds[at ? 1 : 0][turn.move] : null;
  parts.setHeadlights(move ? move.way : direction);
  parts.turnWheels(rolled);
}

/**
 * Moves a visitor who stands on the track out of the way.
 */
function clearTrack() {
  if (state.flying || state.orbiting || state.photoMode || state.passenger) return;
  for (const [x, y, angle, length, width] of movingObstacles.slice(
    parts.firstObstacle,
    parts.firstObstacle + 4,
  )) {
    const along = (state.x - x) * Math.cos(angle) + (state.y - y) * Math.sin(angle);
    const beside = -(state.x - x) * Math.sin(angle) + (state.y - y) * Math.cos(angle);
    if (Math.abs(along) > length + 2 || Math.abs(beside) > width) continue;
    const step = Math.sign(beside || 1) * (width + 0.15) - beside;
    state.x -= Math.sin(angle) * step;
    state.y += Math.cos(angle) * step;
  }
}

/**
 * Starts the timetable with the train at the platform.
 *
 * @param {Object} built - from buildTrain
 * @param {number} crossingX - east position of the level crossing
 * @param {Object} levelCrossing - from buildLevelCrossing
 */
export function runTrain(built, crossingX, levelCrossing) {
  train.vehicles = built.vehicles;
  train.places = built.vehicles.map(({ group }) => group.position);
  rolled = built.vehicles.map(() => 0);
  parts = { ...built, ...levelCrossing, firstObstacle: movingObstacles.length };
  for (const vehicle of built.vehicles) movingObstacles.push([0, 0, 0, vehicle.length / 2 + 0.4, 1.75]);
  const { half, reach } = built;
  const stops = stationDistances();
  const crossing = RAILWAY.distanceAtX(crossingX);
  rounds = planRounds(stops, reach);
  const line = {
    stops,
    isStaffed: STATIONS.map(({ isStaffed }) => isStaffed),
    half,
    reach,
    crossing,
    crossings: [crossing, ...OPEN_CROSSINGS.map((place) => RAILWAY.distanceAt(...place))],
    rounds: rounds.map((moves) => moves.map(({ length }) => length)),
  };
  train.timetable = createTimetable(line, {
    runs: () => runsOn(isNorwegianSunday()),
    now: norwegianTime,
    isBoarded: () => built.vehicles.includes(state.passenger?.vehicle),
  });
  placeVehicles();
  levelCrossing.moveBarriers(0);
}

/**
 * Brings the train to the platform, for visitors who ask to see it.
 */
export function bringTrain() {
  const { stops, isStaffed, half, reach, crossing, crossings, rounds: moves, plan } = train.timetable;
  const line = { stops, isStaffed, half, reach, crossing, crossings, rounds: moves };
  Object.assign(train.timetable, createTimetable(line, plan));
  placeVehicles();
}

/**
 * Moves the train and the barriers for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateTrain(dt) {
  const { front, phase, turn } = train.timetable;
  const along = turn?.along;
  stepTrain(train.timetable, dt);
  const signal = whistleSignal({ front, phase }, train.timetable);
  if (signal) train.signal = train.lastSignal = signal;
  if (train.timetable.front != front || turn?.along !== along || train.timetable.phase != phase) {
    placeVehicles();
    clearTrack();
    tellMoved(record);
  }
  clock += dt;
  train.red = crossingIsClosed(train.timetable) ? train.red + dt : 0;
  parts.lightSignals(train.red > 0, clock);
  const wanted = train.red > BARRIER_DELAY ? 1 : 0;
  if (train.barrier == wanted) return;
  train.barrier = Math.max(0, Math.min(1, train.barrier + Math.sign(wanted - train.barrier) * dt * 0.22));
  if (Math.abs(train.barrier - wanted) < 0.001) train.barrier = wanted;
  parts.moveBarriers(train.barrier);
}
