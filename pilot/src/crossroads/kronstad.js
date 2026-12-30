/**
 * @file Kronstad, Raveien 10 (BORRE-009): the shop of Borre Elektriske, with a flat above it.
 *
 * The front is measured in the picture from about 1940 in Borreminne 2018, p. 173, and in the one from about 1958 in
 * the Facebook group "Du vet du kommer fra Borre". The other sides and the heights are from the aerial photo of 1960,
 * and from the one of about 1964, which also shows the pale balcony. Heights are above the floor of the shop.
 */
import { chimney } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { KRONSTAD_CONCRETE, KRONSTAD_HALF, KRONSTAD_PLASTER } from './kronstad-parts.js';
import { buildKronstadRear } from './kronstad-rear.js';
import { buildKronstadShop } from './kronstad-shop.js';
import { furnishKronstadYard } from './kronstad-yard.js';

/** The floor of the shop is this much higher than the height in buildings.json, in metres. */
const KRONSTAD_FLOOR = 0.78;

/** The upper floor reaches this far out over the shop, towards the road and beside the gables. */
const UPPER_OUT = { road: 0.25, gable: 0.05 };

/** Heights: the lower edge of the red boards, the ridge, and how much the roof falls for each metre. */
const KRONSTAD_HEIGHTS = { upper: 3.01, ridge: 8.42, slope: 0.706 };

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
  build.window('g', -2.17, 3.97, 5.25, 0.88, -end, { trim: WHITE_WOOD });
  build.window('g', 2.55, 3.97, 5.22, 1.62, -end, { trim: WHITE_WOOD, columns: 3 });
  build.window('g', 0.69, 3.97, 5.05, 0.85, end, { trim: WHITE_WOOD });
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
  chimney(build, -6.35, 0, ridge - 0.4, 1.45, 0.55, pale);
  build.box(0.95, 1.05, 0.62, pale, 5.75, ridge - 0.4, 0);
  build.box(1.05, 0.1, 0.72, pale, 5.75, ridge + 0.65, 0);
  build.box(0.34, 0.95, 0.34, WHITE_WOOD, -0.4, ridge - 0.55, -0.45);
  build.box(0.4, 0.06, 0.4, WHITE_WOOD, -0.4, ridge + 0.4, -0.45);
  // a hatch in the roof towards the sea, for the sweep
  build.box(0.62, 0.09, 0.7, KRONSTAD_ZINC, 4.4, ridge - 1.15 * slope + 0.1, 1.15, Math.atan(slope));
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
  furnishKronstadYard();
  house.finish();
}
