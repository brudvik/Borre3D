/**
 * @file The farm at Sandeveien 28: the main house, the storehouse and the summer house. The barn has its own file.
 *
 * Places and sizes were measured in the aerial photo of 18 May 1964. The west side of the main house follows Widerøe
 * 7617 from 1936, when it was being raised to two storeys. The colours, the wing with the stairs and the way
 * down to the cellar are from someone who lived here from 1981. The other windows are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { buildSandeveienBarn } from './sandeveien-barn.js';

/** Middle of each building in metres, and its direction in radians. X runs along it, and Z to the right of that. */
const FARM = {
  house: [-541.7, -31.4, -0.03],
  storehouse: [-535.2, -44.6, -0.27],
  summerHouse: [-569.2, -107.4, -0.585],
};

/** Yellow boards of the main house. */
const YELLOW_BOARDS = paint('#d9bf78', { kind: 2, side: 2 });

/** White boards of the summer house. */
const WHITE_BOARDS = paint('#e6e3d9', { kind: 1, side: 2 });

/** Red boards of the storehouse. */
const STOREHOUSE_RED = paint('#83352c', { kind: 1, side: 2 });

/** Brown tiles on the houses. */
const FARM_TILES = paint('#7c5c4e', { kind: 3, side: 2 });

/** The light grey roof of the summer house. */
const PALE_ROOF = paint('#99958b', { kind: 3, side: 2 });

/** Weathered wood of doors and hatches. */
const WEATHERED_WOOD = paint('#80705a', { kind: 1, side: 2 });

/** The dark inside an open door. */
const DARK_OPENING = paint('#241d1b');

/**
 * A builder that stands on the ground in the middle of a building.
 *
 * @param {number[]} place - metres east and north, and direction in radians
 */
const farmBuilder = ([x, y, angle]) => createBuilder(x, y, groundHeight(x, y), angle);

/**
 * A roof that slopes to all four sides.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} mat - tiles
 * @param {number[]} half - half the length and half the width of the walls
 * @param {number[]} heights - eaves and ridge
 * @param {number} over - how far the roof reaches outside the walls
 */
function addHipRoof(build, mat, [X, Z], [eaves, ridge], over) {
  const low = eaves - (over * (ridge - eaves)) / Z;
  const [a, b, top] = [X + over, Z + over, X - Z];
  for (const e of [-1, 1]) {
    build.face(mat, [-a, low, e * b], [a, low, e * b], [top, ridge, 0], [-top, ridge, 0]);
    build.face(mat, [e * a, low, -b], [e * a, low, b], [e * top, ridge, 0]);
    build.box(2 * a, 0.18, 0.05, whitePaint, 0, low - 0.14, e * b);
    build.box(0.05, 0.18, 2 * b, whitePaint, e * a, low - 0.14, 0);
  }
  build.box(2 * a, 0.04, 2 * b, whitePaint, 0, low - 0.16, 0);
}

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
 * The slanting way down to the cellar, behind the wing: two hatches side by side on a low wall.
 *
 * @param {Object} build - builder of the main house
 * @param {number} at - middle of the hatches along the house
 * @param {number} wall - the southern wall of the house
 */
function addCellarHatch(build, at, wall) {
  const [half, deep, high, low] = [0.9, 1.8, 0.95, 0.2];
  const tilt = Math.atan2(high - low, deep);
  const side = paint('#8b867b', { kind: 4, side: 2 });
  for (const e of [-1, 1]) {
    const X = at + e * half;
    build.face(side, [X, -1.3, wall], [X, -1.3, wall + deep], [X, low, wall + deep], [X, high, wall]);
    const leaf = at + (e * half) / 2;
    build.box(
      half - 0.02,
      0.07,
      deep / Math.cos(tilt) + 0.1,
      WEATHERED_WOOD,
      leaf,
      (high + low) / 2,
      wall + deep / 2,
      tilt,
    );
    build.box(0.05, 0.06, 0.22, DARK_OPENING, at + e * 0.12, low + 0.38, wall + deep * 0.68, tilt);
  }
  build.box(2 * half, low + 1.3, 0.08, foundationStone, at, -1.3, wall + deep);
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
  addCellarHatch(build, 1.95, Z);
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
 * The old summer house farther back: one low storey with small windows.
 */
function addSummerHouse() {
  const build = farmBuilder(FARM.summerHouse);
  const [X, Z, eaves, ridge] = [4.2, 3.3, 2.7, 4.9];
  build.box(2 * X + 0.06, 1.7, 2 * Z + 0.06, foundationStone, 0, -1.4, 0);
  wallBox(build, WHITE_BOARDS, -X, X, -Z, Z, eaves);
  gables(build, WHITE_BOARDS, -X, X, Z, eaves, ridge);
  build.gableRoof(PALE_ROOF, -X, X, 0, Z, eaves, ridge, 0.4, 0.35);
  for (const e of [-1, 1]) build.bargeboards(whitePaint, e * (X + 0.35), 0, Z, eaves, ridge, 0.4);
  chimney(build, 0.8, 0, ridge - 0.5, 1.1);
  for (const a of [-2.7, 2.6])
    for (const e of [-1, 1]) build.window('l', a, 1.05, 2.15, 1.1, e * Z, { crossBars: 2 });
  for (const e of [-1, 1]) build.window('g', 0, 1.05, 2.15, 1.1, e * X, { crossBars: 2 });
  build.box(1.1, 2.1, 0.05, whitePaint, 0, 0.3, Z + 0.02);
  build.box(0.9, 1.95, 0.07, WEATHERED_WOOD, 0, 0.3, Z + 0.04);
  build.box(1.4, 0.4, 0.7, foundationStone, 0, -0.1, Z + 0.4);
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
  addSummerHouse();
}
