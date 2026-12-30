/**
 * @file The line that the park at Semb is laid out along: from the front door through the house, down the stairs, over
 * the sunken court and along the avenue to the lake.
 */
import { createBuilder } from '../core/builder.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';

/** The middle of the sunken court on its eastern side, and the direction of north across the line. */
const PARK_AXIS = { at: [-540.6, 1898], angle: 1.4402 };

/**
 * A builder with X to the north, and Z to the east along the line. Heights are above the sea.
 *
 * @returns {Object} `build`, `toWorld`, `floor` for something to walk on, and `wall`
 */
export function alongParkAxis() {
  const { at, angle } = PARK_AXIS;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const build = createBuilder(...at, 0, angle);
  const toWorld = (X, Z) => [at[0] + cos * X + sin * Z, at[1] + sin * X - cos * Z];
  return {
    build,
    toWorld,
    /** Something to walk on, from X0 to X1 and Z0 to Z1, with the heights at both ends along `along`. */
    floor(X0, X1, Z0, Z1, heights, along = 'z') {
      const half = [(X1 - X0) / 2, (Z1 - Z0) / 2];
      addFloor({ at: toWorld((X0 + X1) / 2, (Z0 + Z1) / 2), angle, half, heights, along });
    },
    /** A straight wall from one X and Z to another, and what stops the visitor there. */
    wall(from, to, bottom, top, thick, stone, blocks = true) {
      const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
      const [X, Z, long] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, Math.hypot(dx, dz)];
      build.box(long, top - bottom, thick, stone, X, bottom, Z, 0, -Math.atan2(dz, dx));
      if (!blocks) return;
      const [x, y] = toWorld(X, Z);
      obstacles.push([x, y, angle - Math.atan2(dz, dx), long / 2, thick / 2, bottom, top + 0.7]);
    },
  };
}

/**
 * Steps that go down along the line, or across it.
 *
 * @param {Object} axis - from alongParkAxis
 * @param {THREE.Material} stone - of the steps
 * @param {number[]} middle - the X or Z in the middle of their width, and half the width
 * @param {number[]} run - where the top and the foot are, on the other axis
 * @param {number[]} heights - at the top and at the foot
 * @param {boolean} [isAcross] - do they go down along X?
 */
export function layParkSteps(
  { build, floor },
  stone,
  [middle, half],
  [top, foot],
  [high, low],
  isAcross = false,
) {
  const count = Math.round((high - low) / 0.16);
  const [rise, tread] = [(high - low) / count, (foot - top) / count];
  for (let i = 0; i < count; i++) {
    const [at, level] = [top + tread * (i + 0.5), high - rise * i];
    const size = [half * 2, 0.55, Math.abs(tread) + 0.04];
    // a slab with a nose lies on each step
    for (const [thick, wide, deep] of [
      [0.5, 0, 0],
      [0.05, 0.02, 0.06],
    ]) {
      const [w, d] = [size[0] + wide, size[2] + deep];
      if (isAcross) build.box(d, thick, w, stone, at, level - thick, middle);
      else build.box(w, thick, d, stone, middle, level - thick, at);
    }
  }
  const [from, to] = [Math.min(top, foot), Math.max(top, foot)];
  const ends = top < foot ? [high, low] : [low, high];
  if (isAcross) floor(from, to, middle - half, middle + half, ends, 'x');
  else floor(middle - half, middle + half, from, to, ends);
}
