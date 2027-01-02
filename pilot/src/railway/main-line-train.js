/**
 * @file The train of the main line: an El 11 with three steel coaches, from Dal past Adal and Skoppum towards Nykirke,
 * or the other way. It comes when the timetable of 1964 says so, and is hidden between its journeys.
 */
import { isNorwegianFriday, isNorwegianSunday, norwegianTime } from '../core/norwegian-time.js';
import { state } from '../core/state.js';
import { HOUSES, movingObstacles } from '../visitor/collision.js';
import { clearTrack } from './clear-track.js';
import { LEVEL_CROSSINGS } from './crossings.js';
import { EL11_HALF } from './el11.js';
import { mainLineRunsOn } from './main-line-departures.js';
import { joinTracks } from './main-line-track.js';
import { buildMainLineVehicles } from './main-line-vehicles.js';
import { createJourney, secondsToPlace, stepJourney } from './through-train.js';
import { secondsBetween } from './timetable.js';
import { buildWheels } from './wheels.js';

/** What others can follow: the journey or null, where the vehicles are, and the whistle signal to give now. */
export const mainLineTrain = { journey: null, places: [], vehicles: [], signal: null };

/**
 * Where the middle of the train stops, metres east and north, and the least time it stands there in seconds. That all
 * trains that stop at Skoppum also stop at Adal and Nykirke, is assumed.
 */
const MAIN_LINE_STOPS = [
  { name: 'Skoppum', at: [-2613.5, 1186], least: 45 },
  { name: 'Adal', at: [-2959.7, -2175.5], least: 25 },
  { name: 'Nykirke', at: [-3917, 5008.6], least: 25 },
];

/** The train comes this long before it leaves Skoppum, and waits no longer than the second number, in seconds. */
const SKOPPUM_WAIT = { planned: 60, longest: 150 };

/** A train that is later than this does not run, in seconds. */
const LATEST_ENTRY = 20;

/** Metres before a level crossing where the whistle sounds. */
const WHISTLE_DISTANCE = 350;

/**
 * An extra train comes for a visitor who stands this near to a station (metres) for so long (seconds), when no other
 * train comes soon, and some time after the last one (seconds).
 */
const WAITING_VISITOR = { near: 260, patience: 20, nothingFor: 420, after: 300 };

/** The moving parts, and the tracks as one line from the south to the north. */
let mainLineParts = null;

/** Seconds the visitor has stood near a station, since the last train left, and until the timetable is read again. */
const waiting = { stood: 0, since: WAITING_VISITOR.after, pause: 0 };

/** The train in the register of houses. */
const mainLineRecord = HOUSES.find((house) => house.name == 'hovedlinjetoget');

/** Called when the train has moved. */
let tellMainLine = () => {};

/**
 * Sets who wants to know that the train has moved.
 *
 * @param {function(Object): void} listener - gets the train from the register
 */
export function onMainLineMoved(listener) {
  tellMainLine = listener;
}

/** The obstacle of a vehicle that is not here. */
const BEYOND_THE_LINE = [1e6, 0, 0];

/**
 * Puts every vehicle where it should be, and hides those that are beyond the ends of the track.
 */
function placeTrain() {
  const { journey } = mainLineTrain;
  const { line, rolled, firstObstacle, turnWheels, lamps } = mainLineParts;
  mainLineTrain.vehicles.forEach(({ group, offset, length, height }, i) => {
    const middle = journey ? journey.front - offset * journey.direction : -99;
    const isHere = middle > 4 && middle < line.length - 4;
    group.visible = isHere;
    const obstacle = movingObstacles[firstObstacle + i];
    if (!isHere) {
      group.position.y = -500;
      group.updateMatrixWorld();
      obstacle.splice(0, 3, ...BEYOND_THE_LINE);
      mainLineRecord.boxes[i] = [...BEYOND_THE_LINE, length, 3.1, 0, height];
      return;
    }
    const [A, B] = [-4, 4].map((metres) => line.at(middle + metres * journey.direction));
    const [x, y, z] = [0, 1, 2].map((k) => (A[k] + B[k]) / 2);
    const angle = Math.atan2(B[1] - A[1], B[0] - A[0]);
    group.position.set(x, z + 0.375, -y);
    group.rotation.set(0, angle, Math.atan2(B[2] - A[2], 8));
    const meets = state.eyeHeight > z + 0.3 && state.eyeHeight - 1.7 < z + height;
    obstacle.splice(0, 3, meets ? x : BEYOND_THE_LINE[0], y, angle);
    mainLineRecord.boxes[i] = [x, y, angle, length, 3.1, z + 0.4, height];
  });
  if (journey) mainLineRecord.title = `Persontog mot ${journey.direction > 0 ? 'Oslo' : 'Larvik'}`;
  turnWheels(rolled);
  for (const e of [-1, 1]) lamps[e].emissiveIntensity = e > 0 ? 1.6 : 0;
}

/**
 * The stops of a journey.
 *
 * @param {number} direction - 1 towards the north
 * @param {boolean} stopsHere - does the train stop?
 * @returns {Object[]} for createJourney
 */
function stopsFor(direction, stopsHere) {
  const { stations, reach } = mainLineParts;
  return stopsHere ? stations.map(({ s, least }) => ({ front: s + reach * direction, least })) : [];
}

/**
 * Lets a train come.
 *
 * @param {number} direction - 1 towards the north
 * @param {boolean} stopsHere - does it stop at the stations?
 * @param {?number} [time] - when it leaves Skoppum, in seconds after midnight
 */
function startJourney(direction, stopsHere, time = null) {
  const journey = createJourney(mainLineParts.line, direction, stopsFor(direction, stopsHere));
  mainLineTrain.journey = Object.assign(journey, { time });
}

/**
 * Seconds until a train of the timetable comes into the model.
 *
 * @param {Object} run - from main-line-departures.js
 */
function secondsToEntry({ direction, time, stopsHere }) {
  const { leads } = mainLineParts;
  const early = stopsHere ? SKOPPUM_WAIT.planned : 0;
  return secondsBetween(norwegianTime(), time - early - leads[`${direction} ${stopsHere}`]);
}

/**
 * Reads the timetable, and looks for a visitor who waits at a station.
 */
function lookForTrain() {
  const day = { isSunday: isNorwegianSunday(), isFriday: isNorwegianFriday() };
  const entries = mainLineRunsOn(day).map((run) => [secondsToEntry(run), run]);
  const due = entries.find(([seconds]) => seconds <= 0 && seconds > -LATEST_ENTRY);
  if (due) {
    startJourney(due[1].direction, due[1].stopsHere, due[1].time);
    return;
  }
  const { near, patience, nothingFor, after } = WAITING_VISITOR;
  const station = mainLineParts.stations.find(
    ({ at }) => Math.hypot(at[0] - state.x, at[1] - state.y) < near,
  );
  waiting.stood = station && !state.photoMode ? waiting.stood + 1 : 0;
  if (waiting.stood < patience || waiting.since < after) return;
  if (entries.some(([seconds]) => seconds > 0 && seconds < nothingFor)) return;
  // from the end that is nearest
  startJourney(station.s > mainLineParts.line.length / 2 ? -1 : 1, true);
}

/**
 * Gives the signals of the whistle: before level crossings, and when the train leaves a station.
 *
 * @param {number} before - where the locomotive was
 * @param {boolean} stood - did the train stand still?
 */
function blowWhistle(before, stood) {
  const { front, direction, standing } = mainLineTrain.journey;
  const isReached = (place) => {
    const mark = place - WHISTLE_DISTANCE * direction;
    return (mark - before) * direction > 0 && (mark - front) * direction <= 0;
  };
  if ((stood && standing <= 0) || mainLineParts.crossings.some(isReached)) mainLineTrain.signal = 'long';
}

/**
 * Moves the train for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateMainLineTrain(dt) {
  const { journey } = mainLineTrain;
  if (!journey) {
    waiting.since += dt;
    waiting.pause -= dt;
    if (waiting.pause > 0) return;
    waiting.pause = 1;
    lookForTrain();
    return;
  }
  const { front, standing } = journey;
  stepJourney(journey, dt);
  const isHere = journey.standing > 0;
  if (
    isHere &&
    standing <= 0 &&
    journey.time !== null &&
    journey.stops[journey.stop].front == skoppumFront()
  ) {
    const wait = secondsBetween(norwegianTime(), journey.time);
    journey.standing = Math.max(journey.standing, Math.min(SKOPPUM_WAIT.longest, wait));
  }
  if (isHere && standing > 0) return;
  blowWhistle(front, standing > 0);
  const moved = Math.abs(journey.front - front);
  mainLineParts.rolled.forEach((_, i, all) => (all[i] += moved));
  if (journey.isOver) {
    mainLineTrain.journey = null;
    Object.assign(waiting, { stood: 0, since: 0 });
  }
  placeTrain();
  if (mainLineTrain.journey) clearTrack(mainLineParts.firstObstacle, mainLineTrain.vehicles.length);
  tellMainLine(mainLineRecord);
}

/** Where the locomotive stops at Skoppum on this journey. */
function skoppumFront() {
  return mainLineParts.stations[0].s + mainLineParts.reach * mainLineTrain.journey.direction;
}

/**
 * Brings the train to Skoppum, for visitors who ask to see it.
 */
export function bringMainLineTrain() {
  startJourney(-1, true);
  const { journey } = mainLineTrain;
  const front = skoppumFront();
  const stop = journey.stops.findIndex((place) => place.front == front);
  Object.assign(journey, { front, stop, speed: 0, standing: 60 });
  placeTrain();
}

/**
 * Builds the train, and hides it until it is due.
 *
 * @param {THREE.Material} insulatorMat - material of the insulators
 */
export function buildMainLineTrain(insulatorMat) {
  const { vehicles, axles, lamps } = buildMainLineVehicles(insulatorMat);
  mainLineTrain.vehicles = vehicles;
  mainLineTrain.places = vehicles.map(({ group }) => group.position);
  const { offset, length } = vehicles.at(-1);
  const tail = offset + length / 2;
  const line = { ...joinTracks(), tail };
  const stations = MAIN_LINE_STOPS.map((stop) => ({ ...stop, s: line.distanceAt(...stop.at)[0] }));
  const crossings = LEVEL_CROSSINGS.map(({ at }) => line.distanceAt(...at))
    .filter(([, away]) => away < 1.5)
    .map(([s]) => s);
  const firstObstacle = movingObstacles.length;
  for (const vehicle of vehicles) movingObstacles.push([...BEYOND_THE_LINE, vehicle.length / 2 + 0.4, 1.75]);
  const rolled = vehicles.map(() => 0);
  const reach = (tail - EL11_HALF) / 2;
  mainLineParts = {
    line,
    lamps,
    stations,
    crossings,
    firstObstacle,
    rolled,
    reach,
    turnWheels: buildWheels(axles),
  };
  // how long a train needs from the edge of the model to Skoppum
  mainLineParts.leads = Object.fromEntries(
    [1, -1].flatMap((direction) =>
      [true, false].map((stopsHere) => {
        const place = stations[0].s + reach * direction;
        return [
          `${direction} ${stopsHere}`,
          secondsToPlace(line, direction, stopsFor(direction, stopsHere), place),
        ];
      }),
    ),
  );
  placeTrain();
}
