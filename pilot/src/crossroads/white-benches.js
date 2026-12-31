/**
 * @file The white benches by the memorial park and the crossroads near the church: painted slats on wooden sides, with
 * a back that leans and rests for the arms. Where they stand is seen in the aerial photo of 18 May 1964. No photo shows
 * them close enough to tell how they were made, so the shape is assumed, after benches that were usual at the time.
 */
import { createBuilder } from '../core/builder.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** Where the benches stand: metres east and north, and the direction along the seat in radians. */
const WHITE_BENCHES = [
  [12.7, -39.9, 0.8],
  [15.9, -37.6, 0.35],
  [10.6, -15.4, 0.35],
];

/** Length of a bench, and how far from its middle the two sides stand, in metres. */
const [BENCH_LONG, BENCH_SIDE] = [1.75, 0.72];

/** The slats of the seat: distance forward and height of the middle. They are lower towards the back. */
const SEAT_SLATS = [0.22, 0.13, 0.04, -0.05, -0.14].map((v) => [v, 0.44 + v * 0.1]);

/** The slats of the back, from the bottom: distance forward and height of the lower edge. */
const BACK_SLATS = [0.54, 0.66, 0.78].map((y) => [-0.2 - (y - 0.45) * 0.26, y]);

/** How far the back leans, in radians. */
const LEAN = 0.254;

/**
 * Builds one bench of this kind.
 *
 * @param {number[]} place - metres east and north, and the direction along the seat in radians
 * @param {THREE.Material} white - paint
 */
export function buildWhiteBench([x, y, angle], white) {
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  for (const [v, h] of SEAT_SLATS) build.box(BENCH_LONG, 0.028, 0.075, white, 0, h, -v, 0.1);
  for (const [v, h] of BACK_SLATS) build.box(BENCH_LONG, 0.095, 0.024, white, 0, h, -v, LEAN);
  for (const side of [-1, 1]) {
    const X = side * BENCH_SIDE;
    // front leg up to the arm, back leg that goes on as the post of the back, and what ties them together
    build.box(0.055, 0.68, 0.06, white, X, -0.05, -0.23);
    build.box(0.055, 0.48, 0.065, white, X, -0.05, 0.22, -0.16);
    build.box(0.055, 0.52, 0.05, white, X, 0.4, 0.295, LEAN);
    build.box(0.05, 0.07, 0.42, white, X, 0.35, -0.02, 0.1);
    build.box(0.045, 0.05, 0.4, white, X, 0.14, 0);
    build.box(0.08, 0.03, 0.52, white, X, 0.63, -0.02);
    build.box(0.045, 0.045, 0.3, white, X, 0.24, 0.02, 0.6);
  }
  build.box(2 * BENCH_SIDE, 0.05, 0.03, white, 0, 0.14, 0);
  build.finish();
  obstacles.push([x, y, angle, BENCH_LONG / 2 + 0.05, 0.35]);
}

/**
 * Builds the white benches.
 *
 * @param {THREE.Material} white - paint
 */
export function buildWhiteBenches(white) {
  for (const place of WHITE_BENCHES) buildWhiteBench(place, white);
}
