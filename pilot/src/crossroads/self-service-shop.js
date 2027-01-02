/**
 * @file Ludv. Amundsen's new shop from 1961 (BORRE-288), built against the west gable of the old general store: a low
 * house with a flat roof, a deep canopy with the name, a shop window and an entrance to the forecourt.
 *
 * Tønsbergs Blad of 6 May 1961 gives the 162 square metres. Place and size are from the aerial photo of 18 May 1964.
 * The front and the heights follow the picture in Tønsbergs Blad of 2 March 1992, the day after the shop closed for
 * good. The sign may have been another in the 1960s. That the awning was red and white, the door of glass and the slabs
 * in front of slate is local knowledge. The walls to the west, north and east are assumed, except the low window by the
 * corner.
 */
import { signTexture } from '../core/building-parts.js';
import { createBuilder } from '../core/builder.js';
import { paint, standardMaterial } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { addFloor } from '../core/storeys.js';
import { DOOR_GLASS, STEP_STONE } from '../houses/street-shops.js';
import { storeNorth } from './facades.js';
import { buildShopInside } from './self-service-inside.js';
import { hangStripedAwning, laySlate } from './shop-awning.js';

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
  const top = SHOP_CANOPY.low + 0.1;
  for (const x of [west, east])
    build.face(SHOP_PLASTER, [x, 0, north], [x, 0, SHOP_FRONT], [x, top, SHOP_FRONT], [x, top, north]);
  build.face(SHOP_PLASTER, [west, 0, north], [east, 0, north], [east, top, north], [west, top, north]);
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
    map: signTexture('LUDV. AMUNDSEN', '#eceae2', '#3c4650', 1024, 160, '700 104px Arial,sans-serif'),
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
 * What hangs on the dark front and stands before it: the slate, the awning, signs, and the granite below.
 *
 * @param {Object} build - builder in the coordinates of the old store
 */
function dressShopFront(build) {
  const [west, east] = [SHOP_ROOF.west + SHOP_EAVES + 0.3, OLD_STORE_WALL.x];
  const wide = OLD_STORE_WALL.x - SHOP_ROOF.west;
  build.box(wide, 1.24, 1.75, STEP_STONE, SHOP_ROOF.west + wide / 2, -1.24, SHOP_FRONT + 0.87);
  laySlate(build, [west, east, SHOP_FRONT, SHOP_FRONT + 1.75], 0.055);
  hangStripedAwning(build, {
    from: -12.75,
    to: -7.15,
    stripes: 21,
    top: 2.92,
    low: 2.45,
    back: SHOP_FRONT + 0.1,
    out: SHOP_FRONT + 1.35,
  });
}

/** The floor is this much higher than in the old store, so that it stands on the ground, in metres. */
const FLOOR_LIFT = 0.32;

/** Builds the new shop beside the old one. */
export function buildSelfServiceShop() {
  if (!isStanding('BORRE-288')) return;
  const [x, y, angle] = storeNorth.box;
  const base = storeNorth.box[5] + FLOOR_LIFT;
  const build = createBuilder(x, y, base, angle);
  raiseShopWalls(build);
  layShopRoof(build);
  dressShopFront(build);
  const room = {
    west: SHOP_ROOF.west + SHOP_EAVES,
    east: SHOP_ROOF.east - SHOP_EAVES,
    front: SHOP_FRONT,
    back: SHOP_ROOF.north + SHOP_EAVES,
  };
  buildShopInside([x, y, base, angle], room, { wall: DARK_WOOD, frame: SHOP_FRAME });
  build.finish();
  const { west, east, north } = SHOP_ROOF;
  // the slate, for the visitor to stand on
  const [X, Z] = [(west + OLD_STORE_WALL.x) / 2, SHOP_FRONT + 0.875];
  addFloor({
    at: [x + Math.cos(angle) * X + Math.sin(angle) * Z, y + Math.sin(angle) * X - Math.cos(angle) * Z],
    angle,
    half: [(OLD_STORE_WALL.x - west) / 2, 0.875],
    heights: [base + 0.055, base + 0.055],
    along: 'x',
  });
  build.obstruct(
    (west + east) / 2,
    (SHOP_FRONT + north) / 2,
    (east - west) / 2,
    (SHOP_FRONT - north) / 2 + 0.1,
  );
  build.obstruct(west + SHOP_EAVES + 0.15, SHOP_FRONT + 0.67, 0.4, 0.8);
}
