/**
 * @file Kronstad, Raveien 10 (BORRE-009): the shop of Borre Elektriske, with a flat above it.
 *
 * The front is measured in the picture from about 1940 in Borreminne 2018, p. 173, and in the one from about 1958 in
 * the Facebook group "Du vet du kommer fra Borre". The gable to the north is from an undated photo from the lane. The
 * depth and the slope of the roof are the same in that photo, in the aerial photos of 1960 and of 18 May 1964, and in
 * the laser heights of today. The other sides are from the photo of 1960, and from the one of about 1964, which also
 * shows the pale balcony. Heights are above the floor of the shop.
 */
import { paint } from '../core/materials.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { KRONSTAD_CONCRETE, KRONSTAD_HALF, KRONSTAD_PLASTER } from './kronstad-parts.js';
import { dressLaneGable } from './kronstad-lane.js';
import { buildKronstadRear } from './kronstad-rear.js';
import { buildKronstadShop } from './kronstad-shop.js';
import { furnishKronstadYard } from './kronstad-yard.js';

/** The floor of the shop is this much higher than the height in buildings.json, in metres. */
const KRONSTAD_FLOOR = 0.78;

/** The upper floor reaches this far out over the shop, towards the road and beside the gables. */
const UPPER_OUT = { road: 0.25, gable: 0.05 };

/** Heights: the lower edge of the red boards, the ridge, and how much the roof falls for each metre. */
const KRONSTAD_HEIGHTS = { upper: 3.01, ridge: 8.37, slope: 0.475 };

/** Red boards, white woodwork, and dark stained wood around the shop windows. */
const [RED_BOARDS, WHITE_WOOD, SHOP_WOOD] = [
  paint('#7a2c2f', { kind: 1, side: 2 }),
  paint('#f1efe6'),
  paint('#3b2f28', { kind: 1 }),
];

/** Grey tiles, and zinc. */
const [KRONSTAD_TILES, KRONSTAD_ZINC] = [paint('#696765', { kind: 3, side: 2 }), paint('#8d9194')];

/** Middle of the windows of the flat towards the road. Three pictures agree within 15 cm. */
const ROAD_WINDOWS = [5.14, 2.59, 0.04, -2.51, -5.06];

/** Colours inside the shop, which are assumed. */
const KRONSTAD_LOOK = {
  panel: '#d9d3c1',
  paint: '#e8e2d0',
  trim: '#d8d1bd',
  door: '#4a3427',
  dado: 0,
  height: 2.72,
};

/**
 * The red storey: walls that stand out over the shop, the ends of the joists below them, and the windows of the flat.
 *
 * @param {Object} build - builder of the house
 */
function raiseUpperFloor(build) {
  const { long, wide } = KRONSTAD_HALF;
  const { upper, ridge, slope } = KRONSTAD_HEIGHTS;
  const [road, sea, end] = [-wide - UPPER_OUT.road, wide + 0.02, long + UPPER_OUT.gable];
  const top = (Z) => ridge - slope * Math.abs(Z);
  for (const Z of [road, sea])
    build.face(RED_BOARDS, [-end, upper, Z], [end, upper, Z], [end, top(Z), Z], [-end, top(Z), Z]);
  for (const X of [-end, end])
    build.face(
      RED_BOARDS,
      [X, upper, road],
      [X, upper, sea],
      [X, top(sea), sea],
      [X, ridge, 0],
      [X, top(road), road],
    );
  build.box(2 * end - 0.04, 0.05, sea - road - 0.04, WHITE_WOOD, 0, upper + 0.02, (sea + road) / 2);
  for (let X = -end + 0.3; X < end; X += 0.6)
    build.box(0.1, 0.1, 0.2, WHITE_WOOD, X, upper - 0.08, -wide - 0.12);
  for (const X of ROAD_WINDOWS)
    build.window('l', X, 3.99, 5.32, 1.1, road, { trim: WHITE_WOOD, sill: false });
  // the gable to the south: one window by the road, and a wide one in the corner by the sea
  build.window('g', -3.2, 3.97, 5.25, 0.88, -end, { trim: WHITE_WOOD });
  build.window('g', 2.95, 3.97, 5.22, 1.62, -end, { trim: WHITE_WOOD, columns: 3 });
  // the gable to the north has one low and wide window, high up
  build.window('g', 0.95, 4.77, 5.35, 1.2, end, { trim: WHITE_WOOD, columns: 2 });
}

/**
 * The roof with its gutters, chimneys, vent and hatch.
 *
 * @param {Object} build - builder of the house
 */
function layKronstadRoof(build) {
  const { ridge, slope } = KRONSTAD_HEIGHTS;
  const { long, wide } = KRONSTAD_HALF;
  const [over, out] = [0.62, 0.42];
  const eaves = ridge - slope * wide;
  const edge = eaves - over * slope;
  build.gableRoof(KRONSTAD_TILES, -long, long, 0, wide, eaves, ridge, over, out);
  build.gableRoof(WHITE_WOOD, -long, long, 0, wide, eaves - 0.09, ridge - 0.09, over - 0.02, out - 0.02);
  build.box(2 * (long + out), 0.09, 0.24, KRONSTAD_TILES, 0, ridge + 0.05, 0);
  for (const e of [-1, 1]) {
    build.bargeboards(WHITE_WOOD, e * (long + out), 0, wide, eaves + 0.06, ridge + 0.06, over);
    build.box(2 * (long + out), 0.15, 0.04, WHITE_WOOD, 0, edge - 0.04, e * (wide + over));
    build.box(2 * (long + out), 0.09, 0.11, KRONSTAD_ZINC, 0, edge + 0.02, e * (wide + over + 0.07));
  }
  const pale = paint('#cbc6b9', { kind: 5 });
  build.box(1.05, 1.5, 0.62, pale, 6.3, ridge - 0.4, 0);
  build.box(1.15, 0.1, 0.72, pale, 6.3, ridge + 1.1, 0);
  build.box(0.36, 1.1, 0.36, WHITE_WOOD, 0.3, ridge - 0.8, -1.2);
  build.box(0.42, 0.06, 0.42, WHITE_WOOD, 0.3, ridge + 0.3, -1.2);
  // the chimney to the south is dark, with a slab on four short legs
  const soot = paint('#5e5852', { kind: 5 });
  build.box(0.58, 1.05, 0.58, soot, -6.4, ridge - 0.4, 0);
  for (const e of [-1, 1])
    for (const f of [-1, 1]) build.box(0.13, 0.24, 0.13, soot, -6.4 + e * 0.22, ridge + 0.65, f * 0.22);
  build.box(0.7, 0.07, 0.7, soot, -6.4, ridge + 0.89, 0);
  // a hatch in the roof towards the sea, for the sweep
  build.box(0.62, 0.09, 0.7, KRONSTAD_ZINC, 0.2, ridge - 0.95 * slope + 0.1, 0.95, Math.atan(slope));
}

/**
 * Pipes from the gutters to the ground.
 *
 * @param {Object} build - builder of the house
 */
function hangDownpipes(build) {
  const { wide } = KRONSTAD_HALF;
  const { upper, ridge, slope } = KRONSTAD_HEIGHTS;
  const top = ridge - slope * (wide + 0.62);
  const red = -wide - UPPER_OUT.road - 0.05;
  for (const X of [4.49, -4.3]) {
    build.box(0.08, top - upper, 0.08, KRONSTAD_ZINC, X, upper, red);
    // in under the red storey, and down along the wall of the shop
    build.box(0.08, 0.08, 0.36, KRONSTAD_ZINC, X, upper - 0.12, red + 0.1, -0.5);
    build.box(0.08, upper + 0.35, 0.08, KRONSTAD_ZINC, X, -0.42, -wide - 0.1);
  }
  for (const X of [-6.75, 6.75])
    build.box(0.08, top + 1.4, 0.08, KRONSTAD_ZINC, X, -1.4, KRONSTAD_HALF.wide + 0.09);
}

/**
 * Builds the house, with what is seen through the windows of the shop, and the yard around it.
 */
export function buildKronstad() {
  const [x, y, angle, , , base] = DATA.buildings.find(({ name }) => name == 'toetasjes').box;
  const place = [x, y, base + KRONSTAD_FLOOR, angle];
  const materials = { wall: KRONSTAD_PLASTER, frame: SHOP_WOOD };
  const house = createOpenHouse('kronstad', place, { ...KRONSTAD_LOOK, ...materials }, () => false);
  // nobody can go in, but there is light in the windows of the shop in the evening
  house.lampsAreLit = () => true;
  const { outer } = house;
  const { long, wide } = KRONSTAD_HALF;
  outer.box(2 * long + 0.05, 1.7, 2 * wide + 0.05, KRONSTAD_CONCRETE, 0, -1.76, 0);
  raiseUpperFloor(outer);
  layKronstadRoof(outer);
  hangDownpipes(outer);
  buildKronstadShop(house);
  buildKronstadRear(outer, WHITE_WOOD);
  dressLaneGable(outer);
  furnishKronstadYard();
  house.finish();
}
