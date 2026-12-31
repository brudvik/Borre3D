/**
 * @file T. Braathen's grocery at Røre (GRANLY-001), which opened on 1 October 1962 in the ground floor of a house by
 * Strømsveien, near Granly skole.
 *
 * The house of 1960, stained dark brown, is in Widerøe's colour photos of 19 July 1960. Its size in 1964, and the roof
 * that goes further down to the west, are from the aerial photo of 18 May 1964. The front to the road, the sign and the
 * canopy are assumed, after small shops of the time.
 */
import { chimney, signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { TOWN } from '../houses/town-records.js';
import { STEP_STONE } from '../houses/street-shops.js';
import {
  FRONT_SLAB,
  GOODS_SHED,
  SHOP_CEILING,
  WAY_IN,
  SHOP_HALF,
  SHOP_LEAN,
  SHOP_WINDOWS,
} from './granly-shop-plan.js';
import { furnishGranlyShop, granlyShopWalls } from './granly-shop-rooms.js';
import { layCrateYard } from './granly-shop-yard.js';

/** Dark stained boards, white frames, light sheets on the roof, the plinth, and the felt on the flat roof. */
const SHOP_SKIN = {
  boards: paint('#5a3a2b', { kind: 2, side: 2 }),
  white: paint('#efece2'),
  sheets: paint('#b4b1a8', { kind: 3, side: 2 }),
  plinth: paint('#c9c5ba', { kind: 5 }),
  felt: paint('#a3a29c'),
};

/** How far the shop floor is above the ground beside the house, on top of what every house gets. */
const SHOP_STEP = 0.22;

/** How far the walls go below the floor. */
const SHOP_DEEP = -1.4;

/** How much the roof falls for each metre. */
const SHOP_FALL = (SHOP_HALF.ridge - SHOP_HALF.eaves) / SHOP_HALF.wide;

/** Height of the underside of the roof at a distance from the ridge. */
const shopRoofAt = (Z) => SHOP_HALF.ridge - Math.abs(Z) * SHOP_FALL;

/**
 * The walls of the upper floor, those of the flat shed, and the plinth.
 *
 * @param {Object} build - builder in the coordinates of the shop
 */
function raiseShopSkin(build) {
  const { boards, plinth } = SHOP_SKIN;
  const { long, wide, eaves, ridge } = SHOP_HALF;
  const { x0, x1, out } = SHOP_LEAN;
  const wall = (...corners) => build.face(boards, ...corners);
  wall([-long, SHOP_CEILING, wide], [long, SHOP_CEILING, wide], [long, eaves, wide], [-long, eaves, wide]);
  wall([-long, SHOP_CEILING, -wide], [x0, SHOP_CEILING, -wide], [x0, eaves, -wide], [-long, eaves, -wide]);
  wall(
    [-long, SHOP_CEILING, wide],
    [-long, SHOP_CEILING, -wide],
    [-long, eaves, -wide],
    [-long, ridge, 0],
    [-long, eaves, wide],
  );
  const low = shopRoofAt(out);
  // the north gable, with the end of the western part
  wall(
    [long, SHOP_CEILING, wide],
    [long, SHOP_CEILING, out],
    [long, low, out],
    [long, ridge, 0],
    [long, eaves, wide],
  );
  wall([x0, SHOP_CEILING, -wide], [x0, SHOP_CEILING, out], [x0, low, out], [x0, eaves, -wide]);
  wall([x0, SHOP_CEILING, out], [x1, SHOP_CEILING, out], [x1, low, out], [x0, low, out]);
  const footing = (X0, X1, Z0, Z1) =>
    build.box(X1 - X0, -SHOP_DEEP, Z1 - Z0, plinth, (X0 + X1) / 2, SHOP_DEEP - 0.04, (Z0 + Z1) / 2);
  footing(-long + 0.03, long - 0.03, -wide + 0.03, wide - 0.03);
  footing(x0 + 0.03, x1 - 0.03, out + 0.03, -wide + 0.03);
  const shed = GOODS_SHED;
  const deep = shed.z1 - shed.z0;
  const [X, Z] = [(shed.x0 + shed.x1) / 2, (shed.z0 + shed.z1) / 2];
  build.box(shed.x1 - shed.x0, shed.high - SHOP_DEEP, deep, boards, X, SHOP_DEEP, Z);
  build.box(shed.x1 - shed.x0 + 0.3, 0.14, deep + 0.4, SHOP_SKIN.white, X + 0.15, shed.high, Z);
  build.box(shed.x1 - shed.x0 + 0.1, 0.05, deep + 0.2, SHOP_SKIN.felt, X + 0.15, shed.high + 0.12, Z);
}

/**
 * The roof, with the white boards along its edges and the chimney.
 *
 * @param {Object} build - builder in the coordinates of the shop
 */
function coverShop(build) {
  const { sheets, white } = SHOP_SKIN;
  const { long, wide } = SHOP_HALF;
  const { x0, out } = SHOP_LEAN;
  const [south, north, over] = [-long - 0.5, long + 0.4, 0.5];
  const slope = (from, to, edge) => {
    const low = shopRoofAt(edge) + 0.12;
    const top = SHOP_HALF.ridge + 0.12;
    build.face(sheets, [from, low, edge], [to, low, edge], [to, top, 0], [from, top, 0]);
    build.box(to - from, 0.18, 0.04, white, (from + to) / 2, low - 0.19, edge);
  };
  slope(south, north, wide + over);
  slope(south, x0 - 0.3, -wide - over);
  slope(x0 - 0.3, north, out - 0.4);
  const bargeboard = (X, edge) => {
    const run = Math.abs(edge);
    const tilt = Math.sign(edge) * Math.atan(SHOP_FALL);
    const y = (SHOP_HALF.ridge + shopRoofAt(edge)) / 2 - 0.1;
    build.box(0.05, 0.2, Math.hypot(run, run * SHOP_FALL) + 0.05, white, X, y, edge / 2, tilt);
  };
  for (const [X, edge] of [
    [south, wide + over],
    [south, -wide - over],
    [north, wide + over],
    [north, out - 0.4],
    [x0 - 0.3, out - 0.4],
  ])
    bargeboard(X, edge);
  chimney(build, 1.1, -1.2, SHOP_HALF.ridge - 0.9, 2, 0.75);
}

/**
 * The windows of the flat upstairs, and those of the store and the shed.
 *
 * @param {Object} build - builder in the coordinates of the shop
 */
function fitShopWindows(build) {
  const { long, wide } = SHOP_HALF;
  const frame = { trim: SHOP_SKIN.white };
  for (const [X, width] of [
    [-6.2, 1.35],
    [-2, 1.35],
    [2.4, 0.8],
    [3.9, 0.8],
  ])
    build.window('l', X, 3.05, 4.15, width, wide, { ...frame, columns: width > 1 ? 2 : 1 });
  for (const X of [-5.6, -2.4]) build.window('l', X, 3.1, 4.15, 1.2, -wide, frame);
  for (const Z of [-1.9, 1.9]) build.window('g', Z, 3.3, 4.6, 1.3, -long, frame);
  build.window('g', 0, 3.5, 4.7, 1.2, long, frame);
  // the shed: a small window to the north, and doors of boards where the goods came in
  build.window('g', -3, 1.2, 1.8, 1.1, GOODS_SHED.x1, frame);
  const doors = (GOODS_SHED.x0 + GOODS_SHED.x1) / 2 + 0.2;
  build.box(2, 2.1, 0.06, SHOP_SKIN.white, doors, -0.05, GOODS_SHED.z1 + 0.02);
  for (const e of [-1, 1])
    build.box(0.92, 2, 0.08, paint('#7b2c26', { kind: 1 }), doors + e * 0.47, -0.05, GOODS_SHED.z1 + 0.03);
  build.box(2.4, 1.1, 1, STEP_STONE, doors, -1.25, GOODS_SHED.z1 + 0.5);
}

/**
 * White frames in the shop windows, with thin bars between the panes.
 *
 * @param {Object} build - builder in the coordinates of the shop
 */
function frameShopWindows(build) {
  const { white } = SHOP_SKIN;
  const { long, wide } = SHOP_HALF;
  const frame = (side, [from, to, low, high], at) => {
    const bar = (width, height, u, y) =>
      side == 'l'
        ? build.box(width, height, 0.26, white, u, y, at - 0.1)
        : build.box(0.26, height, width, white, at + 0.1, y, u);
    const middle = (from + to) / 2;
    for (const y of [low - 0.09, high]) bar(to - from + 0.18, 0.09, middle, y);
    const panes = Math.round((to - from) / 1.4);
    for (let i = 0; i <= panes; i++) bar(0.08, high - low, from + ((to - from) * i) / panes, low);
  };
  for (const opening of SHOP_WINDOWS.east) frame('l', opening, wide);
  for (const opening of SHOP_WINDOWS.south) frame('g', opening, -long);
}

/**
 * The canopy over the front with the name of the shop, and the slab below it.
 *
 * @param {Object} build - builder in the coordinates of the shop
 */
function dressGranlyFront(build) {
  const { white, felt } = SHOP_SKIN;
  const { wide } = SHOP_HALF;
  const { x0, x1, z0, z1, top } = FRONT_SLAB;
  const [from, to, out] = [-8.2, 3, 1.25];
  const [X, long] = [(from + to) / 2, to - from];
  build.box(long, 0.08, out, white, X, 2.5, wide + out / 2);
  build.box(long - 0.1, 0.05, out - 0.06, felt, X, 2.86, wide + out / 2);
  build.box(long, 0.46, 0.05, white, X, 2.46, wide + out);
  for (const end of [from, to]) build.box(0.05, 0.46, out, white, end, 2.46, wide + out / 2);
  const letters = (text, width, at) => {
    const map = signTexture(text, '#efece2', '#8d2a22', 1024, 128, '700 96px Arial,sans-serif');
    build.add(
      new THREE.PlaneGeometry(width, width / 8),
      standardMaterial({ map }),
      at,
      2.69,
      wide + out + 0.03,
    );
  };
  letters('T. BRAATHEN', 3.4, -5.2);
  letters('KOLONIAL', 3.2, 0.6);
  build.box(x1 - x0, 1, z1 - z0, STEP_STONE, (x0 + x1) / 2, top - 1, (z0 + z1) / 2);
}

/**
 * Builds the shop, the rooms in it and its yard.
 */
export function buildGranlyShop() {
  const record = TOWN.find(({ id }) => id == 'GRANLY-001');
  if (!record) return;
  const [{ box, base }] = record.buildings;
  const [x, y, angle] = box;
  const place = [x, y, base + SHOP_STEP, angle];
  const colours = { panel: '#d9d3c2', paint: '#ebe6d6', trim: '#d2cbb8', door: '#efece2' };
  const look = {
    ...colours,
    dado: 0.9,
    height: SHOP_CEILING,
    wall: SHOP_SKIN.boards,
    frame: SHOP_SKIN.white,
  };
  const house = createOpenHouse('granly-shop', place, look, () => true);
  const { outer } = house;
  raiseShopSkin(outer);
  coverShop(outer);
  fitShopWindows(outer);
  house.walls(granlyShopWalls());
  frameShopWindows(outer);
  dressGranlyFront(outer);
  furnishGranlyShop(house);
  layCrateYard(house);
  const { x0, x1, z0, z1, top } = FRONT_SLAB;
  const half = [(x1 - x0) / 2, (z1 - z0) / 2 + 0.05];
  const heights = [place[2] + top, place[2] + top];
  addFloor({ at: house.toGround((x0 + x1) / 2, (z0 + z1) / 2), angle, half, heights, along: 'x' });
  const shed = GOODS_SHED;
  outer.obstruct(
    (shed.x0 + shed.x1) / 2,
    (shed.z0 + shed.z1) / 2,
    (shed.x1 - shed.x0) / 2 + 0.3,
    (shed.z1 - shed.z0) / 2 + 0.3,
  );
  // a doormat, so that one sees where the way in is
  outer.box(1.3, 0.03, 0.6, paint('#4c4438', { roughness: 1 }), WAY_IN.at, top, SHOP_HALF.wide + 0.5);
  house.finish();
}
