/**
 * @file The trains of the Horten line from 29 May 1960.
 *
 * NSB printed the departures from Horten in Gjengangeren on 25 May 1960 (and the same ones on 1 November). No printed
 * table for the other way, and none for Borre, has been found. Four trains in the paper took 13 minutes between Horten
 * and Skoppum, so the other times are estimated from that. Each train goes back with the next one, and that is an
 * estimate too, unless the time is known.
 *
 * In May 1964 most of these trains were buses. That the trains of 1960 are kept is the owner's choice for now: see
 * "For later: the timetable of 1964" in docs/SOURCES.md.
 */

/** Minutes from Horten to Borre and to Skoppum. */
const MINUTES = { borre: 7, skoppum: 13 };

/**
 * Departures from Horten: hour, minute, the days it runs (`a` weekdays, `b` Sundays and holidays, empty for every day),
 * and when the train goes back from Skoppum. The return is marked as known when a paper from 1958 to 1960 tells it.
 */
const FROM_HORTEN = [
  [8, 0, 'a', [8, 30]],
  [9, 40, '', [10, 10]],
  [11, 35, '', [11, 53]],
  [12, 10, '', [12, 40]],
  [13, 5, 'a', [13, 30]],
  [13, 40, 'b', [14, 5, true]],
  [14, 55, '', [15, 25]],
  [16, 0, '', [16, 30]],
  [17, 10, '', [17, 45, true]],
  [18, 42, '', [19, 10]],
  [20, 0, '', [20, 20]],
  [20, 38, '', [21, 0]],
];

/** This train did not stop between Horten and Skoppum (Gjengangeren, 16 February 1960). */
const EXPRESS = [11, 35];

/** Seconds after midnight. */
const clockSeconds = (hour, minute) => (hour * 60 + minute) * 60;

/**
 * All runs: `direction` is 1 towards Horten, `days` as above, `departures` are the times at each stop from Skoppum to
 * Horten in seconds after midnight (null where the train does not stop, and undefined where there is no time), and
 * `known` tells whether the time at Skoppum is from a newspaper.
 */
export const RUNS = FROM_HORTEN.flatMap(([hour, minute, days, [backHour, backMinute, known = false]]) => {
  const out = clockSeconds(hour, minute);
  const back = clockSeconds(backHour, backMinute);
  const { borre, skoppum } = MINUTES;
  const isExpress = hour == EXPRESS[0] && minute == EXPRESS[1];
  // the halts between the stations have no times of their own
  const times = (atSkoppum, atBorre, atHorten, halt) => [atSkoppum, halt, atBorre, halt, halt, atHorten];
  return [
    {
      direction: -1,
      days,
      departures: isExpress
        ? times(out + skoppum * 60, null, out, null)
        : times(out + skoppum * 60, out + borre * 60, out),
      known: hour == 20 && minute == 0,
    },
    {
      direction: 1,
      days,
      departures: times(back, back + (skoppum - borre) * 60, back + skoppum * 60),
      known,
    },
  ];
});

/**
 * The runs of one kind of day.
 *
 * @param {boolean} isSunday - true on Sundays
 */
export function runsOn(isSunday) {
  return RUNS.filter(({ days }) => days != (isSunday ? 'a' : 'b'));
}
