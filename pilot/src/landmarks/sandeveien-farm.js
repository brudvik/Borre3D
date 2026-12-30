/**
 * @file The farm at Sandeveien 28: the main house and the storehouse. The barn and the summer house have own files.
 *
 * Places and sizes were measured in the aerial photo of 18 May 1964. The west side of the main house follows Widerøe
 * 7617 from 1936, when it was being raised to two storeys. The colours and the wing with the stairs are from someone
 * who lived here from 1981, and the way down to the cellar follows a private photo from the 1980s. The other windows
 * are assumed.
 */
import { chimney, foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addHipRoof, farmBuilder } from './farm-parts.js';
import { buildSandeveienBarn } from './sandeveien-barn.js';
import { buildSummerHouse } from './sandeveien-summer-house.js';

/** Middle of each building in metres, and its direction in radians. X runs along it, and Z to the right of that. */
const FARM = {
  house: [-541.7, -31.4, -0.03],
  storehouse: [-535.2, -44.6, -0.27],
};

/** Yellow boards of the main house. */
const YELLOW_BOARDS = paint('#d9bf78', { kind: 2, side: 2 });

/** Red boards of the storehouse. */
const STOREHOUSE_RED = paint('#83352c', { kind: 1, side: 2 });

/** Brown tiles on the houses. */
const FARM_TILES = paint('#7c5c4e', { kind: 3, side: 2 });

/** Weathered wood of doors and hatches. */
const WEATHERED_WOOD = paint('#80705a', { kind: 1, side: 2 });

/** Grey, weathered boards of the hatches to the cellar, and the paler boards on the sides below them. */
const [HATCH_BOARDS, HATCH_SIDES] = ['#8b8378', '#b39a78'].map((colour) =>
  paint(colour, { kind: 1, side: 2 }),
);

/** Hinges and handles. */
const HATCH_IRON = paint('#3f3a37');

/** The dark inside an open door. */
const DARK_OPENING = paint('#241d1b');

/**
 * The wing with the stairs, in the full height of the house. The door is on the side towards the barn.
 *
 * @param {Object} build - builder of the main house
 * @param {number} wall - the southern wall of the house
 */
function addStairWing(build, wall) {
  const [at, half, deep] = [-0.3, 1.25, 2.1];
  const [front, west, eaves, ridge] = [wall + deep, at - half, 5.4, 6.5];
  const middle = wall + deep / 2;
  build.box(2 * half + 0.06, 1.95, deep, foundationStone, at, -1.5, middle + 0.03);
  wallBox(build, YELLOW_BOARDS, west, at + half, wall, front, eaves, 0.45);
  build.face(YELLOW_BOARDS, [west, eaves, front], [at + half, eaves, front], [at, ridge, front]);
  const drop = ((ridge - eaves) / half) * 0.35;
  for (const e of [-1, 1]) {
    const edge = at + e * (half + 0.35);
    const [low, out] = [eaves - drop + 0.08, front + 0.35];
    build.face(
      FARM_TILES,
      [edge, low, out],
      [at, ridge + 0.08, out],
      [at, ridge + 0.08, wall - 1.6],
      [edge, low, wall - 0.2],
    );
    build.face(
      whitePaint,
      [edge, low - 0.18, out + 0.01],
      [at, ridge - 0.1, out + 0.01],
      [at, ridge + 0.1, out + 0.01],
      [edge, low + 0.02, out + 0.01],
    );
    build.box(0.16, eaves - 0.5, 0.16, whitePaint, at + e * half, 0.5, front);
  }
  build.box(0.05, 2.15, 1.1, whitePaint, west - 0.02, 0.45, middle);
  build.box(0.07, 2.05, 0.92, WEATHERED_WOOD, west - 0.04, 0.45, middle);
  build.window('g', middle, 4, 5, 0.9, west);
  build.window('l', at, 2.7, 3.9, 0.9, front);
  for (let i = 0; i < 3; i++)
    build.box(0.34, 0.45, 1.5, foundationStone, west - 0.2 - i * 0.32, -0.15 - i * 0.17, middle);
  build.obstruct(at, middle, half + 0.3, deep / 2 + 0.3);
}

/**
 * The slanting way down to the cellar, a bit away from the wing: a frame of planks with two hatches, on low walls.
 *
 * @param {Object} build - builder of the main house
 * @param {number} at - middle of the hatches along the house
 * @param {number} wall - the southern wall of the house
 */
function addCellarHatch(build, at, wall) {
  const [half, deep, high, low] = [0.95, 2, 1.15, 0.36];
  const tilt = Math.atan2(high - low, deep);
  const long = deep / Math.cos(tilt) + 0.1;
  /** A board that lies on the slope, at a place between the wall (0) and the low end (1). */
  const onSlope = (w, h, d, mat, X, t, above) =>
    build.box(w, h, d, mat, X, high + (low - high) * t + above, wall + deep * t, tilt);
  for (const e of [-1, 1]) {
    const X = at + e * half;
    build.face(HATCH_SIDES, [X, -1.3, wall], [X, -1.3, wall + deep], [X, low, wall + deep], [X, high, wall]);
    // the plank of the frame, the hatch inside it, its two hinges and the iron handle in the middle
    onSlope(0.17, 0.07, long, HATCH_BOARDS, at + e * (half - 0.06), 0.5, 0.01);
    onSlope(half - 0.17, 0.05, long - 0.02, HATCH_BOARDS, at + (e * (half - 0.14)) / 2, 0.5, 0);
    for (const t of [0.2, 0.8]) onSlope(0.24, 0.015, 0.09, HATCH_IRON, at + e * (half - 0.2), t, 0.075);
    onSlope(0.025, 0.025, 0.3, HATCH_IRON, at + e * 0.09, 0.66, 0.12);
    for (const t of [0.592, 0.728]) onSlope(0.025, 0.07, 0.025, HATCH_IRON, at + e * 0.09, t, 0.06);
  }
  build.box(2 * half, low + 1.3, 0.05, HATCH_BOARDS, at, -1.3, wall + deep);
  build.obstruct(at, wall + deep / 2, half + 0.2, deep / 2 + 0.2);
}

/**
 * The main house: two storeys and a hipped roof, with the stairs in a wing towards the yard in the south.
 */
function addFarmHouse() {
  const build = farmBuilder(FARM.house);
  const [X, Z, eaves, ridge] = [6, 4.5, 5.7, 8.2];
  build.box(2 * X + 0.08, 2, 2 * Z + 0.08, foundationStone, 0, -1.5, 0);
  wallBox(build, YELLOW_BOARDS, -X, X, -Z, Z, eaves);
  for (const a of [-X, X]) for (const b of [-Z, Z]) build.box(0.16, eaves - 0.5, 0.16, whitePaint, a, 0.5, b);
  addHipRoof(build, FARM_TILES, [X, Z], [eaves, ridge], 0.5);
  chimney(build, -0.9, 0, ridge - 0.7, 1.5, 0.7);
  for (const Y of [1.3, 4]) {
    for (const a of [-3.9, 3.8]) build.window('l', a, Y, Y + 1.25, 1.4, Z);
    for (const a of [-4, -1, 2, 4.4]) build.window('l', a, Y, Y + 1.25, 1.2, -Z);
    for (const a of [-2.3, 1.8]) build.window('g', a, Y, Y + 1.25, 1.4, X);
  }
  // the photo of 1936 shows a narrow window above, and a wider one farther south below
  build.window('g', -1.2, 4, 5.2, 0.95, -X);
  build.window('g', 2.1, 1.3, 2.5, 1.2, -X);
  addStairWing(build, Z);
  addCellarHatch(build, 3, Z);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/**
 * The storehouse beside the main house: red boards, on stones.
 */
function addFarmStorehouse() {
  const build = farmBuilder(FARM.storehouse);
  const [X, Z, floor, eaves, ridge] = [2.3, 1.9, 0.55, 3, 4.5];
  for (const a of [-X + 0.2, X - 0.2])
    for (const b of [-Z + 0.2, Z - 0.2]) build.box(0.4, floor + 0.5, 0.4, foundationStone, a, -0.5, b);
  build.box(2 * X, 0.16, 2 * Z, DARK_OPENING, 0, floor - 0.1, 0);
  wallBox(build, STOREHOUSE_RED, -X, X, -Z, Z, eaves, floor);
  gables(build, STOREHOUSE_RED, -X, X, Z, eaves, ridge);
  build.gableRoof(FARM_TILES, -X, X, 0, Z, eaves, ridge, 0.45, 0.45);
  for (const e of [-1, 1]) build.bargeboards(DARK_OPENING, e * (X + 0.45), 0, Z, eaves, ridge, 0.45);
  build.box(0.07, 1.8, 0.9, DARK_OPENING, -X - 0.02, floor + 0.05, 0);
  build.box(0.09, 1.7, 0.8, WEATHERED_WOOD, -X - 0.03, floor + 0.05, 0);
  build.box(0.5, 0.35, 1.1, foundationStone, -X - 0.4, 0, 0);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/**
 * Builds the farm.
 */
export function buildSandeveienFarm() {
  addFarmHouse();
  buildSandeveienBarn();
  addFarmStorehouse();
  buildSummerHouse();
}
