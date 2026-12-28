/**
 * @file Floors and stairs inside houses, and platforms by the railway. At one point there may be the ground and several
 * floors.
 */

/** The highest step up that one can take, in metres. */
const HIGHEST_STEP = 0.75;

/** All floors, by squares of 32 metres. */
const floorSquares = new Map();

/** The square that a point lies in. */
const squareOf = (x, y) => `${Math.floor(x / 32)},${Math.floor(y / 32)}`;

/**
 * Adds a floor, or a stair that rises evenly.
 *
 * @param {Object} floor - the middle `at`, `angle`, `half` length and width, `heights` at both ends above the sea, and
 *   whether it rises `along` its length (x) or its width (z)
 */
export function addFloor(floor) {
  const reach = Math.hypot(...floor.half);
  const squares = new Set();
  for (let x = floor.at[0] - reach; ; x = Math.min(x + 16, floor.at[0] + reach)) {
    for (let y = floor.at[1] - reach; ; y = Math.min(y + 16, floor.at[1] + reach)) {
      squares.add(squareOf(x, y));
      if (y >= floor.at[1] + reach) break;
    }
    if (x >= floor.at[0] + reach) break;
  }
  for (const square of squares) {
    if (!floorSquares.has(square)) floorSquares.set(square, []);
    floorSquares.get(square).push(floor);
  }
}

/**
 * The highest floor that the visitor can stand on at a point, or null when there is none.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} from - height of the feet before the step
 */
export function floorAt(x, y, from) {
  let best = null;
  for (const { at, angle, half, heights, along } of floorSquares.get(squareOf(x, y)) ?? []) {
    const [dx, dy] = [x - at[0], y - at[1]];
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const [X, Z] = [dx * cos + dy * sin, dx * sin - dy * cos];
    if (Math.abs(X) > half[0] || Math.abs(Z) > half[1]) continue;
    const u = along == 'x' ? (X / half[0] + 1) / 2 : (Z / half[1] + 1) / 2;
    const height = heights[0] + (heights[1] - heights[0]) * u;
    if (height <= from + HIGHEST_STEP && (best === null || height > best)) best = height;
  }
  return best;
}
