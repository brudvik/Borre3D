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

/** Is it Sunday in Norway? */
let isSundayNow = false;

/**
 * Is it Sunday in Norway now?
 */
export function isNorwegianSunday() {
  norwegianTime();
  return isSundayNow;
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
    isSundayNow = weekday == 'Sun';
    lastMinute = { start: hours * 3600 + minutes * 60, number };
  }
  return lastMinute.start + (now % 60);
}
