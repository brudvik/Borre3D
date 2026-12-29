/**
 * @file The main house at Fjugstad, with its porch towards the fjord and its walled courts.
 *
 * Places and sizes were measured in the aerial photo of 1960. The front and the southern gable follow Widerøe 22250
 * from 1950. The house was rebuilt in 1956, when it became about eight metres longer towards the north and got the low
 * wings. The windows in the new part and towards the west are assumed.
 */
import { chimney, foundationStone, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import {
  addFarmDoor,
  addGabledHouse,
  addWindowRow,
  FARM_PLANKS,
  FARM_WHITE,
  farmBuilder,
} from './farm-parts.js';

/** Middle of each part in metres, and its direction in radians. In the main house X runs south and Z west, and in the
 * low wings X runs east and Z south. */
const FJUGSTAD = {
  house: [-812.7, -1972.2, -1.58],
  westWing: [-828, -1961, -0.01],
  northWing: [-798.8, -1946.4, -0.01],
};

/** Half the length and width of the main house, and the heights. */
const MANOR = { X: 15.8, Z: 7.5, eaves: 6.7, ridge: 12 };

/** Old tiles of many shades. */
const MANOR_TILES = paint('#85736a', { kind: 3, side: 2 });

/** Flat roofs of the low wings. */
const FLAT_ROOF = paint('#8b8a85', { side: 2 });

/** Windows with dark frames and white bars. */
const MANOR_WINDOWS = { trim: paint('#54483f'), bars: paint('#e5e1d6'), crossBars: 2 };

/** Lower and upper edge of the windows in the two storeys. */
const MANOR_STOREYS = [
  [1.2, 2.9],
  [4.4, 6],
];

/** Middle of the porch along the front. */
const MANOR_PORCH = 4.4;

/**
 * The porch: stone steps, white columns, and a balcony with a railing on its roof.
 *
 * @param {Object} build - builder of the main house
 * @param {number} wall - the eastern wall
 */
function addPorch(build, wall) {
  const [half, deep, floor, top] = [2.9, 2.9, 0.75, 3.75];
  const out = wall - deep;
  build.box(2 * half, floor + 1.4, deep, foundationStone, MANOR_PORCH, -1.4, wall - deep / 2);
  for (let i = 0; i < 4; i++)
    build.box(
      3.4 + i * 0.3,
      floor - i * 0.19 + 1.4,
      0.36,
      foundationStone,
      MANOR_PORCH,
      -1.4,
      out - 0.18 - i * 0.36,
    );
  build.box(2 * half + 0.3, 0.32, deep + 0.2, whitePaint, MANOR_PORCH, top - 0.32, wall - deep / 2);
  for (const e of [-1, 1]) {
    const X = MANOR_PORCH + e * (half - 0.3);
    for (const [a, b] of [
      [X, out + 0.3],
      [MANOR_PORCH + e * 1.15, out + 0.3],
      [X, wall - 0.2],
    ]) {
      build.box(0.26, top - floor - 0.3, 0.26, whitePaint, a, floor, b);
      build.box(0.4, 0.14, 0.4, whitePaint, a, floor, b);
      build.box(0.4, 0.14, 0.4, whitePaint, a, top - 0.46, b);
    }
    for (const high of [0.15, 0.9])
      build.box(0.09, 0.08, deep, whitePaint, MANOR_PORCH + e * half, top + high, wall - deep / 2);
    build.box(0.16, 1.05, 0.16, whitePaint, MANOR_PORCH + e * half, top, out);
  }
  for (const high of [0.15, 0.9]) build.box(2 * half, 0.08, 0.09, whitePaint, MANOR_PORCH, top + high, out);
  for (let a = 0.24; a < 2 * half; a += 0.24)
    build.box(0.05, 0.75, 0.05, whitePaint, MANOR_PORCH - half + a, top + 0.18, out);
  build.box(1.7, 2.5, 0.09, FARM_PLANKS, MANOR_PORCH, floor, wall - 0.05);
  build.box(0.04, 2.5, 0.05, foundationStone, MANOR_PORCH, floor, wall - 0.1);
  build.window('l', MANOR_PORCH, top + 0.1, 6, 1.3, wall, { ...MANOR_WINDOWS, crossBars: 3, sill: false });
  build.obstruct(MANOR_PORCH, wall - deep / 2 - 0.7, half + 0.3, deep / 2 + 0.9);
}

/** The white main house in two storeys. */
function addManorHouse() {
  const build = farmBuilder(FJUGSTAD.house);
  const { X, Z } = MANOR;
  addGabledHouse(build, MANOR, { walls: FARM_WHITE, roof: MANOR_TILES, over: 0.55, deep: 3 });
  for (const a of [9.4, -1.8, -13]) chimney(build, a, 0, MANOR.ridge - 0.7, 1.6, 0.9);
  for (const [low, high] of MANOR_STOREYS) {
    // from the southern corner: three windows, the porch, three more, and those of the new part
    addWindowRow(
      build,
      'l',
      [12.6, 9.9, 7.3 + 0.3, 1.2, -1.8, -4.3, -8, -10.9, -13.7],
      [low, high, 1.2],
      -Z,
      MANOR_WINDOWS,
    );
    addWindowRow(build, 'g', [-5.3, -2.6, 2.6, 5.3], [low, high, 1.2], X, MANOR_WINDOWS);
    addWindowRow(build, 'l', [12.6, 9, 5.4, 1.8, -1.8, -4.6], [low, high, 1.2], Z, MANOR_WINDOWS);
    addWindowRow(build, 'g', [2.6, 5.3], [low, high, 1.2], -X, MANOR_WINDOWS);
  }
  addWindowRow(build, 'g', [-5.3, -2.6], [MANOR_STOREYS[1][0], MANOR_STOREYS[1][1], 1.2], -X, MANOR_WINDOWS);
  for (const a of [-X, X]) addWindowRow(build, 'g', [-2.1, 2.1], [7.8, 9.2, 1.05], a, MANOR_WINDOWS);
  addPorch(build, -Z);
  build.finish();
}

/**
 * One of the low white wings with a flat roof.
 *
 * @param {number[]} place - middle in metres, and direction
 * @param {number[]} half - half the length and the width
 * @param {function(Object): void} details - draws doors and windows with the builder
 */
function addFlatWing(place, [X, Z], details) {
  const build = farmBuilder(place);
  build.box(2 * X + 0.06, 1.9, 2 * Z + 0.06, foundationStone, 0, -1.6, 0);
  wallBox(build, FARM_WHITE, -X, X, -Z, Z, 3);
  build.box(2 * X + 0.7, 0.28, 2 * Z + 0.7, whitePaint, 0, 3, 0);
  build.box(2 * X + 0.4, 0.06, 2 * Z + 0.4, FLAT_ROOF, 0, 3.27, 0);
  details(build);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/**
 * Builds the main house and its wings.
 */
export function buildFjugstad() {
  addManorHouse();
  addFlatWing(FJUGSTAD.westWing, [7, 3.6], (build) => {
    addWindowRow(build, 'l', [-4.6, 3.6], [1, 2.4, 1.5], 3.6, MANOR_WINDOWS);
    addWindowRow(build, 'l', [-4.4, -0.6, 3.4], [1, 2.4, 1.5], -3.6, MANOR_WINDOWS);
    addFarmDoor(build, 'l', -0.6, 3.6, [1, 2.1], FARM_PLANKS);
  });
  addFlatWing(FJUGSTAD.northWing, [2.9, 5.4], (build) => {
    addWindowRow(build, 'g', [-3.4, 0, 3.4], [0.6, 2.5, 2.2], 2.9, { ...MANOR_WINDOWS, columns: 3 });
    addWindowRow(build, 'g', [-3.2, 3.2], [0.6, 2.5, 1.7], -2.9, MANOR_WINDOWS);
    addFarmDoor(build, 'g', 0, -2.9, [1.2, 2.1], FARM_PLANKS);
  });
}
