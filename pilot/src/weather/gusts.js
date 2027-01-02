/**
 * @file The wind near the ground: gusts that cross the land one after the other, and lulls between them.
 *
 * The gusts are a pattern that drifts with the wind, so a flag upwind gets each of them before its neighbour does.
 */

/** The way the wind blows, in radians from the east: from the west-northwest. */
export const WIND_HEADING = -0.45;

/** How fast the gusts cross the land, in metres per second. */
const DRIFT = 7;

/** The gusts: metres along and across the wind, how much they count, and a number that tells them apart. */
const GUSTS = [
  { along: 260, across: 400, share: 0.85, seed: 3 },
  { along: 62, across: 90, share: 0.95, seed: 17 },
  { along: 17, across: 24, share: 0.3, seed: 29 },
];

/**
 * A number between 0 and 1 for a corner in the pattern, which looks random.
 *
 * @param {number} column - of the corner
 * @param {number} row - of the corner
 * @param {number} seed - which pattern
 */
function cornerValue(column, row, seed) {
  const value = Math.sin(column * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * A pattern of soft hills and hollows, from -1 to 1.
 *
 * @param {number} u - the place along the wind, where one is the size of a hill
 * @param {number} v - the place across it
 * @param {number} seed - which pattern
 */
function softPattern(u, v, seed) {
  const [column, row] = [Math.floor(u), Math.floor(v)];
  const [a, b] = [u - column, v - row].map((part) => part * part * (3 - 2 * part));
  const mix = (from, to, share) => from + (to - from) * share;
  const line = (r) => mix(cornerValue(column, r, seed), cornerValue(column + 1, r, seed), a);
  return mix(line(row), line(row + 1), b) * 2 - 1;
}

/**
 * The wind at a place right now.
 *
 * @param {number} wind - the mean wind in metres per second
 * @param {number} time - seconds
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {{speed: number, heading: number}} metres per second, and the way it blows in radians from the east
 */
export function windAt(wind, time, x, y) {
  const [cos, sin] = [Math.cos(WIND_HEADING), Math.sin(WIND_HEADING)];
  const [along, across] = [x * cos + y * sin - DRIFT * time, y * cos - x * sin];
  let [gust, turn] = [0, 0];
  for (const { along: long, across: wide, share, seed } of GUSTS) {
    gust += share * softPattern(along / long, across / wide, seed);
    turn += share * softPattern(along / long, across / wide, seed + 50);
  }
  // a strong wind is steadier than a weak one
  const uneven = Math.max(0.35, 1 - wind * 0.035);
  return {
    speed: wind * Math.max(0.05, 1 + gust * uneven),
    heading: WIND_HEADING + turn * 0.55 * uneven,
  };
}
