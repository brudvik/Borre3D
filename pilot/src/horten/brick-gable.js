/**
 * @file The brickwork of Storgata 46 (HORTEN-181) towards Storgata: arches with teeth above the windows, a frieze below
 * them, the cornice, the gable in the north with a coping of tin, and the grey plaster on the end of the narrow part by
 * the gate. Drawn after a photo from the 1950s, which shows only the northern end.
 */
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { startHouse } from './drawn-house.js';

/** Number of the house. */
const BRICK_HOUSE = 'HORTEN-181';

/** Bricks that stand out from the wall, lighter than the wall itself. */
const LIGHT_BRICK = paint('#b58a72', { kind: 6 });

/** Tin on the gable. */
const COPING_TIN = paint('#77777a', { metalness: 0.3, roughness: 0.6 });

/** Grey plaster. */
const END_PLASTER = paint('#9a958b', { kind: 5 });

/**
 * An arch of bricks above a window, with teeth below it, and a band down on each side.
 *
 * @param {function(number, number, number, number, number, number, number=): void} put - a box of a width, a height and
 *   a depth, at metres from the left, height of its underside, metres in front of the wall, and turn
 * @param {number} at - middle of the window
 * @param {number} head - height of its top
 * @param {number} long - how far down the bands reach
 */
function layBrickArch(put, at, head, long) {
  const [radius, half] = [1.25, 0.86];
  const centre = head + 0.3 - radius;
  const reach = Math.asin(half / radius);
  const count = 11;
  for (let i = 0; i < count; i++) {
    const turn = ((i + 0.5) / count) * 2 * reach - reach;
    const [x, y] = [at + Math.sin(turn) * radius, centre + Math.cos(turn) * radius];
    put(0.18, 0.13, 0.13, x, y + 0.02, 0.06, turn);
    put(0.075, 0.1, 0.09, x, y - 0.09, 0.045, turn);
  }
  const foot = centre + Math.cos(reach) * radius;
  for (const side of [-1, 1]) {
    put(0.13, foot - head + long, 0.07, at + side * (half - 0.03), head - long, 0.035);
    put(0.2, 0.1, 0.12, at + side * (half + 0.01), foot - 0.05, 0.06);
  }
}

/**
 * A row of teeth between two courses of brick.
 *
 * @param {Function} put - as above
 * @param {number} from - metres from the left
 * @param {number} to - metres from the left
 * @param {number} low - height of the lower course
 * @param {number} high - from the lower course to the upper
 */
function layToothFrieze(put, from, to, low, high) {
  const [long, middle] = [to - from, (from + to) / 2];
  put(long, 0.08, 0.1, middle, low, 0.05);
  put(long, 0.09, 0.15, middle, low + high, 0.075);
  const count = Math.round(long / 0.24);
  for (let i = 0; i < count; i++)
    put(0.11, high - 0.1, 0.09, from + ((i + 0.5) * long) / count, low + 0.1, 0.045);
}

/**
 * Puts bricks on the front towards the street. It is on the side l-1, so the left end is g1.
 *
 * @param {Object} house - from startHouse
 */
const onStreet =
  ({ build, length, halfWidth }) =>
  (wide, high, deep, at, Y, ahead, turn = 0) =>
    build.box(wide, high, deep, LIGHT_BRICK, length / 2 - at, Y, -(halfWidth + ahead), 0, 0, turn);

/**
 * The top of a gable of bricks: a coping along both slopes, and a block at the foot of each and on the ridge.
 *
 * @param {Object} house - from startHouse
 * @param {number} end - 1 for the gable g1, -1 for g-1
 * @param {THREE.Material} brick - the wall
 * @param {THREE.Material} coping - what lies on top of it
 * @param {THREE.Material} [foot] - the blocks
 */
export function copeBrickGable({ build, length, halfWidth, eaves, ridge }, end, brick, coping, foot = brick) {
  const X = end * (length / 2 - 0.06);
  const rise = 0.42;
  const slope = (ridge - eaves) / halfWidth;
  for (const side of [-1, 1]) {
    for (const o of [-0.14, 0.14])
      build.face(
        brick,
        [X + o, eaves - 0.2, side * halfWidth],
        [X + o, eaves + rise, side * halfWidth],
        [X + o, ridge + rise, 0],
        [X + o, ridge - 0.2, 0],
      );
    const long = Math.hypot(halfWidth, ridge - eaves);
    const turn = side * Math.atan2(ridge - eaves, halfWidth);
    const middle = eaves + rise + (slope * halfWidth) / 2;
    build.box(0.42, 0.06, long, coping, X, middle, (side * halfWidth) / 2, turn);
    build.box(0.46, 0.95, 0.6, foot, X, eaves - 0.25, side * (halfWidth - 0.1));
    build.box(0.56, 0.08, 0.72, coping, X, eaves + 0.7, side * (halfWidth - 0.1));
  }
  build.box(0.46, 0.8, 0.62, foot, X, ridge - 0.05, 0);
  build.box(0.56, 0.08, 0.74, coping, X, ridge + 0.75, 0);
}

/** Dresses the house. */
export function dressBrickHouse() {
  if (!isStanding(BRICK_HOUSE)) return;
  const house = startHouse(BRICK_HOUSE);
  const put = onStreet(house);
  for (const at of [1.6, 4.4, 7.2, 10, 12.8, 15.8]) layBrickArch(put, at, 6.5, 1.75);
  layToothFrieze(put, 0, house.length, 3.75, 0.45);
  layToothFrieze(put, 0.5, house.length, 7, 0.36);
  copeBrickGable(house, 1, paint('#8f5f4c', { kind: 6, side: 2 }), COPING_TIN);
  const narrow = startHouse(BRICK_HOUSE, 1);
  const side = onStreet(narrow);
  layBrickArch(side, 1.8, 6.35, 1.75);
  layToothFrieze(side, 0, narrow.length, 3.62, 0.4);
  const { build, length, width, eaves } = narrow;
  build.box(0.06, eaves + 0.25, width + 0.06, END_PLASTER, length / 2 + 0.03, -0.1, 0);
}
