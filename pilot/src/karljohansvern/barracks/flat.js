/**
 * @file The flat in barracks C that the visitor can enter, KARLJOHANSVERN-005: the walls, the floors and the loft. The
 * plan is in `flat-plan.js`, and the furniture in `flat-rooms.js`.
 */
import { clearGlass } from '../../core/clear-glass.js';
import { indoorPaint } from '../../core/indoor-light.js';
import { layFloorAndCeiling } from '../../indoors/furniture.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { manorFloor } from '../../semb/manor-pictures.js';
import { BARRACK_HEIGHTS, BARRACK_SIDES } from './barracks-plan.js';
import {
  FLAT_FLIGHTS,
  FLAT_HALL,
  FLAT_LEVELS,
  FLAT_ROOMS,
  FLAT_STAIRS,
  FLAT_WALLS,
  OPEN_LOFT,
  LOFT_ROOM,
} from './flat-plan.js';
import { furnishFlat, furnishLoft } from './flat-rooms.js';
import { buildFlatStairs } from './flat-stairs.js';

/** Colours inside, which are assumed. */
const FLAT_COLOURS = { panel: '#a9b3a0', paint: '#dcd8c6', trim: '#e6e1d1', door: '#d8d2be', dado: 1.15 };

/** Metres from the tiles to the boards under them. */
const BOARDS_UNDER = 0.12;

/** Where the visitor must bend too low, on both sides of the loft. */
const LOW_ROOF = { yard: -2.95, street: 5.8 };

/**
 * The height of the boards under the roof.
 *
 * @param {number} Z - across the house
 */
function roofBoards(Z) {
  const { yard, street } = BARRACK_SIDES;
  const { eaves, ridge } = BARRACK_HEIGHTS;
  const middle = (yard + street) / 2;
  return ridge - BOARDS_UNDER - (Math.abs(Z - middle) * (ridge - eaves)) / (street - middle);
}

/**
 * The loft under the roof: boards, the fire wall, the chimney and the floor around the stairs.
 *
 * @param {Object} house - the storey
 */
function buildLoft(house) {
  const { west, east, yard, street } = OPEN_LOFT;
  const { inner } = house;
  const boards = indoorPaint(house.name, '#6b5844', { side: 2, kind: 1, roughness: 1 });
  const plaster = indoorPaint(house.name, '#a39c8d', { side: 2, roughness: 1 });
  const middle = (BARRACK_SIDES.yard + BARRACK_SIDES.street) / 2;
  const top = roofBoards(middle);
  const [low, high] = [roofBoards(yard), roofBoards(street)];
  // the end of the house has a slope of its own
  const turn = BARRACK_SIDES.half - 6.4;
  const last = (Z) => turn + ((top - roofBoards(Z)) / (top - low)) * (32.6 - turn);
  const end = [last(yard), low, yard];
  // the corner towards the street is cut off
  const corner = [
    [BARRACK_SIDES.half - BARRACK_SIDES.cut - 0.4, high, street],
    [last(street), high, BARRACK_SIDES.street - BARRACK_SIDES.cut - 0.1],
  ];
  const peak = [turn, top, middle];
  inner.face(boards, [west, low, yard], end, peak, [west, top, middle]);
  inner.face(boards, corner[0], [west, high, street], [west, top, middle], peak);
  inner.face(boards, end, corner[1], peak);
  inner.face(boards, corner[1], corner[0], peak);
  const { loft } = FLAT_LEVELS;
  // boards that close the low gap between the floor and the roof
  const foot = loft - 0.2;
  const edge = [[west, low, yard], end, corner[1], corner[0], [west, high, street]];
  for (let i = 1; i < edge.length; i++) {
    const [a, b] = [edge[i - 1], edge[i]];
    inner.face(boards, [a[0], foot, a[2]], [b[0], foot, b[2]], b, a);
  }
  inner.face(plaster, [west, loft, yard], [west, loft, street], [west, high, street], [west, low, yard]);
  inner.face(plaster, [west, low, yard], [west, high, street], [west, top, middle]);
  const beam = indoorPaint(house.name, '#57452f', { roughness: 0.95 });
  for (let X = west + 1.4; X < turn; X += 1.75)
    for (const e of [-1, 1]) {
      const long = Math.hypot(street - middle, top - high);
      const Z = middle + (e * (street - middle)) / 2;
      const tilt = e * Math.atan2(top - high, street - middle);
      if (X > LOFT_ROOM.west - 0.2 && X < LOFT_ROOM.east + 0.2 && e < 0) continue;
      inner.box(0.12, 0.16, long, beam, X, (top + high) / 2 - 0.17, Z, tilt);
    }
  const brick = indoorPaint(house.name, '#80584a', { kind: 6, roughness: 1 });
  inner.box(1.5, top - loft + 0.1, 0.9, brick, FLAT_HALL.east, loft, middle + 0.05);
  house.block(FLAT_HALL.east, middle + 0.05, 0.85, 0.55, loft);
  for (const Z of [LOW_ROOF.yard - 1, LOW_ROOF.street + 1]) house.block((west + east) / 2, Z, 9, 1, loft);
  house.block(west, middle, 0.3, 6, loft);
  house.block(east - 0.6, middle, 0.3, 6, loft);
}

/**
 * Lays the floors, with a hole for the stairs from below.
 *
 * @param {Object} house - the storey
 * @param {number[]} area - X0, X1, Z0 and Z1
 * @param {number} foot - Z where the hole begins
 * @param {{map: ?THREE.Texture}} look - the boards
 */
function layAroundStairs(house, [X0, X1, Z0, Z1], foot, look) {
  const { west, east, back } = FLAT_HALL;
  for (const part of [
    [X0, west, Z0, Z1],
    [west, east, Z0, foot],
    [west, east, back, Z1],
    [east, X1, Z0, Z1],
  ]) {
    if (part[1] - part[0] < 0.1 || part[3] - part[2] < 0.1) continue;
    layFloorAndCeiling(house, part, look);
    house.floor(...part, house.look.floor);
    const slab = indoorPaint(house.name, '#e4dfd0');
    const [X, Z] = [(part[0] + part[1]) / 2, (part[2] + part[3]) / 2];
    house.inner.box(part[1] - part[0], 0.1, part[3] - part[2], slab, X, house.look.floor - 0.17, Z);
  }
}

/**
 * The low room in the wing, with a ceiling that follows the roof.
 *
 * @param {Object} house - the first floor
 */
function buildClosetRoom(house) {
  const { upper } = FLAT_LEVELS;
  const white = indoorPaint(house.name, '#e6e2d4', { side: 2 });
  const tile = indoorPaint(house.name, '#8d9a94', { roughness: 0.6 });
  house.inner.box(3.9, 0.1, 1.8, tile, 20.9, upper - 0.1, -5.75);
  house.floor(20.95, 22.8, -6.5, -4.4, upper);
  const [low, high] = [6.02, 7.4];
  house.inner.face(white, [20.95, low, -6.6], [22.85, low, -6.6], [22.85, high, -4.85], [20.95, high, -4.85]);
  for (const X of [21, 22.75])
    house.inner.face(white, [X, low, -6.6], [X, low, -4.85], [X, high, -4.85], [X, low + 0.01, -6.6]);
  house.block(21.9, -6.4, 1, 0.35, upper);
}

/**
 * Builds the flat with its stairs and the loft.
 *
 * @param {number[]} place - metres east and north, height of the ground, and direction of barracks C
 * @param {Object} looks - from barracksLooks
 */
export function buildFlat(place, looks) {
  const clear = clearGlass(0.5);
  const storey = (floor, height) =>
    createOpenHouse(
      'brakke-c',
      place,
      {
        ...FLAT_COLOURS,
        ...{ wall: looks.yard, frame: looks.frame, hasOwnFront: true },
        ...{ clear, floor, height, centre: [22, -2] },
      },
      () => true,
    );
  const { ground, upper, loft } = FLAT_LEVELS;
  const storeys = [storey(ground, upper), storey(upper, loft), storey(loft, loft + LOFT_ROOM.ceiling)];
  [FLAT_WALLS.ground, FLAT_WALLS.upper, FLAT_WALLS.loft].forEach((walls, i) => storeys[i].walls(walls));
  const boards = { map: manorFloor('boards') };
  const { west, east, back } = FLAT_HALL;
  layFloorAndCeiling(storeys[0], [west, east, -4.5, back], boards);
  storeys[0].floor(west, east, -4.5, back, ground);
  layAroundStairs(storeys[1], [west, FLAT_ROOMS.end, -4.84, back], FLAT_STAIRS[0].foot, boards);
  // the floor reaches over the first steps below, to where the next flight begins
  const ledge = [west, FLAT_FLIGHTS[0][1], FLAT_STAIRS[0].foot, FLAT_STAIRS[1].foot];
  layFloorAndCeiling(storeys[1], ledge, boards);
  storeys[1].floor(...ledge, upper);
  layAroundStairs(
    storeys[2],
    [OPEN_LOFT.west, OPEN_LOFT.east, OPEN_LOFT.yard, OPEN_LOFT.street],
    FLAT_STAIRS[1].foot,
    boards,
  );
  buildFlatStairs(storeys);
  buildClosetRoom(storeys[1]);
  buildLoft(storeys[2]);
  furnishFlat(storeys[1]);
  furnishLoft(storeys[2]);
  for (const house of storeys) house.finish();
}
