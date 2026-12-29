/**
 * @file When the lamps of the road signals at the level crossing are lit.
 */

/** Flashes in a minute: slow and white when the road is clear, fast and red when it is closed. */
const FLASHES = { white: 45, red: 90 };

/** The part of the time that a lamp is lit. */
const LIT_PART = 0.5;

/**
 * Is the lamp lit at this moment?
 *
 * @param {'white'|'red'} colour - which lamp
 * @param {boolean} isClosed - is the road closed?
 * @param {number} time - seconds
 */
export function lampIsLit(colour, isClosed, time) {
  if ((colour == 'red') != isClosed) return false;
  return ((time * FLASHES[colour]) / 60) % 1 < LIT_PART;
}
