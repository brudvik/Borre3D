/**
 * @file Harald Wivestad's shop, Kirkebakken 20D (BORRE-066).
 *
 * The front is measured in a picture of a 17 May procession in the Facebook group "Du vet du kommer fra Borre". The
 * gable to the east, the roof and the back are from the two aerial photos of 1960. The place is from the aerial photo
 * of 18 May 1964 and the map of today. Windows that no picture shows are left out.
 */
import { chimney } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { buildWivestadBack } from './wivestad-back.js';
import { buildWivestadFront } from './wivestad-front.js';
import { furnishWivestad } from './wivestad-inside.js';
import {
  ROAD_GABLE,
  WIVESTAD_BOARDS,
  WIVESTAD_HALF,
  WIVESTAD_HEIGHTS,
  WIVESTAD_STONE,
  WIVESTAD_TRIM,
} from './wivestad-parts.js';

/** The floor is this much higher than the height in buildings.json, in metres. */
const WIVESTAD_FLOOR = 0.53;

/** How far the roof reaches out over the long walls and over the gables. */
const [EAVES_OUT, GABLE_OUT] = [0.5, 0.5];

/** Tiles that look grey from the air, and zinc. */
const [WIVESTAD_TILES, WIVESTAD_ZINC] = [paint('#86807a', { kind: 3, side: 2 }), paint('#c9c9c2')];

/** The boards under the eaves, which are seen from below. */
const WIVESTAD_SOFFIT = paint('#e4e1d6', { side: 2 });

/** Colours inside the shop, which are assumed. */
const WIVESTAD_LOOK = {
  panel: '#d5cdb8',
  paint: '#e6dfca',
  trim: '#d6cfba',
  door: '#5a4030',
  dado: 0,
  height: WIVESTAD_HEIGHTS.ceiling,
};

/** How much the main roof falls for each metre. */
const mainSlope = (WIVESTAD_HEIGHTS.ridge - WIVESTAD_HEIGHTS.eaves) / WIVESTAD_HALF.wide;

/** Height of the main roof at a distance from its ridge. */
const roofAt = (Z) => WIVESTAD_HEIGHTS.ridge - mainSlope * Math.abs(Z);

/** How far from the main ridge the roof has this height. */
const reachAt = (y) => (WIVESTAD_HEIGHTS.ridge - y) / mainSlope;

/**
 * The walls above the shop: the strips up to the eaves, and the two gables.
 *
 * @param {Object} build - builder of the house
 */
function raiseUpperWalls(build) {
  const { long, wide } = WIVESTAD_HALF;
  const { ceiling, eaves, ridge } = WIVESTAD_HEIGHTS;
  for (const Z of [-wide, wide])
    build.face(WIVESTAD_BOARDS, [-long, ceiling, Z], [long, ceiling, Z], [long, eaves, Z], [-long, eaves, Z]);
  for (const X of [-long, long])
    build.face(
      WIVESTAD_BOARDS,
      [X, ceiling, -wide],
      [X, ceiling, wide],
      [X, eaves, wide],
      [X, ridge, 0],
      [X, eaves, -wide],
    );
  for (const X of [-long, long])
    for (const Z of [-wide, wide]) {
      build.box(0.05, eaves + 0.1, 0.15, WIVESTAD_TRIM, X, -0.1, Z - Math.sign(Z) * 0.06);
      build.box(0.15, eaves + 0.1, 0.05, WIVESTAD_TRIM, X - Math.sign(X) * 0.06, -0.1, Z);
    }
}

/**
 * The main roof. Towards the road it is open below the roof of the gable, where the eaves stop at its walls.
 *
 * @param {Object} build - builder of the house
 */
function layMainRoof(build) {
  const { long, wide } = WIVESTAD_HALF;
  const { middle, half } = ROAD_GABLE;
  const [end, edge] = [long + GABLE_OUT, wide + EAVES_OUT];
  const slab = (x0, x1, z0, z1) => {
    for (const [mat, lift] of [
      [WIVESTAD_TILES, 0.1],
      [WIVESTAD_SOFFIT, 0.01],
    ])
      build.face(
        mat,
        [x0, roofAt(z1) + lift, z1],
        [x1, roofAt(z1) + lift, z1],
        [x1, roofAt(z0) + lift, z0],
        [x0, roofAt(z0) + lift, z0],
      );
  };
  slab(-end, end, 0, edge);
  slab(-end, end, 0, -wide);
  const low = roofAt(edge);
  for (const [x0, x1, side] of [
    [-end, end, 1],
    [-end, middle - half, -1],
    [middle + half, end, -1],
  ]) {
    if (side < 0) slab(x0, x1, -wide, -edge);
    build.box(x1 - x0, 0.14, 0.035, WIVESTAD_TRIM, (x0 + x1) / 2, low - 0.05, side * edge);
    build.box(x1 - x0, 0.09, 0.11, WIVESTAD_ZINC, (x0 + x1) / 2, low + 0.02, side * (edge + 0.07));
  }
  build.box(2 * end, 0.09, 0.24, WIVESTAD_TILES, 0, WIVESTAD_HEIGHTS.ridge + 0.05, 0);
  for (const e of [-1, 1])
    build.bargeboards(WIVESTAD_TRIM, e * end, 0, wide, roofAt(wide) + 0.08, roofAt(0) + 0.08, EAVES_OUT);
}

/**
 * The gable towards the road, with its own roof, wide eaves and crossed boards.
 *
 * @param {Object} build - builder of the house
 */
function raiseRoadGable(build) {
  const { middle, half, ridge, slope, over, out } = ROAD_GABLE;
  const front = -WIVESTAD_HALF.wide - 0.01;
  const [wallTop, edgeX] = [ridge - half * slope, half + over];
  const edge = ridge - edgeX * slope;
  const low = WIVESTAD_HEIGHTS.eaves - 0.1;
  build.face(
    WIVESTAD_BOARDS,
    [middle - half, low, front],
    [middle + half, low, front],
    [middle + half, wallTop, front],
    [middle, ridge, front],
    [middle - half, wallTop, front],
  );
  for (const e of [-1, 1]) {
    const [X, farX] = [middle + e * half, middle + e * edgeX];
    build.face(WIVESTAD_BOARDS, [X, low, front], [X, wallTop, front], [X, wallTop, -reachAt(wallTop)]);
    for (const [mat, lift] of [
      [WIVESTAD_TILES, 0.1],
      [WIVESTAD_SOFFIT, 0.01],
    ])
      build.face(
        mat,
        [farX, edge + lift, front - out],
        [middle, ridge + lift, front - out],
        [middle, ridge + lift, 0],
        [farX, edge + lift, -reachAt(edge) + 0.1],
      );
    const deep = -front + out - reachAt(edge);
    build.box(0.09, 0.09, deep, WIVESTAD_ZINC, farX + e * 0.05, edge, front - out + deep / 2);
    // the bargeboard, and one of the two boards that cross each other below the ridge
    const long = Math.hypot(edgeX, edgeX * slope);
    const tilt = -e * Math.atan(slope);
    const at = [middle + (e * edgeX) / 2, (ridge + edge) / 2 - 0.1, front - out - 0.02];
    build.box(long + 0.08, 0.24, 0.06, WIVESTAD_TRIM, ...at, 0, 0, tilt);
    build.box(long + 0.08, 0.07, 0.09, WIVESTAD_TRIM, at[0], at[1] + 0.2, at[2] - 0.02, 0, 0, tilt);
    build.box(2.58, 0.1, 0.05, WIVESTAD_TRIM, middle - e * 0.62, 6.02, front - out + 0.05, 0, 0, e * 0.4);
  }
  build.box(0.2, 0.09, -front + out, WIVESTAD_TILES, middle, ridge + 0.06, (front - out) / 2);
}

/**
 * The windows that the pictures show upstairs, in the gable to the east and to the west of the shop.
 *
 * @param {Object} build - builder of the house
 */
function fitWindows(build) {
  const { long, wide } = WIVESTAD_HALF;
  const white = { trim: WIVESTAD_TRIM };
  /** A board over the window, as on all windows here. */
  const cover = (side, at, y, wide_, pos) => {
    const [w, d] = side == 'l' ? [wide_, 0.13] : [0.13, wide_];
    build.box(w, 0.05, d, WIVESTAD_TRIM, side == 'l' ? at : pos, y, side == 'l' ? pos : at);
  };
  const front = -wide - 0.02;
  build.window('l', ROAD_GABLE.middle + 0.05, 3.5, 4.88, 1.38, front, { ...white, columns: 3, crossBars: 1 });
  cover('l', ROAD_GABLE.middle + 0.05, 5.15, 1.95, front - 0.04);
  build.window('l', -3.05, 0.76, 2.18, 1.5, -wide, { ...white, columns: 3, crossBars: 1 });
  cover('l', -3.05, 2.42, 1.95, -wide - 0.05);
  for (const [Z, y0, y1, w, columns] of [
    [0.19, 3.55, 4.98, 0.86, 2],
    [2.75, 3.55, 4.32, 0.34, 1],
    [-2.38, 3.55, 4.32, 0.34, 1],
    [2.1, 0.81, 2.32, 0.84, 2],
    [-1.7, 0.81, 2.26, 0.84, 2],
  ]) {
    build.window('g', Z, y0, y1, w, long, { ...white, columns, crossBars: columns > 1 ? 1 : 0 });
    cover('g', Z, y1 + 0.2, w + 0.45, long + 0.05);
  }
}

/**
 * Builds the shop, what one sees through its windows, and the building in the yard.
 */
export function buildWivestad() {
  const [x, y, angle, , , base] = DATA.buildings.find(({ name }) => name == 'graatt').box;
  const materials = { wall: WIVESTAD_BOARDS, frame: WIVESTAD_TRIM };
  const place = [x, y, base + WIVESTAD_FLOOR, angle];
  const house = createOpenHouse('wivestad', place, { ...WIVESTAD_LOOK, ...materials }, () => false);
  // nobody can go in, but there is light in the windows of the shop in the evening
  house.lampsAreLit = () => true;
  const { outer } = house;
  const { long, wide } = WIVESTAD_HALF;
  outer.box(2 * long + 0.06, 1.7, 2 * wide + 0.06, WIVESTAD_STONE, 0, -1.8, 0);
  raiseUpperWalls(outer);
  layMainRoof(outer);
  raiseRoadGable(outer);
  fitWindows(outer);
  const soot = paint('#54423d', { kind: 6 });
  chimney(outer, 2.16, 0.35, 6.4, 1.5, 0.8, soot);
  chimney(outer, -1.68, 0.3, 6.4, 1.4, 0.86, soot);
  buildWivestadFront(house);
  furnishWivestad(house);
  buildWivestadBack(outer);
  house.finish();
}
