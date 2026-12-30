/**
 * @file The summer house at Sandeveien 28, under the trees south of the main house, and the shed farther back.
 *
 * Both roofs are in the aerial photo of 18 May 1964. The side of the summer house towards the main house follows a
 * private photo from the 1980s: a low house with hipped roofs of tiles, and a part that stands out towards the garden.
 * The other sides, the door and the walls of the shed are assumed.
 */
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addHipRoof, farmBuilder } from './farm-parts.js';

/** Middle of each building in metres, and its direction in radians. X runs along it, and Z to the right of that. */
const [SUMMER_HOUSE, FAR_SHED] = [
  [-549.4, -71.4, -0.05],
  [-566, -106.7, -0.62],
];

/** Cream boards of the summer house, with worn paint. */
const CREAM_BOARDS = paint('#ddd3bb', { kind: 1, side: 2 });

/** Dark, old tiles. */
const WORN_TILES = paint('#5f544c', { kind: 3, side: 2 });

/** Boards of the shed that were never painted, and its light roof. */
const [BARE_BOARDS, PALE_ROOF] = [
  paint('#75695c', { kind: 1, side: 2 }),
  paint('#99958b', { kind: 3, side: 2 }),
];

/** How far the roofs of the summer house reach outside the walls. */
const HIP_OVERHANG = 0.45;

/**
 * Boards on the corners of the roof, from the eaves up to the ridge.
 *
 * @param {Object} build - builder of the summer house
 * @param {number[]} half - half the length and half the width of the walls
 * @param {number[]} heights - eaves and ridge
 * @param {number} Z - middle of the roof
 */
function addHipBoards(build, [X, W], [eaves, ridge], Z) {
  const low = eaves - (HIP_OVERHANG * (ridge - eaves)) / W;
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      const [corner, top] = [
        [e * (X + HIP_OVERHANG), low + 0.03, Z + s * (W + HIP_OVERHANG)],
        [e * (X - W), ridge + 0.03, Z],
      ];
      build.face(
        whitePaint,
        [corner[0], corner[1], corner[2] - s * 0.16],
        [corner[0], corner[1] + 0.05, corner[2]],
        [top[0], top[1] + 0.05, top[2] + s * 0.08],
        [top[0], top[1], top[2] - s * 0.08],
      );
    }
}

/** The summer house: the main room, and the part that stands out towards the garden in the north. */
function addSummerHouse() {
  const build = farmBuilder(SUMMER_HOUSE);
  const [X, Z, eaves, ridge] = [2.8, 2.3, 2.6, 3.75];
  const [west, east, front] = [-0.1, 2.8, -3.6];
  build.box(2 * X + 0.06, 1.35, 2 * Z + 0.06, foundationStone, 0, -1.1, 0);
  build.box(east - west + 0.06, 1.35, 1.6, foundationStone, (west + east) / 2, -1.1, front + 0.77);
  wallBox(build, CREAM_BOARDS, -X, X, -Z, Z, eaves, 0.2);
  wallBox(build, CREAM_BOARDS, west, east, front, -Z + 0.1, eaves - 0.05, 0.2);
  addHipRoof(build, WORN_TILES, [X, Z], [eaves, ridge], HIP_OVERHANG);
  addHipBoards(build, [X, Z], [eaves, ridge], 0);
  addBayRoof(build, [west, east, front], [eaves - 0.1, 3.3]);
  build.window('l', -1.75, 0.95, 2.25, 1.7, -Z, { columns: 3, crossBars: 1 });
  build.window('l', 1.15, 0.8, 2.15, 0.9, front, { columns: 2, crossBars: 1 });
  // the sides that no photo shows
  build.window('g', -0.3, 0.95, 2.15, 1, -X, { columns: 2, crossBars: 1 });
  build.window('l', 1.5, 0.95, 2.15, 1, Z, { columns: 2, crossBars: 1 });
  build.box(1.02, 2, 0.05, whitePaint, -0.9, 0.2, Z + 0.02);
  build.box(0.84, 1.9, 0.07, BARE_BOARDS, -0.9, 0.2, Z + 0.04);
  build.box(1.2, 0.9, 0.6, foundationStone, -0.9, -0.85, Z + 0.35);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.obstruct((west + east) / 2, front + 0.6, (east - west) / 2 + 0.35, 0.95);
  build.finish();
}

/**
 * The roof over the part that stands out: it slopes to the front and the sides, and runs into the large roof.
 *
 * @param {Object} build - builder of the summer house
 * @param {number[]} walls - western and eastern wall, and the front
 * @param {number[]} heights - eaves and ridge
 */
function addBayRoof(build, [west, east, front], [eaves, ridge]) {
  const [w, e, out] = [west - 0.35, east + 0.35, front - 0.4];
  const [middle, peak, back] = [(west + east) / 2, front + 1.3, -0.9];
  build.face(WORN_TILES, [w, eaves, out], [e, eaves, out], [middle, ridge, peak]);
  for (const side of [w, e]) {
    build.face(
      WORN_TILES,
      [side, eaves, out],
      [side, eaves, back],
      [middle, ridge, back + 0.3],
      [middle, ridge, peak],
    );
    build.box(0.05, 0.16, back - out, whitePaint, side, eaves - 0.13, (back + out) / 2);
    build.face(
      whitePaint,
      [side, eaves + 0.03, out + 0.16],
      [side, eaves + 0.08, out],
      [middle, ridge + 0.08, peak - 0.08],
      [middle, ridge + 0.03, peak + 0.08],
    );
  }
  build.box(e - w, 0.16, 0.05, whitePaint, middle, eaves - 0.13, out);
  build.box(e - w, 0.04, back - out, whitePaint, middle, eaves - 0.15, (back + out) / 2);
}

/** The shed farther back: a plain house of boards with a light roof. What it was used for is not known. */
function addFarShed() {
  const build = farmBuilder(FAR_SHED);
  const [X, Z, eaves, ridge] = [4, 3.3, 2.7, 4.6];
  build.box(2 * X + 0.06, 1.5, 2 * Z + 0.06, foundationStone, 0, -1.4, 0);
  wallBox(build, BARE_BOARDS, -X, X, -Z, Z, eaves);
  gables(build, BARE_BOARDS, -X, X, Z, eaves, ridge);
  build.gableRoof(PALE_ROOF, -X, X, 0, Z, eaves, ridge, 0.35, 0.3);
  for (const e of [-1, 1]) build.bargeboards(BARE_BOARDS, e * (X + 0.3), 0, Z, eaves, ridge, 0.35);
  for (const a of [-0.62, 0.62]) build.box(1.2, 2.2, 0.06, WORN_TILES, a, 0.1, -Z - 0.03);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/** Builds the summer house and the shed. */
export function buildSummerHouse() {
  addSummerHouse();
  addFarShed();
}
