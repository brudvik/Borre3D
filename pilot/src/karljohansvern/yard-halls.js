/**
 * @file What the workshops at Karljohansvern have on their roofs: the strip of glass along a ridge and a round chimney
 * of brick. Also the open shelter by the car park. The houses are in `data/karljohansvern/013.json` and `014.json`.
 * Seen in Widerøe 176046 of June 1967.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { sharedTile } from '../houses/house-types.js';

/** Round chimneys: metres east and north, the height, and the radius at the foot and at the top. */
const ROUND_CHIMNEYS = [[2049.3, 4699.4, 17, 0.95, 0.68]];

/** Strips of glass: both ends of the ridge, its height above the sea, half the width, and how steep the roof is. */
const RIDGE_LIGHTS = [
  {
    ends: [
      [2033.7, 4699],
      [2034.9, 4734],
    ],
    top: 13.62,
    half: 3.1,
    fall: 3 / 13,
  },
];

/** The open shelter along the north side of the car park: both ends of its middle line, and half its width. */
const LONG_SHELTER = { from: [2009.5, 4670.9], to: [2068, 4668.9], half: 1.55 };

/** Yellowed wired glass, its bars, brick and soot. */
const HALL_LOOKS = {
  glass: paint('#b5ab7c', { roughness: 0.35 }),
  bars: paint('#8f9391', { metalness: 0.3, roughness: 0.6 }),
  brick: paint('#94604c', { kind: 6 }),
  soot: paint('#3b3430'),
  sheets: paint('#a9a79c', { kind: 1 }),
  posts: paint('#6b6257', { kind: 1 }),
};

/**
 * Raises a round chimney with an iron band and a thicker top.
 *
 * @param {number[]} chimney - from ROUND_CHIMNEYS
 */
function raiseRoundChimney([x, y, high, foot, top]) {
  const build = createBuilder(x, y, groundHeight(x, y), 0, sharedTile(x, y));
  const { brick, bars, soot } = HALL_LOOKS;
  build.add(new THREE.CylinderGeometry(top, foot, high + 0.5, 28, 1, true), brick, 0, high / 2 - 0.25, 0);
  build.add(new THREE.CylinderGeometry(top + 0.14, top + 0.04, 0.6, 28), brick, 0, high, 0);
  build.add(new THREE.CylinderGeometry(top - 0.18, top - 0.18, 0.04, 24), soot, 0, high + 0.31, 0);
  for (let level = 3; level < high - 1; level += 3.2) {
    const wide = foot + ((top - foot) * level) / high + 0.03;
    build.add(new THREE.CylinderGeometry(wide, wide, 0.09, 28, 1, true), bars, 0, level, 0);
  }
  build.obstruct(0, 0, foot, foot);
}

/**
 * Lays glass with bars on both sides of a ridge.
 *
 * @param {Object} light - from RIDGE_LIGHTS
 */
function layRidgeLight({ ends: [from, to], top, half, fall }) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const build = createBuilder(x, y, top, Math.atan2(to[1] - from[1], to[0] - from[0]), sharedTile(x, y));
  const slope = Math.atan(fall);
  for (const side of [-1, 1]) {
    const [Z, Y] = [(side * half) / 2, (-half / 2) * fall];
    build.box(long, 0.1, half, HALL_LOOKS.glass, 0, Y + 0.06, Z, side * slope);
    for (let X = -long / 2; X <= long / 2 + 0.01; X += long / 28)
      build.box(0.05, 0.05, half, HALL_LOOKS.bars, X, Y + 0.16, Z, side * slope);
    build.box(long, 0.12, 0.1, HALL_LOOKS.bars, 0, -half * fall + 0.06, side * half);
  }
  build.box(long, 0.08, 0.35, HALL_LOOKS.bars, 0, 0.14, 0);
}

/**
 * Builds the open shelter, with a low wall of boards behind and bicycles under the roof.
 */
function buildLongShelter() {
  const { from, to, half } = LONG_SHELTER;
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy);
  const bays = Math.round(long / 2.9);
  const angle = Math.atan2(dy, dx);
  const { sheets, posts } = HALL_LOOKS;
  for (let i = 0; i < bays; i++) {
    const [x, y] = [from[0] + (dx * (i + 0.5)) / bays, from[1] + (dy * (i + 0.5)) / bays];
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    const wide = long / bays;
    build.box(wide + 0.02, 0.07, half * 2 + 0.5, sheets, 0, 2.3, 0, -0.09);
    build.box(wide, 1.5, 0.04, posts, 0, 0.35, -half + 0.05);
    for (const Z of [-half, half]) {
      build.box(0.1, 2.5, 0.1, posts, -wide / 2, -0.15, Z);
      build.box(wide, 0.12, 0.08, posts, 0, 2.14 - Math.sign(Z) * -0.1, Z);
    }
    build.obstruct(0, -half, wide / 2, 0.15);
  }
  const aside = [Math.sin(angle) * -0.35, Math.cos(angle) * 0.35];
  parkBicycles([from[0] + aside[0] + 3, from[1] + aside[1]], [to[0] + aside[0] - 3, to[1] + aside[1]]);
}

/**
 * Builds the shelter, the chimneys and the strips of glass.
 */
export function buildYardHalls() {
  buildLongShelter();
  ROUND_CHIMNEYS.forEach(raiseRoundChimney);
  RIDGE_LIGHTS.forEach(layRidgeLight);
}
