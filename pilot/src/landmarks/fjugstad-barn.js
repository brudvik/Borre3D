/**
 * @file The long barn at Fjugstad, and the storehouse with the carved bargeboards in the yard behind it.
 *
 * Places and sizes were measured in the aerial photo of 1960. The side towards the fjord and the southern gable follow
 * Widerøe 22250 and 22255 from 1950. The photos are grey. The boards are far lighter than those of the red
 * barns near by, so they are drawn in ochre, which is assumed.
 */
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import {
  addFarmDoor,
  addGabledHouse,
  addWindowRow,
  FARM_DARK,
  FARM_PLANKS,
  FARM_WHITEWASH,
  farmBuilder,
  outhousePanes,
} from './farm-parts.js';
import { STONE } from '../shading/masonry.js';

/** Middle of each building in metres, and its direction in radians. In the barn X runs south and Z west. */
const FJUGSTAD_YARD = { barn: [-797.2, -2064, -1.624], storehouse: [-857.5, -2054.5, -0.08] };

/** Half the length and width of the barn, and the heights. */
const GREAT_BARN = { X: 28, Z: 6.7, eaves: 5.9, ridge: 10.8 };

/** Ochre boards. */
const OCHRE_BOARDS = paint('#b8935c', { kind: 1, side: 2 });

/** Tiles of the older part, and the lighter ones in the north. */
const OLD_TILES = paint('#86695c', { kind: 3, side: 2 });

/** The lighter tiles in the north, and on the storehouse. */
const NEW_TILES = paint('#a98d7e', { kind: 3, side: 2 });

/** Where the walls change from the older to the newer part, along the barn. */
const JOINT = -9.5;

/**
 * The wing towards the west at the northern end, with a hipped roof and a small bell tower.
 *
 * @param {Object} build - builder of the barn
 * @param {number} wall - the western wall
 */
function addHippedWing(build, wall) {
  const [at, half, out, eaves, ridge] = [-24, 4.2, wall + 5, 4.6, 8.2];
  wallBox(build, OCHRE_BOARDS, at - half, at + half, wall, out, eaves, -1.6);
  const [low, edge, end] = [eaves - 0.3, half + 0.4, out + 0.4];
  for (const e of [-1, 1])
    build.face(
      NEW_TILES,
      [at + e * edge, low, end],
      [at, ridge, out - 3],
      [at, ridge, 2],
      [at + e * edge, low, 2],
    );
  build.face(NEW_TILES, [at - edge, low, end], [at + edge, low, end], [at, ridge, out - 3]);
  build.box(0.9, 1.3, 0.9, whitePaint, at, ridge - 0.3, out - 3.2);
  build.box(1.3, 0.12, 1.3, NEW_TILES, at, ridge + 1, out - 3.2);
  build.box(0.5, 0.5, 0.5, NEW_TILES, at, ridge + 1.1, out - 3.2);
  build.box(0.06, 1.1, 0.06, foundationStone, at, ridge + 1.5, out - 3.2);
  build.box(2.6, 2.7, 0.09, FARM_PLANKS, at, 0, out + 0.03);
  addWindowRow(build, 'l', [at - 2.8, at + 2.8], [1.1, 2, 1], out, outhousePanes(3, 1));
  build.obstruct(at, (wall + out) / 2, half + 0.35, (out - wall) / 2 + 0.35);
}

/**
 * The bridge from the yard up to the hay loft, on walls of stone.
 *
 * @param {Object} build - builder of the barn
 * @param {number} wall - the western wall
 */
function addBarnBridge(build, wall) {
  const [at, half, floor, near, foot] = [8.6, 1.9, 2.8, wall + 3, wall + 12];
  build.box(2 * half, 0.16, 3.2, FARM_PLANKS, at, floor - 0.16, wall + 1.5);
  build.face(
    FARM_PLANKS,
    [at - half, floor, near],
    [at + half, floor, near],
    [at + half, 0, foot],
    [at - half, 0, foot],
  );
  for (const e of [-1, 1]) {
    const X = at + e * half;
    const stone = paint('#8b8880', { kind: STONE.rubble, side: 2 });
    build.face(stone, [X, -1.5, near], [X, -1.5, foot], [X, 0, foot], [X, floor, near]);
    for (const b of [wall + 0.4, near]) build.box(0.09, 1, 0.09, whitePaint, X, floor, b);
    build.box(0.08, 0.09, 3, whitePaint, X, floor + 0.95, wall + 1.6);
  }
  build.box(2 * half, floor + 1.5, 0.3, foundationStone, at, -1.5, near);
  build.box(3.2, 3, 0.1, FARM_DARK, at, floor, wall + 0.02);
  build.box(1.5, 3, 0.08, FARM_PLANKS, at - 0.85, floor, wall + 0.07);
  build.obstruct(at, (wall + foot) / 2, half + 0.2, (foot - wall) / 2);
}

/** The barn: stone below, a white band with the windows of the cowshed, and boards above. */
function addGreatBarn() {
  const build = farmBuilder(FJUGSTAD_YARD.barn);
  const { X, Z, eaves, ridge } = GREAT_BARN;
  const panes = outhousePanes(3, 1);
  build.box(2 * X + 0.12, 4.6, 2 * Z + 0.12, foundationStone, 0, -4.1, 0);
  wallBox(build, OCHRE_BOARDS, -X, X, -Z, Z, eaves);
  gables(build, OCHRE_BOARDS, -X, -X, Z, eaves, ridge);
  gables(build, FARM_WHITEWASH, X, X, Z, eaves, ridge);
  wallBox(build, FARM_WHITEWASH, JOINT, X + 0.05, -Z - 0.05, Z + 0.05, 2.9, 0.45);
  build.box(0.1, eaves, 2 * Z + 0.1, FARM_WHITEWASH, X + 0.01, 0, 0);
  build.gableRoof(OLD_TILES, JOINT, X, 0, Z, eaves, ridge, 0.6, 0.6);
  build.gableRoof(NEW_TILES, -X, JOINT - 1.2, 0, Z, eaves, ridge, 0.6, 0.6);
  for (const e of [-1, 1]) build.bargeboards(whitePaint, e * (X + 0.6), 0, Z, eaves, ridge, 0.6);

  // ten windows in the white band, small hatches below the eaves, and doors in the stone wall
  const band = Array.from({ length: 10 }, (_, i) => X - 2.3 - i * 3.72);
  addWindowRow(build, 'l', band, [1.3, 2.3, 1.15], -Z - 0.06, panes);
  addWindowRow(build, 'l', band.slice(0, 9), [1.3, 2.3, 1.15], Z + 0.06, panes);
  for (let i = 0; i < 16; i++)
    build.box(0.6, 0.5, 0.05, i % 5 == 3 ? FARM_DARK : FARM_WHITEWASH, X - 2 - i * 3.5, 4.9, -Z - 0.03);
  build.window('l', -23, 2.6, 3.8, 1.6, -Z, panes);
  for (const a of [14, 9.5, 1.5, -7.5, -17]) build.box(1.9, 2.2, 0.1, FARM_PLANKS, a, -2.4, -Z - 0.08);
  addWindowRow(build, 'g', [-4.4, 2.2], [1.2, 2.2, 1.1], X + 0.08, panes);
  for (const b of [-0.9, 0, 0.9]) build.box(0.06, 0.45, 0.4, FARM_DARK, X + 0.03, 8.2, b);

  // the landing and the steps at the southern gable
  build.box(2, 2.4, 2.6, foundationStone, X + 1.1, -2.1, 4.4);
  build.box(1, 2.1, 0.08, FARM_PLANKS, X + 0.4, 0.3, 4.4, 0, Math.PI / 2);
  for (const b of [3.2, 5.6]) build.box(1.9, 0.07, 0.07, whitePaint, X + 1.1, 1.25, b);
  build.obstruct(X + 1.1, 4.4, 1.3, 1.6);

  addHippedWing(build, Z);
  addBarnBridge(build, Z);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/** The storehouse: white below and ochre above, with carved bargeboards and pointed posts on the ridge. */
function addCarvedStorehouse() {
  const build = farmBuilder(FJUGSTAD_YARD.storehouse);
  const size = { X: 4.3, Z: 4.2, eaves: 4.4, ridge: 7.8 };
  const { X, Z, eaves, ridge } = size;
  addGabledHouse(build, size, { walls: OCHRE_BOARDS, roof: NEW_TILES, over: 0.8 });
  wallBox(build, FARM_WHITEWASH, -X - 0.05, X + 0.05, -Z - 0.05, Z + 0.05, 2.7, -0.4);
  for (const e of [-1, 1]) {
    const end = e * (X + 0.8);
    build.box(0.1, 1.5, 0.1, whitePaint, end, ridge - 0.5, 0);
    build.box(0.07, 0.1, 3.4, whitePaint, end, ridge - 1.45, 0);
    for (const b of [-1.1, 1.1]) build.box(0.07, 1.3, 0.07, whitePaint, end, ridge - 1.4, b / 2, b * -0.5);
    build.window('g', 0, eaves + 0.5, eaves + 1.5, 0.9, e * X, outhousePanes(2, 1));
  }
  build.box(0.1, 2.2, 1.8, FARM_PLANKS, X + 0.08, 0, 0);
  addWindowRow(build, 'l', [-2, 2], [1, 1.9, 0.9], Z + 0.06, outhousePanes(2, 1));
  addFarmDoor(build, 'l', 0, -Z - 0.05, [1, 2], FARM_PLANKS);
  build.finish();
}

/**
 * Builds the barn and the storehouse.
 */
export function buildFjugstadBarn() {
  addGreatBarn();
  addCarvedStorehouse();
}
