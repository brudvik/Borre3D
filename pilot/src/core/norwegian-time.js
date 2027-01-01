/**
 * @file The real time in Norway, for the station clocks and the trains. The light follows a clock of its own.
 */

/** Reads the time in Norway, wherever the visitor is. */
const NORWEGIAN_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Oslo',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  weekday: 'short',
});

/** Seconds after midnight at the start of the minute that was read last, and that minute. */
let lastMinute = { start: 0, number: null };

/** The day of the week in Norway, in three letters. */
let weekdayNow = '';

/**
 * Is it Sunday in Norway now?
 */
export function isNorwegianSunday() {
  norwegianTime();
  return weekdayNow == 'Sun';
}

/**
 * Is it Friday in Norway now?
 */
export function isNorwegianFriday() {
  norwegianTime();
  return weekdayNow == 'Fri';
}

/**
 * Seconds after midnight in Norway now.
 */
export function norwegianTime() {
  const now = Date.now() / 1000;
  const number = Math.floor(now / 60);
  if (number != lastMinute.number) {
    const [weekday, clock] = NORWEGIAN_CLOCK.format(now * 1000).split(/,? /);
    const [hours, minutes] = clock.split(':').map(Number);
    weekdayNow = weekday;
    lastMinute = { start: hours * 3600 + minutes * 60, number };
  }
  return lastMinute.start + (now % 60);
}
