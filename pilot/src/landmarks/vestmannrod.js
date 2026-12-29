/**
 * @file The farm Vestmannrød: the white main house and the long red barn. The other outhouses are in
 * `pipeline/config/south.json`.
 *
 * Places and sizes were measured in the aerial photo of 1960. Walls and colours follow a colour photo taken from the
 * air before the main house burned down in 2014, and older photos in Borreminne 2016. The windows towards the east and
 * the north are assumed.
 */
import { chimney, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import {
  addFarmDoor,
  addGabledHouse,
  addLeanTo,
  addWindowRow,
  FARM_DARK,
  FARM_PLANKS,
  FARM_WHITE,
  FARM_WHITEWASH,
  farmBuilder,
  outhousePanes,
} from './farm-parts.js';

/** Middle of each part in metres, and its direction in radians. In the main house X runs south and Z west, and in the
 * other two X runs east and Z south. */
const VESTMANNROD = {
  house: [-831, -1602, -1.49],
  crossWing: [-841.5, -1595.3, 0.08],
  barn: [-845.5, -1547.8, 0.138],
};

/** Dark tiles of the main house. */
const HOUSE_TILES = paint('#4b4543', { kind: 3, side: 2 });

/** Red boards of the barn. */
const VESTMANNROD_RED = paint('#74302a', { kind: 1, side: 2 });

/** The light roof of the barn. */
const PALE_SHEETS = paint('#a09a8f', { kind: 3, side: 2 });

/** Grass-grown earth of the ramp. */
const RAMP_EARTH = paint('#6f6d4c', { kind: 4, side: 2 });

/** Windows of both storeys. */
const HOUSE_WINDOWS = { crossBars: 1 };

/** Lower and upper edge of the windows in the two storeys. */
const STOREYS = [
  [1, 2.5],
  [3.9, 5.2],
];

/**
 * The veranda towards the garden in the east, with a balcony on its roof.
 *
 * @param {Object} build - builder of the main house
 * @param {number} wall - the eastern wall
 */
function addVeranda(build, wall) {
  const [from, to, out, floor] = [-0.6, 6.4, wall - 3, 0.35];
  const [middle, long] = [(from + to) / 2, to - from];
  build.box(long, 1.6 + floor, 3, FARM_WHITEWASH, middle, -1.6, wall - 1.5);
  build.box(long + 0.3, 0.2, 3.2, whitePaint, middle, 3.15, wall - 1.5);
  for (let i = 0; i < 4; i++)
    build.box(0.2, 2.8, 0.2, whitePaint, from + 0.15 + (i * (long - 0.3)) / 3, floor, out);
  /** A railing along the front and both ends. */
  const railing = (Y) => {
    for (const high of [0.12, 0.85]) {
      build.box(long, 0.08, 0.07, whitePaint, middle, Y + high, out);
      for (const a of [from, to]) build.box(0.07, 0.08, 3, whitePaint, a, Y + high, wall - 1.5);
    }
    for (let a = from + 0.25; a < to; a += 0.25) build.box(0.05, 0.75, 0.04, whitePaint, a, Y + 0.14, out);
  };
  railing(3.35);
  for (let i = 0; i < 3; i++)
    build.box(1.8, 0.4, 0.4, FARM_WHITEWASH, middle, -0.05 - i * 0.17, out - 0.2 - i * 0.35);
  build.window('l', middle, 0.45, 2.6, 1.6, wall, { crossBars: 2, sill: false });
  build.window('l', middle, 3.5, 5.3, 1.2, wall, { crossBars: 2, sill: false });
  build.obstruct(middle, wall - 1.5, long / 2 + 0.2, 1.8);
}

/** The main wing, with its gable towards the south. */
function addGardenWing() {
  const build = farmBuilder(VESTMANNROD.house);
  const size = { X: 12, Z: 5, eaves: 5.8, ridge: 9.4 };
  const { X, Z } = size;
  addGabledHouse(build, size, { walls: FARM_WHITE, roof: HOUSE_TILES, over: 0.55, deep: 2.4 });
  for (const a of [-4.5, 5]) chimney(build, a, 0, 8.8, 1.5, 0.8);
  for (const [low, high] of STOREYS) {
    addWindowRow(build, 'g', [0], [low, high, 1.7], X, { ...HOUSE_WINDOWS, columns: 3 });
    addWindowRow(build, 'l', [1.2, 6.8, 9.6], [low, high, 1.15], Z, HOUSE_WINDOWS);
    addWindowRow(build, 'l', [-9.6, -6.6, -3.4, 9.4], [low, high, 1.15], -Z, HOUSE_WINDOWS);
    addWindowRow(build, 'g', [-2.3, 2.3], [low, high, 1.1], -X, HOUSE_WINDOWS);
  }
  build.window('l', 4, STOREYS[1][0], STOREYS[1][1], 1.15, Z, HOUSE_WINDOWS);
  build.window('g', 0, 6.7, 7.7, 0.8, X, HOUSE_WINDOWS);
  addFarmDoor(build, 'l', 4, Z, [1.2, 2.2], FARM_PLANKS);
  build.box(2.4, 0.12, 1.4, HOUSE_TILES, 4, 2.65, Z + 0.7);
  for (const a of [3, 5]) build.box(0.13, 2.5, 0.13, whitePaint, a, 0.1, Z + 1.3);
  addVeranda(build, -Z);
  build.finish();
}

/** The wing towards the west, with two small gables to the north. */
function addCrossWing() {
  const build = farmBuilder(VESTMANNROD.crossWing);
  const size = { X: 7, Z: 5.4, eaves: 5.8, ridge: 9.4 };
  const { X, Z, eaves } = size;
  addGabledHouse(build, size, { walls: FARM_WHITE, roof: HOUSE_TILES, over: 0.5, deep: 2.4 });
  chimney(build, -2.5, 0, 8.8, 1.4, 0.75);
  for (const [low, high] of STOREYS) {
    addWindowRow(build, 'g', [-2.6, 2.6], [low, high, 1.15], -X, HOUSE_WINDOWS);
    addWindowRow(build, 'l', [-4.9, -1.9], [low, high, 1.15], Z, HOUSE_WINDOWS);
    build.window('l', 0.9, low, high, 1.1, -Z, HOUSE_WINDOWS);
  }
  build.window('g', 0, 6.7, 7.7, 0.8, -X, HOUSE_WINDOWS);
  const [half, out, top] = [2.1, -Z - 3.1, 8];
  for (const at of [-4.2, 5.6]) {
    wallBox(build, FARM_WHITE, at - half, at + half, out, -Z, eaves, -1.6);
    build.face(FARM_WHITE, [at - half, eaves, out], [at + half, eaves, out], [at, top, out]);
    for (const e of [-1, 1])
      build.face(
        HOUSE_TILES,
        [at + e * (half + 0.35), eaves - 0.3, out - 0.35],
        [at, top + 0.1, out - 0.35],
        [at, top + 0.1, -2],
        [at + e * (half + 0.35), eaves - 0.3, -Z],
      );
    for (const [low, high] of STOREYS) build.window('l', at, low, high, 1, out, HOUSE_WINDOWS);
    build.obstruct(at, out + 1.5, half + 0.3, 1.9);
  }
  build.finish();
}

/**
 * The ramp to the hay loft on the north side, and the red house over its upper end.
 *
 * @param {Object} build - builder of the barn
 * @param {number} wall - the northern wall
 */
function addLoftHouse(build, wall) {
  const [at, half, out, floor, foot] = [8.4, 3.4, wall - 4.4, 2.7, wall - 15];
  const low = -0.6;
  wallBox(build, VESTMANNROD_RED, at - half, at + half, out, wall, 6, -1.4);
  addLeanTo(build, [at - half, at + half], [wall + 1.2, out], [6.9, 6], {
    walls: VESTMANNROD_RED,
    roof: PALE_SHEETS,
  });
  build.box(3.4, 3.1, 0.1, FARM_DARK, at, floor, out - 0.03);
  for (const e of [-1, 1]) {
    build.box(1.7, 3.1, 0.08, FARM_PLANKS, at + e * 2.55, floor, out - 0.12);
    build.face(RAMP_EARTH, [at + e * 2, low, out], [at + e * 2, low, foot], [at + e * 2, floor, out]);
  }
  build.face(
    RAMP_EARTH,
    [at - 2, low, foot],
    [at + 2, low, foot],
    [at + 2, floor, out],
    [at - 2, floor, out],
  );
  build.obstruct(at, (out + foot) / 2, 2.2, (out - foot) / 2);
}

/** The long red barn, whose cowshed has walls of whitewashed stone. */
function addLongBarn() {
  const build = farmBuilder(VESTMANNROD.barn);
  const size = { X: 25.3, Z: 7.2, eaves: 5.6, ridge: 10.6 };
  const { X, Z } = size;
  const cowshed = outhousePanes(3, 1);
  addGabledHouse(build, size, { walls: VESTMANNROD_RED, roof: PALE_SHEETS, over: 0.6, deep: 2.6 });
  wallBox(build, FARM_WHITEWASH, 0, X + 0.06, -Z - 0.06, Z + 0.06, 2.9, -1.4);
  addWindowRow(build, 'l', [2, 5, 8, 11, 14.4], [1, 2, 1.3], Z + 0.06, cowshed);
  addWindowRow(build, 'l', [16, 19, 22], [1, 2, 1.3], -Z - 0.06, cowshed);
  addWindowRow(build, 'g', [-4.4, 4.4], [1, 2, 1.3], X + 0.06, cowshed);
  build.box(0.1, 2.2, 1.6, FARM_PLANKS, X + 0.08, 0, 0);
  for (const a of [-21, -13, -5]) {
    build.box(3.4, 3.6, 0.1, VESTMANNROD_RED, a, 0.05, Z + 0.06);
    for (const e of [-1, 0, 1]) build.box(0.12, 3.6, 0.04, whitePaint, a + e * 1.7, 0.05, Z + 0.12);
  }
  for (const a of [-X, X]) build.window('g', 0, 6.6, 7.6, 0.9, a, outhousePanes(2, 1));
  // the small house in front of the cowshed
  const [at, half, front] = [19.4, 2, Z + 2.8];
  wallBox(build, FARM_WHITEWASH, at - half, at + half, Z, front, 2.5, -1);
  build.face(VESTMANNROD_RED, [at - half, 2.5, front], [at + half, 2.5, front], [at, 3.8, front]);
  for (const e of [-1, 1])
    build.face(
      PALE_SHEETS,
      [at + e * (half + 0.3), 2.35, front + 0.3],
      [at, 3.9, front + 0.3],
      [at, 3.9, Z],
      [at + e * (half + 0.3), 2.35, Z],
    );
  build.box(1, 2, 0.08, FARM_PLANKS, at, 0, front + 0.03);
  build.obstruct(at, Z + 1.4, half + 0.3, 1.7);
  addLeanTo(build, [-3.5, 4], [-X, -X - 3], [3.4, 2.5], {
    walls: VESTMANNROD_RED,
    roof: PALE_SHEETS,
    isGable: true,
  });
  addLeanTo(build, [-X, 3], [-Z, -Z - 2.2], [3.6, 2.6], { walls: VESTMANNROD_RED, roof: PALE_SHEETS });
  addLoftHouse(build, -Z);
  build.finish();
}

/**
 * Builds the main house and the barn.
 */
export function buildVestmannrod() {
  addGardenWing();
  addCrossWing();
  addLongBarn();
}
