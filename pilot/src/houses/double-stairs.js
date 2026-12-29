/**
 * @file Stairs in front of a terrace that go down to both sides along the house.
 */
import { paint } from '../core/materials.js';

/** Height and depth of a step in metres. */
const RISER = 0.17,
  TREAD = 0.29;

/** Width of the stairs. */
const STAIR_WIDTH = 1.2;

/**
 * Adds a landing in the middle, a flight to each side, and a railing in front with a boarded piece in the middle.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {function(number, number, number, number, number, number, number): void} box - width along the wall, height,
 *   depth, material, metres along the wall, height of the underside, and metres out from the wall
 * @param {{middle: number, out: number, high: number, landing: number}} stairs - the middle, how far out the terrace
 *   reaches, its height, and half the length of the landing
 */
export function addDoubleStairs({ trim, stoneMat }, box, { middle, out, high, landing }) {
  const steps = Math.max(1, Math.round((high + 0.35) / RISER)),
    front = out + STAIR_WIDTH - 0.03,
    white = paint('#f0eee5', { kind: 2 });
  box(2 * landing, 0.12, STAIR_WIDTH, stoneMat, middle, high - 0.12, out + STAIR_WIDTH / 2);
  box(2 * landing, high + 1.3, 0.07, white, middle, -0.4, front);
  box(2 * landing + 0.1, 0.06, 0.13, trim, middle, high + 0.9, front);
  for (const side of [-1, 1]) {
    for (let i = 0; i < steps; i++)
      box(
        TREAD + 0.03,
        0.4,
        STAIR_WIDTH,
        stoneMat,
        middle + side * (landing + (i + 0.5) * TREAD),
        high - (i + 1) * RISER - 0.4,
        out + STAIR_WIDTH / 2,
      );
    const run = steps * TREAD;
    // pickets, and the rail in short pieces that follow the steps
    const pickets = Math.round(run / 0.13);
    for (let i = 0; i < pickets; i++) {
      const along = ((i + 0.5) * run) / pickets,
        foot = high - (along / TREAD) * RISER;
      box(0.05, 0.86, 0.035, trim, middle + side * (landing + along), foot - 0.06, front);
      for (const rail of [0.02, 0.78])
        box(run / pickets + 0.02, 0.09, 0.05, trim, middle + side * (landing + along), foot + rail, front);
    }
    box(0.12, 1.15, 0.12, trim, middle + side * (landing + run), high - steps * RISER - 0.2, front);
  }
}
