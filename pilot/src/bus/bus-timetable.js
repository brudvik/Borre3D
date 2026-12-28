/**
 * @file When the bus runs, and how it goes from stop to stop.
 *
 * NSB printed the departures from Horten in Gjengangeren on 25 May 1960. No printed time for the way back has been
 * found, and none for Kirkebakken, so those are estimated from the fifteen minutes the bus took to Skoppum.
 */
import { secondsBetween } from '../railway/timetable.js';

/** Minutes from Horten to Kirkebakken, from Horten to Skoppum, and from the departure in Horten to the way back. */
export const BUS_MINUTES = { village: 9, whole: 15, back: 25 };

/** Departures from Horten: hour, minute, and the days (`a` weekdays, empty for every day). */
const BUSES_FROM_HORTEN = [
  [7, 15, ''],
  [8, 45, 'a'],
  [13, 35, 'a'],
  [14, 20, 'a'],
  [19, 55, ''],
  [22, 10, ''],
];

/** The departures with seconds after midnight, from Horten and from Skoppum. */
export const BUS_RUNS = BUSES_FROM_HORTEN.map(([hour, minute, days]) => {
  const horten = (hour * 60 + minute) * 60;
  return { days, horten, skoppum: horten + BUS_MINUTES.back * 60 };
});

/** Seconds at a stop, and at the ends when no printed departure is near. */
const HALT_TIME = { stop: 14, end: 75 };

/** An extra bus must be back in Horten this long before a printed departure, in seconds. */
const ROUND_TIME = 2700;

/** A bus that is this much too late to start does not run, in seconds. */
const LATEST_BUS = 60;

/** A visitor on board does not wait longer than this, in seconds. */
const PASSENGER_WAIT = 40;

/** The door closes this long before the bus leaves, in seconds. */
const DOOR_CLOSES = 3;

/** The day, in seconds. */
const WHOLE_DAY = 86400;

/**
 * Starts with the bus at a stop.
 *
 * @param {boolean[]} ends - for each stop in the round: is it the first or the last one?
 * @param {{now: function(): number, isSunday: function(): boolean, isBoarded: function(): boolean}} plan - the time in
 *   seconds after midnight, the kind of day, and whether the visitor is on board
 * @param {number} [at] - number of the stop
 */
export function createBusTimetable(ends, plan, at = 0) {
  return { ends, plan, at, next: null, stood: 10, timer: HALT_TIME.stop * 2 };
}

/**
 * Is the door open?
 *
 * @param {Object} bus - from createBusTimetable
 */
export function busDoorIsOpen({ next, stood, timer }) {
  return next === null && stood > 0.8 && timer > DOOR_CLOSES;
}

/**
 * Seconds from now until the next printed departure.
 *
 * @param {Object} plan - from createBusTimetable
 * @param {string} from - `horten` or `skoppum`
 */
export function untilDeparture(plan, from) {
  const waits = BUS_RUNS.filter(({ days }) => !days || !plan.isSunday()).map((run) => {
    const wait = secondsBetween(plan.now(), run[from] % WHOLE_DAY);
    return wait < -LATEST_BUS ? wait + WHOLE_DAY : wait;
  });
  return Math.min(...waits);
}

/**
 * How long the bus stands at a stop. Between the printed departures, extra buses keep the line alive.
 *
 * @param {Object} bus - from createBusTimetable
 */
function haltTime({ ends, at, plan }) {
  if (!ends[at]) return HALT_TIME.stop;
  const wait = untilDeparture(plan, at ? 'skoppum' : 'horten');
  // on the way back from an extra bus there is no printed time to wait for
  const isExtra = wait > (at ? BUS_MINUTES.back * 60 : ROUND_TIME);
  return isExtra ? HALT_TIME.end : Math.max(HALT_TIME.end / 2, wait);
}

/**
 * The bus has stopped at the next stop.
 *
 * @param {Object} bus - from createBusTimetable
 */
export function arriveAtStop(bus) {
  Object.assign(bus, { at: bus.next, next: null, stood: 0 });
  bus.timer = haltTime(bus);
}

/**
 * Lets the time pass at a stop.
 *
 * @param {Object} bus - from createBusTimetable
 * @param {number} dt - time step in seconds
 * @returns {boolean} true when the bus leaves now
 */
export function waitAtStop(bus, dt) {
  bus.stood += dt;
  bus.timer -= dt;
  if (bus.timer > PASSENGER_WAIT && bus.plan.isBoarded()) bus.timer = PASSENGER_WAIT;
  if (bus.timer > 0) return false;
  bus.next = (bus.at + 1) % bus.ends.length;
  return true;
}
