/**
 * @file The yard behind Harald Wivestad's shop (BORRE-066): the back wall, the porch, and the garage with its
 * green gate and doors (BORRE-067).
 *
 * All of it is measured in the two aerial photos of 1960. The low part at the far end is half hidden by a fruit tree
 * there, so its length is from the aerial photo of 18 May 1964.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import {
  WIVESTAD_BOARDS,
  WIVESTAD_HALF,
  WIVESTAD_STONE,
  WIVESTAD_TRIM,
  YARD_GREEN,
} from './wivestad-parts.js';

/** Height of the yard, below the floor of the shop. */
const YARD = -0.6;

/** The garage: its walls to the west and east, its ends, its eaves and its ridge. */
const GARAGE = { west: -7.15, east: -1.25, near: 6.4, far: 16.9, eaves: 1.74, ridge: 3.52 };

/** The low part with a flat roof at the end of the garage. */
const LOW_PART = { west: -6.9, east: -3.6, far: 21.4, top: 2.1 };

/** The porch: its walls, the wall with the door, its eaves and its ridge, and the underside of its floor. */
const BACK_PORCH = { west: -0.75, east: 2, far: 6.3, eaves: 1.95, ridge: 3, floor: -0.15 };

/** Roofing felt with grit, brown and grey. */
const [BROWN_FELT, GREY_FELT] = [paint('#7d6f69', { side: 2 }), paint('#8d8a84')];

/** Shaded boards under the eaves. */
const YARD_SOFFIT = paint('#e4e1d6', { side: 2 });

/**
 * A roof with two sides, with boards below and white bargeboards.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} walls - west and east
 * @param {number[]} ends - near and far
 * @param {number[]} heights - eaves and ridge
 * @param {number} out - how far it reaches out
 */
function layYardRoof(build, [west, east], [near, far], [eaves, ridge], out) {
  const [middle, half] = [(west + east) / 2, (east - west) / 2];
  const slope = (ridge - eaves) / half;
  const low = eaves - out * slope;
  for (const e of [-1, 1]) {
    const edge = middle + e * (half + out);
    for (const [mat, lift] of [
      [BROWN_FELT, 0.09],
      [YARD_SOFFIT, 0.01],
    ])
      build.face(
        mat,
        [edge, low + lift, near],
        [edge, low + lift, far + out],
        [middle, ridge + lift, far + out],
        [middle, ridge + lift, near],
      );
    build.box(0.04, 0.13, far + out - near, WIVESTAD_TRIM, edge, low - 0.04, (near + far + out) / 2);
    const long = Math.hypot(half + out, (half + out) * slope);
    const at = [middle + (e * (half + out)) / 2, (ridge + low) / 2 - 0.09, far + out + 0.02];
    build.box(long + 0.04, 0.19, 0.05, WIVESTAD_TRIM, ...at, 0, 0, -e * Math.atan(slope));
  }
}

/**
 * A gable of boards across the yard.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} walls - west and east
 * @param {number} Z - where it stands
 * @param {number[]} heights - foot, eaves and ridge
 */
function raiseYardGable(build, [west, east], Z, [foot, eaves, ridge]) {
  const middle = (west + east) / 2;
  const outline = [
    [west, foot, Z],
    [east, foot, Z],
    [east, eaves, Z],
    [middle, ridge, Z],
    [west, eaves, Z],
  ];
  build.face(WIVESTAD_BOARDS, ...outline);
}

/**
 * A green door in a wall that looks east.
 *
 * @param {Object} build - builder of the house
 * @param {number} X - the wall
 * @param {number[]} edges - from, to, lower and upper edge
 * @param {number} leaves - how many leaves it has
 */
function hangGreenDoor(build, X, [from, to, low, high], leaves = 1) {
  const [middle, wide] = [(from + to) / 2, to - from];
  build.box(0.05, high - low, wide, YARD_GREEN, X + 0.02, low, middle);
  for (const Z of [from - 0.05, to + 0.05])
    build.box(0.07, high - low + 0.1, 0.1, WIVESTAD_TRIM, X + 0.02, low, Z);
  build.box(0.07, 0.1, wide + 0.2, WIVESTAD_TRIM, X + 0.02, high, middle);
  const iron = paint('#33332f', { roughness: 0.6 });
  for (let i = 1; i < leaves; i++)
    build.box(0.02, high - low, 0.02, iron, X + 0.05, low, from + (wide * i) / leaves);
  build.box(0.05, 0.12, 0.03, iron, X + 0.06, low + 0.95, leaves > 1 ? middle + 0.12 : to - 0.12);
}

/**
 * The garage and the low part behind it.
 *
 * @param {Object} build - builder of the house
 */
function buildGarage(build) {
  const { west, east, near, far, eaves, ridge } = GARAGE;
  const foot = YARD - 0.4;
  for (const X of [west, east])
    build.face(WIVESTAD_BOARDS, [X, foot, near], [X, foot, far], [X, eaves, far], [X, eaves, near]);
  for (const Z of [near, far]) raiseYardGable(build, [west, east], Z, [foot, eaves, ridge]);
  layYardRoof(build, [west, east], [near - 0.3, far], [eaves, ridge], 0.35);
  build.box(east - west + 0.08, 0.5, far - near + 0.08, WIVESTAD_STONE, (west + east) / 2, YARD - 0.4, 11.65);
  hangGreenDoor(build, east, [7.45, 8.2, YARD + 0.1, 1.48]);
  hangGreenDoor(build, east, [9.27, 12.3, YARD + 0.05, 1.48], 2);
  hangGreenDoor(build, east, [15.3, 15.95, YARD + 0.1, 1.48]);
  // two small windows side by side; the wall is west of the middle of the house, so they are drawn here
  build.box(0.05, 0.6, 1.1, WIVESTAD_TRIM, east + 0.02, 0.88, 14.54);
  for (const Z of [14.28, 14.8]) build.box(0.05, 0.44, 0.42, windowMaterial(), east + 0.03, 0.96, Z);
  build.obstruct((west + east) / 2, (near + far) / 2, (east - west) / 2 + 0.3, (far - near) / 2 + 0.3);

  const { west: lowWest, east: lowEast, far: end, top } = LOW_PART;
  const [middle, long] = [(lowWest + lowEast) / 2, end - far];
  build.box(lowEast - lowWest, top - foot, long, WIVESTAD_BOARDS, middle, foot, far + long / 2);
  build.box(lowEast - lowWest + 0.3, 0.09, long + 0.16, GREY_FELT, middle, top, far + long / 2 + 0.08);
  hangGreenDoor(build, lowEast, [19.8, 20.7, YARD + 0.1, 1.24]);
  build.box(0.05, 0.5, 1.1, YARD_GREEN, lowEast + 0.02, 0.76, 18.3);
  build.obstruct(middle, far + long / 2, (lowEast - lowWest) / 2 + 0.3, long / 2 + 0.3);
}

/**
 * The porch on low pillars, with three narrow windows towards the east and a door towards the garage.
 *
 * @param {Object} build - builder of the house
 */
function buildBackPorch(build) {
  const { west, east, far, eaves, ridge, floor } = BACK_PORCH;
  const wall = WIVESTAD_HALF.wide;
  for (const X of [west, east])
    build.face(WIVESTAD_BOARDS, [X, floor, wall], [X, floor, far], [X, eaves, far], [X, eaves, wall]);
  raiseYardGable(build, [west, east], far, [floor, eaves, ridge]);
  layYardRoof(build, [west, east], [wall, far], [eaves, ridge], 0.22);
  build.box(east - west, 0.1, far - wall, YARD_SOFFIT, (west + east) / 2, floor, (wall + far) / 2);
  for (const X of [west + 0.15, east - 0.15])
    build.box(0.25, 0.8, 0.25, WIVESTAD_STONE, X, -0.95, far - 0.15);
  for (const Z of [5.17, 5.58, 5.99])
    build.window('g', Z, 0.97, 1.8, 0.27, east, { trim: WIVESTAD_TRIM, columns: 1, sill: false });
  // the door, a narrow window beside it, and the steps
  build.box(0.76, 1.8, 0.05, YARD_GREEN, 0.95, -0.1, far + 0.02);
  for (const X of [0.52, 1.38]) build.box(0.1, 1.9, 0.07, WIVESTAD_TRIM, X, -0.1, far + 0.02);
  build.box(0.96, 0.1, 0.07, WIVESTAD_TRIM, 0.95, 1.7, far + 0.02);
  build.window('l', 0.05, 0.6, 1.62, 0.34, far, { trim: WIVESTAD_TRIM, columns: 1 });
  build.box(1.2, 0.75, 0.45, WIVESTAD_STONE, 0.95, -0.92, far + 0.27);
  build.box(1.4, 0.55, 0.4, WIVESTAD_STONE, 0.95, -0.9, far + 0.68);
  build.obstruct((west + east) / 2, (wall + far) / 2, (east - west) / 2 + 0.3, (far - wall) / 2 + 0.3);
}

/**
 * Builds everything that is seen from the yard.
 *
 * @param {Object} build - builder of the house
 */
export function buildWivestadBack(build) {
  const wall = WIVESTAD_HALF.wide;
  build.window('l', 3.65, 1.59, 2.03, 0.4, wall, { trim: WIVESTAD_TRIM, columns: 1 });
  build.box(0.66, 1.9, 0.05, YARD_GREEN, 5.86, 0, wall + 0.02);
  for (const X of [5.48, 6.24]) build.box(0.1, 2, 0.07, WIVESTAD_TRIM, X, 0, wall + 0.02);
  build.box(0.86, 0.1, 0.07, WIVESTAD_TRIM, 5.86, 1.9, wall + 0.02);
  build.box(1.1, 0.7, 0.5, WIVESTAD_STONE, 5.86, -0.9, wall + 0.25);
  build.box(1.3, 0.5, 0.35, WIVESTAD_STONE, 5.86, -0.9, wall + 0.65);
  buildBackPorch(build);
  buildGarage(build);
}
