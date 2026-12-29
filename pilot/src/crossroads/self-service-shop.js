/**
 * @file Ludv. Amundsen's new shop from 1961 (BORRE-288), built against the west gable of the old general store: a low
 * house with a flat roof, a deep canopy with the name, a shop window and an entrance to the forecourt.
 *
 * Tønsbergs Blad of 6 May 1961 gives the 162 square metres. Place and size are from the aerial photo of 18 May 1964.
 * The front and the heights follow the picture in Tønsbergs Blad of 2 March 1992, the day after the shop closed for
 * good. The sign and the awning may have been others in the 1960s. The walls to the west, north and east are assumed,
 * except the low window by the corner.
 */
import { signTexture, wallBox } from '../core/building-parts.js';
import { createBuilder } from '../core/builder.js';
import { paint, standardMaterial } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { shopGlass } from '../houses/shop-display.js';
import { DOOR_GLASS, STEP_STONE } from '../houses/street-shops.js';
import { storeNorth } from './facades.js';

/** The roof in the coordinates of the old store: west and east edge, the edge of the canopy, and north edge. */
const SHOP_ROOF = { west: -13.4, east: -4.45, south: -3.8, north: -21.7 };

/** Where the canopy meets the old gable, and the middle of the gable's thickness to the north. */
const OLD_STORE_WALL = { x: -6.6, z: -4.7 };

/** Heights above the floor: the underside of the canopy, and the top of the boards around the roof. */
const SHOP_CANOPY = { low: 3.05, high: 4.1 };

/** The front stands back under the canopy. */
const SHOP_FRONT = -5.3;

/** The outer walls stand this far inside the edge of the roof. */
const SHOP_EAVES = 0.25;

/** Light plaster. */
const SHOP_PLASTER = paint('#d5d1c5', { kind: 5, side: 2 });

/** White boards around the roof, and the smooth white board that carries the name. */
const [SHOP_ROOF_BOARDS, NAME_BOARD] = [paint('#eceae2', { kind: 2 }), paint('#eceae2')];

/** Dark stained wood in the front, and white frames. */
const [DARK_WOOD, SHOP_FRAME] = [paint('#3a302a', { kind: 1 }), paint('#efede5')];

/** Roofing felt. */
const SHOP_FELT = paint('#a3a29c');

/** Two colours of canvas in the awning. */
const AWNING_CANVAS = ['#d9d3c0', '#8d8f8c'].map((colour) => paint(colour, { side: 2 }));

/**
 * Outer walls and foundation.
 *
 * @param {Object} build - builder in the coordinates of the old store
 */
function raiseShopWalls(build) {
  const [west, east, north] = [
    SHOP_ROOF.west + SHOP_EAVES,
    SHOP_ROOF.east - SHOP_EAVES,
    SHOP_ROOF.north + SHOP_EAVES,
  ];
  wallBox(build, SHOP_PLASTER, west, east, north, SHOP_FRONT, SHOP_CANOPY.low + 0.1);
  build.box(
    east - west,
    1.5,
    SHOP_FRONT - north,
    STEP_STONE,
    (west + east) / 2,
    -1.42,
    (north + SHOP_FRONT) / 2,
  );
  // the west wall runs on to the edge of the canopy, and carries its corner
  build.box(0.3, SHOP_CANOPY.low + 1.4, 1.35, SHOP_PLASTER, west + 0.15, -1.4, SHOP_FRONT + 0.67);
  const low = { trim: SHOP_FRAME, glass: DOOR_GLASS, columns: 3 };
  build.window('g', -7.4, 1.55, 2.25, 1.5, west, low);
  for (const z of [-11.5, -15.5, -19]) build.window('g', z, 1.55, 2.25, 1.5, west, low);
  for (const z of [-12, -17]) build.window('g', z, 1.55, 2.25, 1.5, east, low);
  // goods come in at the back
  const middle = (west + east) / 2;
  build.box(1.75, 2.25, 0.07, SHOP_FRAME, middle, 0.05, north - 0.02);
  build.box(1.55, 2.15, 0.09, DARK_WOOD, middle, 0.05, north - 0.03);
  build.box(2.2, 1.2, 1.1, STEP_STONE, middle, -1.15, north - 0.5);
}

/**
 * The flat roof with white boards around it, and the canopy over the entrance with the name.
 *
 * @param {Object} build - builder in the coordinates of the old store
 */
function layShopRoof(build) {
  const { west, east, south, north } = SHOP_ROOF;
  const { low, high } = SHOP_CANOPY;
  const tall = high - low;
  const [wide, deep] = [east - west, OLD_STORE_WALL.z - north];
  const canopy = OLD_STORE_WALL.x - west;
  build.box(wide - 0.1, 0.12, deep, SHOP_FELT, (west + east) / 2, high - 0.2, OLD_STORE_WALL.z - deep / 2);
  build.box(canopy - 0.1, 0.12, OLD_STORE_WALL.z - south, SHOP_FELT, west + canopy / 2, high - 0.2, -4.25);
  build.box(wide - 0.1, 0.06, deep, NAME_BOARD, (west + east) / 2, low, OLD_STORE_WALL.z - deep / 2);
  build.box(canopy - 0.1, 0.06, OLD_STORE_WALL.z - south, NAME_BOARD, west + canopy / 2, low, -4.25);
  build.box(0.08, tall, south - north, SHOP_ROOF_BOARDS, west, low, (south + north) / 2);
  build.box(0.08, tall, deep, SHOP_ROOF_BOARDS, east, low, OLD_STORE_WALL.z - deep / 2);
  build.box(wide, tall, 0.08, SHOP_ROOF_BOARDS, (west + east) / 2, low, north);
  build.box(canopy, tall, 0.08, NAME_BOARD, west + canopy / 2, low, south);
  build.box(canopy + 0.06, 0.05, 0.14, DARK_WOOD, west + canopy / 2, high, south);
  const name = standardMaterial({
    map: signTexture('LUDV. AMUNDSEN', '#eceae2', '#7d8388', 1024, 160, '700 104px Arial,sans-serif'),
  });
  build.add(
    new THREE.PlaneGeometry(5.6, 0.875),
    name,
    west + canopy / 2 + 0.15,
    (low + high) / 2,
    south + 0.05,
  );
}

/**
 * The front under the canopy, from the west: the shop window, the door with windows beside it, and the dark wood where
 * the posters hung.
 *
 * @param {Object} build - builder in the coordinates of the old store
 */
function dressShopFront(build) {
  const [west, east] = [SHOP_ROOF.west + SHOP_EAVES + 0.3, OLD_STORE_WALL.x];
  const panel = (x0, x1, low, high, material, out) =>
    build.box(x1 - x0, high - low, 0.06, material, (x0 + x1) / 2, low, SHOP_FRONT + out);
  panel(west, east, 0, SHOP_CANOPY.low, DARK_WOOD, 0.03);
  panel(-12.7, -10.55, 0.42, 2.62, SHOP_FRAME, 0.07);
  panel(-12.6, -10.65, 0.52, 2.52, shopGlass('food'), 0.09);
  panel(-10.3, -9.2, 0.1, 2.35, SHOP_FRAME, 0.06);
  panel(-10.22, -9.28, 0.14, 2.28, DOOR_GLASS, 0.08);
  panel(-9.37, -9.32, 0.95, 1.3, SHOP_FRAME, 0.12);
  panel(-9.05, -8.1, 0.75, 2.35, SHOP_FRAME, 0.06);
  panel(-8.97, -8.18, 0.83, 2.28, shopGlass('food'), 0.08);
  // the step along the whole front
  const wide = OLD_STORE_WALL.x - SHOP_ROOF.west;
  build.box(wide, 1.3, 1.75, STEP_STONE, SHOP_ROOF.west + wide / 2, -1.24, SHOP_FRONT + 0.87);
}

/**
 * The striped awning over the shop window and the door.
 *
 * @param {Object} build - builder in the coordinates of the old store
 */
function hangShopAwning(build) {
  const [from, to, stripes] = [-12.75, -8.6, 14];
  const [top, low, back, out] = [2.98, 2.5, SHOP_FRONT + 0.1, SHOP_FRONT + 1.3];
  for (let i = 0; i < stripes; i++) {
    const [a, b] = [i, i + 1].map((k) => from + ((to - from) * k) / stripes);
    const cloth = AWNING_CANVAS[i % 2];
    build.face(cloth, [a, low, out], [b, low, out], [b, top, back], [a, top, back]);
    build.face(cloth, [a, low - 0.2, out], [b, low - 0.2, out], [b, low, out], [a, low, out]);
  }
}

/** Builds the new shop on the floor level of the old one. */
export function buildSelfServiceShop() {
  if (!isStanding('BORRE-288')) return;
  const [x, y, angle, , , base] = storeNorth.box;
  const build = createBuilder(x, y, base, angle);
  raiseShopWalls(build);
  layShopRoof(build);
  dressShopFront(build);
  hangShopAwning(build);
  build.finish();
  const { west, east, north } = SHOP_ROOF;
  build.obstruct(
    (west + east) / 2,
    (SHOP_FRONT + north) / 2,
    (east - west) / 2,
    (SHOP_FRONT - north) / 2 + 0.1,
  );
  build.obstruct(west + SHOP_EAVES + 0.15, SHOP_FRONT + 0.67, 0.4, 0.8);
}
