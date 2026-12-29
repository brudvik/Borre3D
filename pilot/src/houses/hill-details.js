/**
 * @file What stood on the open knolls of Åsgårdstrand: masts of steel for the power lines, a white post with a lantern,
 * and bare rock between the bushes.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { linearColour, paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { layStones } from '../outdoors/stones.js';
import { sharedTile } from './house-types.js';

/** Old, painted steel. */
const LATTICE_STEEL = paint('#4b4340');

/** Half the width of a mast at the foot and at the top, in metres. */
const MAST_HALF = [0.55, 0.17];

/** Metres between the braces of a mast. */
const BRACE_STEP = 1.1;

/** The colours of the rock: grey, with some red and lilac. */
const ROCK_COLOURS = ['#5f595c', '#6b6462', '#544f53', '#746c6a'];

/**
 * Raises a mast of steel lattice for a power line: four legs that lean together, with braces between them.
 *
 * @param {number[]} mast - metres east and north, the height and the angle of the arms
 */
export function raiseLatticeMast([x, y, high, angle = 0]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const [foot, top] = MAST_HALF;
  const halfAt = (up) => foot + ((top - foot) * up) / high;
  const lean = Math.atan((foot - top) / high);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const middle = halfAt(high / 2);
      build.box(0.09, high + 0.4, 0.09, LATTICE_STEEL, a * middle, -0.4, b * middle, -b * lean, 0, a * lean);
    }
  for (let up = 0.2, way = 1; up < high - BRACE_STEP; up += BRACE_STEP, way = -way) {
    const half = halfAt(up + BRACE_STEP / 2);
    const [long, turn] = [Math.hypot(half * 2, BRACE_STEP), Math.atan2(BRACE_STEP, half * 2) * way];
    const middle = up + BRACE_STEP / 2 - 0.02;
    for (const s of [-1, 1]) {
      build.box(long, 0.05, 0.03, LATTICE_STEEL, 0, middle, s * half, 0, 0, turn);
      build.box(0.03, 0.05, long, LATTICE_STEEL, s * half, middle, 0, turn, 0, 0);
    }
  }
  for (const down of [0.3, 1.2]) {
    build.box(1.7, 0.1, 0.12, LATTICE_STEEL, 0, high - down, 0);
    for (const out of [-0.75, 0.75]) build.box(0.1, 0.22, 0.1, whitePaint, out, high - down + 0.1, 0);
  }
  obstacles.push([x, y, angle, 0.6, 0.6]);
}

/**
 * Raises a white post with a lantern at the top.
 *
 * @param {number[]} post - metres east and north, and the height
 */
export function raiseLightPost([x, y, high]) {
  const build = createBuilder(x, y, groundHeight(x, y), 0.3, sharedTile(x, y));
  build.add(new THREE.CylinderGeometry(0.09, 0.14, high, 10), whitePaint, 0, high / 2 - 0.2, 0);
  build.box(0.42, 0.5, 0.42, whitePaint, 0, high - 0.25, 0);
  build.add(new THREE.ConeGeometry(0.36, 0.25, 4), whitePaint, 0, high + 0.37, 0, 0, Math.PI / 4);
  obstacles.push([x, y, 0, 0.25, 0.25]);
}

/**
 * Lays bare rock in a slope: long, flat backs that stick up through the grass.
 *
 * @param {number[][]} rocks - metres east and north, length, width, height above the grass and angle of each
 */
export function layBareRock(rocks) {
  const random = createRandom(1905);
  const backs = rocks.map(([x, y, long, wide, high, angle]) => {
    const colour = linearColour(ROCK_COLOURS[Math.floor(random() * ROCK_COLOURS.length)]);
    return [x, y, groundHeight(x, y) - high * 0.2, long, high * 2.4, wide, angle, 0.1, colour];
  });
  layStones(backs, 'boulder');
}
