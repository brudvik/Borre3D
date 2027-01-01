/**
 * @file Houses with a ground floor of masonry and boards above: the lower part of the walls has a colour of
 * its own.
 */
import { paint } from '../core/materials.js';

/** How far the lower part of a wall stands out from the upper, in metres. The windows lie outside both. */
const COVER_OUT = 0.03;

/**
 * Covers the lower part of the walls of a house, its wings included.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {{to: number, colour: string, kind: number, ends?: number[]}} lower - how high it reaches above the ground
 *   floor, its colour, and the kind of surface, as in `photo-surface.js`. With `ends` it covers only a part of the
 *   house: from and to in metres from the middle, where the end `g1` is positive
 * @param {Object[]} wings - from house-parts.json
 */
export function addLowerWalls(house, { to, colour, kind = 5, ends }, wings) {
  const { build, length, width, halfWidth, plinth, photoSide } = house;
  const mat = paint(colour, { kind });
  const cover = (l, w, X, Z) =>
    build.box(l + 2 * COVER_OUT, to - plinth, w + 2 * COVER_OUT, mat, X, plinth, Z);
  if (ends) return cover(ends[1] - ends[0], width, (ends[0] + ends[1]) / 2, 0);
  cover(length, width, 0, 0);
  for (const { from, to: end, out = 0, back } of wings) {
    if (out <= 0.1) continue;
    const side = back ? -photoSide : photoSide;
    cover(end - from, out, (side * (from + end)) / 2, side * (halfWidth + out / 2));
  }
}
