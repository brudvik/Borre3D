/**
 * @file Where the visitor can walk, stand and fly.
 */
import { obstacles } from '../core/meshes.js';
import { groundHeight, insideNear, insidePark } from '../core/terrain.js';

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
      h.name != 'steinbrygga' &&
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
  return (
    (insideNear(east, north, 6) || insidePark(east, north, 6)) &&
    groundHeight(east, north) > 0.42 &&
    isFree(east, north)
  );
}

/** The obstacles are kept in an 8 m grid, so only the nearest ones are tested. */
let obstacleCells = null;

/** Number of obstacles in the grid. The grid is rebuilt when this is out of date. */
let indexedCount = -1;

/**
 * Is the point clear of all obstacles?
 *
 * @param {number} east - metres east of the origin
 * @param {number} north - metres north of the origin
 */
export function isFree(east, north) {
  if (indexedCount != obstacles.length) {
    obstacleCells = new Map();
    indexedCount = obstacles.length;
    for (const h of obstacles) {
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
  const l = obstacleCells.get(Math.floor(east / 8) * 8192 + Math.floor(north / 8));
  return (
    !l ||
    !l.some(([hx, wallTop, t, l, w]) => {
      const dx = east - hx,
        dy = north - wallTop,
        cos = Math.cos(t),
        sin = Math.sin(t);
      return Math.abs(dx * cos + dy * sin) < l && Math.abs(-dx * sin + dy * cos) < w;
    })
  );
}

/** The register of houses. Their numbers are permanent. */
export const HOUSES = DATA.register;
