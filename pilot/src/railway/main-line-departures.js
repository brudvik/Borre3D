/**
 * @file The passenger trains of the main line in the spring of 1964.
 *
 * NSB printed the departures from Tønsberg in Tønsbergs Blad and those from Holmestrand in Jarlsberg, both on 2 May
 * 1964, and they were in force until 31 May. Skoppum lies halfway between the two towns (85, 99.5 and about 114
 * kilometres from Oslo), so the time there is estimated as the middle of the two. A train that took longer than
 * forty minutes between the towns stood and waited somewhere, and is taken to have done that farther on.
 */

/** Longest time a train rolls between the two towns, in minutes. */
const LONGEST_JOURNEY = 40;

/**
 * The train of 17.12 met the southbound one of 17.14, probably at Skoppum. Only one train is drawn, so the
 * northbound one comes after the other has gone: hour and minute at Skoppum.
 */
const MEETING = [17, 48];

/**
 * Northbound trains: from Tønsberg, from Holmestrand, the days they run, and whether they stop at Skoppum. The days
 * are `a` for weekdays, `b` for Sundays and holidays, `c` for Fridays, and empty for every day. A train stops at
 * Skoppum when one of the papers gives it as a connection to or from Horten.
 */
const NORTHBOUND = [
  [[6, 47], [7, 24], 'a', false],
  [[7, 43], [8, 18], 'b', true],
  [[8, 2], [8, 30], 'a', true],
  [[9, 45], [10, 19], '', true],
  [[12, 11], [12, 58], '', true],
  [[13, 45], [14, 18], '', true],
  [[16, 5], [16, 34], '', true],
  [[17, 12], [18, 3], 'a', true, MEETING],
  [[17, 17], [18, 3], 'b', true, MEETING],
  [[18, 45], [19, 18], '', true],
  [[20, 0], [20, 30], 'b', true],
  [[20, 36], [21, 11], '', true],
];

/** Southbound trains: from Holmestrand, to Tønsberg, and the same as above. */
const SOUTHBOUND = [
  [[10, 1], [10, 40], '', true],
  [[11, 35], [12, 7], '', true],
  [[13, 0], [14, 10], '', true],
  [[15, 3], [15, 40], '', true],
  [[17, 14], [17, 57], '', true],
  [[17, 41], [18, 18], 'c', false],
  [[18, 4], [19, 0], '', false],
  [[20, 3], [20, 40], '', true],
  [[22, 1], [22, 28], '', false],
  [[23, 10], [0, 5], '', true],
];

/** Seconds in a day. */
const DAY_SECONDS = 86400;

/**
 * All trains: `direction` is 1 towards the north, `time` is when the train leaves Skoppum or passes it, in seconds
 * after midnight, `days` as above, and `stopsHere` is true for those that stop at Skoppum.
 */
export const MAIN_LINE_RUNS = [
  ...NORTHBOUND.map((run) => [1, ...run]),
  ...SOUTHBOUND.map((run) => [-1, ...run]),
].map(([direction, from, to, days, stopsHere, known]) => {
  const seconds = ([hour, minute]) => (hour * 60 + minute) * 60;
  const [start, end] = [seconds(from), seconds(to)];
  const journey = Math.min((end - start + DAY_SECONDS) % DAY_SECONDS, LONGEST_JOURNEY * 60);
  return { direction, time: known ? seconds(known) : Math.round(start + journey / 2), days, stopsHere };
});

/**
 * The trains of one day.
 *
 * @param {{isSunday: boolean, isFriday: boolean}} day - what day it is
 */
export function mainLineRunsOn({ isSunday, isFriday }) {
  return MAIN_LINE_RUNS.filter(({ days }) =>
    days == 'c' ? isFriday : !days || days == (isSunday ? 'b' : 'a'),
  );
}
