/**
 * @file The timetable of the ferry in 1960, and where the two ships are at any time of the day.
 *
 * The times are from an advertisement of A/S Alpha in Moss Avis, 19 April 1960, page 6: twelve departures from each
 * side. Two ships can sail them all without ever wanting the same berth. Which ship took which departure is worked
 * out from that. The crossings at night are not from the timetable; without them there would be nothing to see.
 */

/** Seconds in a day. */
const FERRY_DAY = 86400;

/** Seconds from leaving one berth to lying still in the other. */
export const CROSSING_TIME = 1680;

/** Printed departures of each ship, from Horten (0) and from Moss (1), and the extra ones at night. */
const DEPARTURES = [
  {
    printed: [
      ['8.40', '11.00', '13.30', '16.05', '19.15', '21.00'],
      ['6.50', '10.00', '12.20', '14.45', '17.50', '20.05'],
    ],
    night: [
      ['23.40', '2.20', '5.00'],
      ['22.20', '1.00', '3.40'],
    ],
  },
  {
    printed: [
      ['7.15', '9.40', '12.10', '15.05', '18.05', '20.05'],
      ['8.45', '10.45', '13.45', '16.30', '19.15', '21.10'],
    ],
    night: [
      ['22.25', '1.05', '3.45'],
      ['23.45', '2.25', '5.05'],
    ],
  },
];

/**
 * Seconds after midnight.
 *
 * @param {string} text - such as `8.40`
 */
function readClock(text) {
  const [hours, minutes] = text.split('.').map(Number);
  return hours * 3600 + minutes * 60;
}

/** A ship that comes while the other leaves the same berth keeps away until this many seconds after she left. */
const GIVE_WAY = 480;

/** All crossings of each ship through the day: when it leaves (`at`), which side it leaves `from`,
 * whether it `isPrinted`, and how many seconds it `takes`. */
export const CROSSINGS = DEPARTURES.map(({ printed, night }, ship) =>
  [printed, night]
    .flatMap((lists, i) =>
      lists.flatMap((list, from) => list.map((text) => ({ at: readClock(text), from, isPrinted: !i, ship }))),
    )
    .sort((a, b) => a.at - b.at)
    .map((crossing, number) => ({ ...crossing, number })),
);

/**
 * Seconds a crossing takes: longer than usual when the other ship lies in the berth or leaves it just before.
 *
 * @param {Object} crossing - from CROSSINGS
 */
function secondsAtSea({ at, from, ship }) {
  const waits = CROSSINGS[1 - ship]
    .filter((other) => other.from != from)
    .map((other) => secondsUntil(at, other.at) + GIVE_WAY)
    .filter((free) => free > CROSSING_TIME && free < CROSSING_TIME + GIVE_WAY);
  return Math.max(CROSSING_TIME, ...waits);
}

/**
 * Seconds from one time of the day forward to another, less than a day.
 *
 * @param {number} from - seconds after midnight
 * @param {number} to - seconds after midnight
 */
export function secondsUntil(from, to) {
  return (((to - from) % FERRY_DAY) + FERRY_DAY) % FERRY_DAY;
}

for (const crossing of CROSSINGS.flat()) crossing.takes = secondsAtSea(crossing);

/**
 * What a ship is doing.
 *
 * @param {number} ship - 0 or 1
 * @param {number} clock - seconds after midnight
 * @returns {Object} the `last` crossing it started and the `next` one, seconds `since` the last departure and `until`
 *   the next one, seconds a `crossing` takes, whether it `isSailing`, and otherwise the number of the `berth`
 */
export function shipAt(ship, clock) {
  const all = CROSSINGS[ship];
  const last = all.reduce((a, b) => (secondsUntil(b.at, clock) < secondsUntil(a.at, clock) ? b : a));
  const next = all[(last.number + 1) % all.length];
  const since = secondsUntil(last.at, clock);
  const isSailing = since < last.takes;
  return {
    last,
    next,
    since,
    until: secondsUntil(clock, next.at),
    crossing: last.takes,
    isSailing,
    berth: isSailing ? null : 1 - last.from,
  };
}

/**
 * The next departure from a side.
 *
 * @param {number} from - 0 in Horten and 1 in Moss
 * @param {number} clock - seconds after midnight
 * @param {?number} [ship] - only this ship
 */
export function nextDeparture(from, clock, ship = null) {
  return CROSSINGS.flat()
    .filter((crossing) => crossing.from == from && (ship === null || crossing.ship == ship))
    .reduce((a, b) => (secondsUntil(clock, b.at) < secondsUntil(clock, a.at) ? b : a));
}

/**
 * The next arrival at a side.
 *
 * @param {number} side - 0 in Horten and 1 in Moss
 * @param {number} clock - seconds after midnight
 * @returns {{at: number, wait: number}} seconds after midnight, and seconds until then
 */
export function nextArrival(side, clock) {
  const arrivals = CROSSINGS.flat()
    .filter(({ from }) => from != side)
    .map(({ at, takes }) => ({ at: (at + takes) % FERRY_DAY, wait: secondsUntil(clock, at + takes) }));
  return arrivals.reduce((a, b) => (b.wait < a.wait ? b : a));
}

/**
 * Time of the day as it was printed.
 *
 * @param {number} seconds - seconds after midnight
 */
export function clockText(seconds) {
  const minutes = Math.floor((((seconds % FERRY_DAY) + FERRY_DAY) % FERRY_DAY) / 60);
  return `${Math.floor(minutes / 60)}.${String(minutes % 60).padStart(2, '0')}`;
}
