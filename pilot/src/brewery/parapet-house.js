/**
 * @file Brick houses whose gables go up above the roof as fire walls, with covers on top and a cap at the ridge.
 */
import { brickWall } from '../karljohansvern/brick-walls.js';

/** How far a gable goes above the roof, in metres. */
const ABOVE_ROOF = 0.3;

/** How thick a gable is, in metres. */
const GABLE_THICK = 0.36;

/** How far the walls go below the ground floor, in metres. */
export const BELOW_FLOOR = -2.4;

/**
 * A wall along the house.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the wall where Z is positive, and -1 for the other
 * @param {{from: number, to: number, at: number, low: number, high: number}} wall - its ends along X, its place along
 *   Z, and its heights
 * @param {Object[]} openings - as in brickWall, with `at` along X
 * @param {Object} looks - materials `brick`, `edge`, `frame` and `sill`
 */
export function sideWall(build, side, { from, to, at, low = BELOW_FLOOR, high }, openings, looks) {
  const ends = side > 0 ? [from, to] : [to, from];
  brickWall(
    build,
    ends.map((X) => [X, at]),
    { low, high },
    openings.map((opening) => ({ ...opening, at: side * (opening.at - ends[0]) })),
    looks,
  );
}

/**
 * A gable with its outline, seen from outside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the gable that faces along X, and -1 for the other
 * @param {{X: number, half: number, eaves: number[], ridge: number, low: number}} gable - its place, half its width,
 *   the height of the wall where Z is negative and where it is positive, its top, and its lower edge
 * @param {Object[]} openings - as in brickWall, with `at` along Z
 * @param {Object} looks - materials
 */
export function fireGable(build, side, { X, half, eaves, ridge, low = BELOW_FLOOR }, openings, looks) {
  const [first, last] = side > 0 ? [eaves[1], eaves[0]] : eaves;
  const outline = [
    [0, low],
    [2 * half, low],
    [2 * half, last + ABOVE_ROOF],
    [half, ridge + ABOVE_ROOF],
    [0, first + ABOVE_ROOF],
  ];
  brickWall(
    build,
    [
      [X, side * half],
      [X, -side * half],
    ],
    { outline },
    openings.map((opening) => ({ ...opening, at: half - side * opening.at })),
    looks,
  );
}

/**
 * What shows of a gable above the roof: its back, its covers and the blocks at its feet.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} gable - as in fireGable, with `inward`: 1 or -1, the way from the gable to the house
 * @param {Object} looks - materials
 */
export function copeGable(build, { X, half, eaves, ridge, inward }, looks) {
  const middle = X + (inward * GABLE_THICK) / 2;
  for (const [i, side] of [-1, 1].entries()) {
    const slope = (ridge - eaves[i]) / half;
    const tilt = side * Math.atan(slope);
    const long = Math.hypot(half, ridge - eaves[i]);
    const between = (ridge + eaves[i]) / 2 + ABOVE_ROOF;
    build.box(GABLE_THICK, 0.5, long, looks.brick, middle, between - 0.5, (side * half) / 2, tilt);
    build.box(GABLE_THICK + 0.14, 0.09, long + 0.1, looks.coping, middle, between, (side * half) / 2, tilt);
    build.box(GABLE_THICK + 0.16, 0.5, 0.62, looks.brick, middle, eaves[i] - 0.3, side * (half - 0.12));
    build.box(GABLE_THICK + 0.24, 0.12, 0.76, looks.cap, middle, eaves[i] + 0.34, side * (half - 0.12));
  }
}

/**
 * The cap on top of a gable. On the store it is a cross of three blocks, and on the brewhouse a short post.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - place of the gable, in the middle of its thickness
 * @param {number} ridge - height of the roof
 * @param {boolean} isCross - which of them
 * @param {Object} looks - materials
 */
export function capGable(build, X, ridge, isCross, looks) {
  if (!isCross) {
    build.box(0.5, 1, 0.55, looks.brick, X, ridge - 0.1, 0);
    build.box(0.66, 0.16, 0.72, looks.cap, X, ridge + 0.9, 0);
    return;
  }
  build.box(0.52, 0.55, 1.7, looks.brick, X, ridge - 0.1, 0);
  for (const Z of [-0.62, 0.62]) build.box(0.62, 0.4, 0.58, looks.cap, X, ridge + 0.45, Z);
  build.box(0.56, 0.5, 0.6, looks.brick, X, ridge + 0.4, 0);
  build.box(0.72, 0.46, 0.76, looks.cap, X, ridge + 0.85, 0);
}

/**
 * One slope of a roof between two gables, with its gutter and the row of bricks that stands out under it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 where Z is positive, and -1 on the other side
 * @param {{from: number, to: number, half: number, eaves: number, ridge: number, middle: number}} roof - its ends,
 *   its half width, and its heights
 * @param {THREE.Material} tiles - what it is covered with
 * @param {Object} looks - materials
 */
export function roofSlope(build, side, { from, to, half, eaves, ridge }, tiles, looks) {
  const [edge, slope] = [half + 0.28, (ridge - eaves) / half];
  const corners = [
    [from, eaves - 0.28 * slope + 0.05, side * edge],
    [to, eaves - 0.28 * slope + 0.05, side * edge],
    [to, ridge + 0.05, 0],
    [from, ridge + 0.05, 0],
  ];
  build.face(tiles, ...(side > 0 ? corners : corners.reverse()));
  const [long, middle] = [to - from, (from + to) / 2];
  build.box(long, 0.34, 0.12, looks.brick, middle, eaves - 0.5, side * (half + 0.05));
  build.box(long, 0.12, 0.14, looks.gutter, middle, eaves - 0.28 * slope - 0.1, side * (edge + 0.04));
}
