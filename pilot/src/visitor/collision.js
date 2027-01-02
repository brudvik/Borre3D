/**
 * @file Where the visitor can walk, stand and fly.
 */
import { obstacles } from '../core/meshes.js';
import { groundHeight, insideDetailed } from '../core/terrain.js';

/** In the register, but open below or between the parts, so that the visitor can fly there. */
const OPEN_BELOW = [
  ...['steinbrygga', 'steinbrygga_gamle', 'undergangen', 'plankebrua', 'lindenbrua'],
  ...['HORTEN-013', 'MOSS-005'], // the ramps of the ferry
];

/**
 * Is a point in the air inside a house?
 *
 * @param {number} east - metres east of the origin
 * @param {number} north - metres north of the origin
 * @param {number} z - height above sea level in metres
 */
export function insideHouse(east, north, z) {
  return HOUSES.some(
    (h) =>
      h.basis != 'lidar' &&
      !OPEN_BELOW.includes(h.name) &&
      h.boxes.some(([a, b, angle, length, width, base, height]) => {
        if (z > base + height + 0.6) return false;
        const cos = Math.cos(angle),
          sin = Math.sin(angle),
          u = east - a,
          v = north - b;
        return (
          Math.abs(u * cos + v * sin) < length / 2 + 0.6 && Math.abs(-u * sin + v * cos) < width / 2 + 0.6
        );
      }),
  );
}

/**
 * Can the visitor stand at this point?
 *
 * @param {number} east - metres east of the origin
 * @param {number} north - metres north of the origin
 */
export function canStand(east, north) {
  return insideDetailed(east, north, 6) && groundHeight(east, north) > 0.42 && isFree(east, north);
}

/**
 * Obstacles that move: x, y, angle, half length, half width, and maybe a range of heights. The
 * owner changes the numbers in place.
 */
export const movingObstacles = [];

/** The obstacles are kept in an 8 m grid, so only the nearest ones are tested. */
let obstacleCells = new Map();

/** Number of obstacles in the grid. New ones are added when this is out of date. */
let indexedCount = 0;

/**
 * Is the point clear of all obstacles?
 *
 * @param {number} east - metres east of the origin
 * @param {number} north - metres north of the origin
 * @param {?number} [feet] - height of the feet, when only one storey of a house counts
 */
export function isFree(east, north, feet = null) {
  if (indexedCount != obstacles.length) {
    // while the world is built, obstacles are only added, and then the new ones are enough
    if (indexedCount > obstacles.length) [obstacleCells, indexedCount] = [new Map(), 0];
    for (; indexedCount < obstacles.length; indexedCount++) {
      const h = obstacles[indexedCount];
      const [x, y, t, l, w] = h,
        c = Math.abs(Math.cos(t)),
        s = Math.abs(Math.sin(t)),
        u = l * c + w * s,
        v = l * s + w * c;
      for (let i = Math.floor((x - u) / 8); i <= Math.floor((x + u) / 8); i++)
        for (let j = Math.floor((y - v) / 8); j <= Math.floor((y + v) / 8); j++) {
          const k = i * 8192 + j;
          obstacleCells.has(k) ? obstacleCells.get(k).push(h) : obstacleCells.set(k, [h]);
        }
    }
  }
  const nearest = obstacleCells.get(Math.floor(east / 8) * 8192 + Math.floor(north / 8)) ?? [];
  const covers = ([x, y, angle, length, width, low, high]) => {
    if (feet !== null && low !== undefined && (feet < low || feet > high)) return false;
    const [dx, dy] = [east - x, north - y];
    // most of them are too far away, whatever way they turn
    if (Math.abs(dx) + Math.abs(dy) > 1.5 * (length + width)) return false;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return Math.abs(dx * cos + dy * sin) < length && Math.abs(-dx * sin + dy * cos) < width;
  };
  return !nearest.some(covers) && !movingObstacles.some(covers);
}

/** The register of houses. Their numbers are permanent. */
export const HOUSES = DATA.register;
