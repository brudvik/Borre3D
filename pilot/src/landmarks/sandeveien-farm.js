/**
 * @file The farm at Sandeveien 28: the main house, the storehouse and the summer house. The barn has its own file.
 *
 * Places and sizes were measured in the aerial photo of 18 May 1964. The west side of the main house follows Widerøe
 * 7617 from 1936, when it was being raised to two storeys. The yellow paint is from someone who lived here from 1981.
 * The other windows are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { buildSandeveienBarn } from './sandeveien-barn.js';

/** Middle of each building in metres, and its direction in radians. X runs along it, and Z to the right of that. */
const FARM = {
  house: [-544.2, -30.9, -0.03],
  storehouse: [-537.4, -44.3, -0.27],
  summerHouse: [-569.2, -107.4, -0.585],
};

/** Yellow boards of the main house. */
const YELLOW_BOARDS = paint('#d9bf78', { kind: 2, side: 2 });

/** White boards of the summer house. */
const WHITE_BOARDS = paint('#e6e3d9', { kind: 1, side: 2 });

/** The red door of the storehouse. */
const RED_DOOR = paint('#7a332c', { kind: 1 });

/** Brown tiles on the houses. */
const FARM_TILES = paint('#7c5c4e', { kind: 3, side: 2 });

/** The light grey roof of the summer house. */
const PALE_ROOF = paint('#99958b', { kind: 3, side: 2 });

/** Weathered wood: doors and the storehouse. */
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
 * The main house: two storeys, a hipped roof, and a small porch towards the yard in the south.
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
    for (const a of [-4.2, -1.6, 4]) build.window('l', a, Y, Y + 1.25, 1.4, Z);
    for (const a of [-4, -1, 2, 4.4]) build.window('l', a, Y, Y + 1.25, 1.2, -Z);
    for (const a of [-2.3, 1.8]) build.window('g', a, Y, Y + 1.25, 1.4, X);
  }
  // the photo of 1936 shows a narrow window above, and a wider one farther south below
  build.window('g', -1.2, 4, 5.2, 0.95, -X);
  build.window('g', 2.1, 1.3, 2.5, 1.2, -X);
  // the porch
  const [at, front] = [0.9, Z + 1.9];
  build.box(1.9, 1.7, 1.9, foundationStone, at, -1.25, Z + 0.95);
  wallBox(build, YELLOW_BOARDS, at - 0.9, at + 0.9, Z, front, 2.7, 0.45);
  build.box(2.3, 0.14, 2.2, whitePaint, at, 2.7, Z + 1);
  build.box(0.95, 2, 0.07, WEATHERED_WOOD, at, 0.45, front + 0.02);
  build.window('g', Z + 1, 1.3, 2.3, 0.9, at + 0.9);
  for (let i = 0; i < 3; i++)
    build.box(1.5, 0.45, 0.34, foundationStone, at, -0.15 - i * 0.17, front + 0.2 + i * 0.32);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.obstruct(at, Z + 0.95, 1.2, 1.2);
  build.finish();
}

/**
 * The storehouse beside the main house: weathered boards, on stones.
 */
function addFarmStorehouse() {
  const build = farmBuilder(FARM.storehouse);
  const [X, Z, floor, eaves, ridge] = [2.3, 1.9, 0.55, 3, 4.5];
  for (const a of [-X + 0.2, X - 0.2])
    for (const b of [-Z + 0.2, Z - 0.2]) build.box(0.4, floor + 0.5, 0.4, foundationStone, a, -0.5, b);
  build.box(2 * X, 0.16, 2 * Z, DARK_OPENING, 0, floor - 0.1, 0);
  wallBox(build, WEATHERED_WOOD, -X, X, -Z, Z, eaves, floor);
  gables(build, WEATHERED_WOOD, -X, X, Z, eaves, ridge);
  build.gableRoof(FARM_TILES, -X, X, 0, Z, eaves, ridge, 0.45, 0.45);
  for (const e of [-1, 1]) build.bargeboards(DARK_OPENING, e * (X + 0.45), 0, Z, eaves, ridge, 0.45);
  build.box(0.07, 1.8, 0.9, DARK_OPENING, -X - 0.02, floor + 0.05, 0);
  build.box(0.09, 1.7, 0.8, RED_DOOR, -X - 0.03, floor + 0.05, 0);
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
