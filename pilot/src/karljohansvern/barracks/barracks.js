/**
 * @file The four barracks for the families of the Navy, from 1829–43: long houses of plastered brick with cut corners
 * towards the street, hipped roofs, and wings with closets that were added towards the yards from 1949.
 *
 * In each house X runs along it, and Z is positive towards the street. What is drawn is from Widerøe 176046 from 1967,
 * photos from 2007 and 2008 (Jensens, public domain), the map, and the laser heights.
 */
import { createBuilder } from '../../core/builder.js';
import { openWall } from '../../core/open-walls.js';
import { groundHeight } from '../../core/terrain.js';
import { buildClosetWing, buildStreetDoor, buildYardPorch, hangPlate } from './barracks-parts.js';
import { BARRACK_SIDES, BARRACK_HEIGHTS, barracksLooks, wallAround } from './barracks-plan.js';
import { FLAT_HALL, FLAT_ROOMS, YARD_HOLES } from './flat-plan.js';
import { buildFlat } from './flat.js';

/** From the end of the house to where its ridge begins. */
const HIP = 6.4;

/** Each house: its middle, direction in degrees, doors, distance between windows, wings, porches, and fire walls. */
const BARRACKS = [
  {
    id: 'A',
    at: [2119.3, 4913.9],
    turn: 268,
    doors: [-15.6, 0, 15.6],
    step: 2.6,
    wings: [-15.6, 0],
    porches: [-30, 30],
    fire: [9.5, -8.5],
  },
  {
    id: 'B',
    at: [2174.7, 4911.7],
    turn: 88.2,
    doors: [-15.6, 0, 15.6],
    step: 2.6,
    porches: [-30, 31],
    fire: [8.5, -9.5],
    plate: 'B',
  },
  {
    id: 'C',
    at: [2207.8, 4910.4],
    turn: 268.1,
    doors: [-20.9, -7, 7, 20.9],
    step: 2.33,
    porches: [-30.5, 30],
    fire: [-10.8, 16],
    open: 20.9,
  },
  {
    id: 'D',
    at: [2263.2, 4908.5],
    turn: 88,
    doors: [-15.6, 0, 15.6],
    step: 2.6,
    porches: [-30.8],
    fire: [8, -9.5],
    plate: 'D',
  },
];

/** Chimneys on the ridge: where, and how long and wide. */
const RIDGE_CHIMNEYS = [
  [-22, 0.8, 0.7],
  [-13, 1.5, 0.9],
  [1.2, 2.7, 1],
  [13.5, 2.5, 1],
  [22.5, 1.5, 0.9],
];

/**
 * A band or a cornice along some corners, as boxes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the band
 * @param {number[][]} corners - X and Z
 * @param {number[]} heights - lower and upper edge
 * @param {number} out - how far it stands out in metres
 */
function bandAround(build, material, corners, [low, high], out) {
  for (let i = 1; i < corners.length; i++) {
    const [[a, b], [c, d]] = [corners[i - 1], corners[i]];
    const long = Math.hypot(c - a, d - b);
    build.box(
      long + out,
      high - low,
      out * 2,
      material,
      (a + c) / 2,
      low,
      (b + d) / 2,
      0,
      Math.atan2(b - d, c - a),
    );
  }
}

/**
 * The walls: the ends in another colour than the front between them, with bands and grooves, and the side to the yard.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {number} part - where the ends stop, in metres from the middle
 * @param {number} [openAt] - height of the ground when there is a flat in it that the visitor can enter
 */
function buildBarrackWalls(build, looks, part, openAt) {
  const isOpen = openAt !== undefined;
  const { half, yard, street, cut } = BARRACK_SIDES;
  const left = [
    [-half, yard],
    [-half, street - cut],
    [cut - half, street],
    [-part, street],
  ];
  const right = left.map(([X, Z]) => [-X, Z]).reverse();
  const back = [
    [half, yard],
    [-half, yard],
  ];
  const front = [
    [-part, street],
    [part, street],
  ];
  const { plinth, band, cornice, eaves } = BARRACK_HEIGHTS;
  for (const corners of [left, right, back, front]) {
    if (corners != back || !isOpen) wallAround(build, looks.plinth, corners, -0.8, plinth);
    bandAround(build, looks.cornice, corners, [cornice + 0.25, eaves - 0.1], 0.14);
    bandAround(build, looks.band, corners, [cornice, cornice + 0.25], 0.06);
  }
  wallAround(build, looks.front, front, plinth, eaves);
  if (isOpen) openYardWall(build, looks, openAt);
  else wallAround(build, looks.yard, back, plinth, eaves);
  for (const corners of [left, right]) {
    wallAround(build, looks.end, corners, plinth, eaves);
    bandAround(build, looks.band, corners, [band, band + 0.28], 0.05);
    for (let y = plinth + 0.45; y < band - 0.2; y += 0.44)
      bandAround(build, looks.groove, corners, [y, y + 0.025], 0.012);
  }
  if (!isOpen) build.obstruct(0, (yard + street) / 2, half, (street - yard) / 2, -1, eaves);
}

/**
 * The wall to the yard with holes for the flat, and what is solid around it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {number} base - height of the ground above the sea
 */
function openYardWall(build, looks, base) {
  const { half, yard, street } = BARRACK_SIDES;
  const { plinth, eaves } = BARRACK_HEIGHTS;
  const line = { side: 'l', at: yard, from: -half, to: half };
  const holes = YARD_HOLES.map(({ at, width, y0, y1 }) => [at - width / 2, at + width / 2, y0, y1]);
  for (const [material, bottom, top] of [
    [looks.plinth, -0.8, plinth],
    [looks.yard, plinth, eaves],
  ]) {
    const openings = holes
      .filter(([, , y0, y1]) => y0 < top && y1 > bottom)
      .map(([a, b, y0, y1]) => [a, b, Math.max(y0, bottom), Math.min(y1, top)]);
    openWall(build, { ...line, bottom, top, openings }, [{ material, thickness: 0.06, offset: 0.03 }]);
  }
  const { west, east, back } = FLAT_HALL;
  for (const [X0, X1, Z0, Z1, low, high] of [
    [-half, west - 0.05, yard, street, -1, eaves],
    [west - 0.05, half, back + 0.1, street, -1, eaves],
    [east, half, yard, back + 0.1, -1, 4.2],
    [FLAT_ROOMS.end, half, yard, back + 0.1, 4.2, eaves],
  ])
    build.obstruct((X0 + X1) / 2, (Z0 + Z1) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, base + low, base + high);
}

/**
 * Windows with small panes on both floors, on the street, at the ends, in the cut corners and towards the yard.
 *
 * @param {Object} place - x, y, height of the ground and direction of the house
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {Object} house - one of BARRACKS
 */
function buildBarrackWindows(place, build, looks, { doors, wings = doors, step, porches, open = Infinity }) {
  const { half, yard, street, cut } = BARRACK_SIDES;
  const rows = [
    [BARRACK_HEIGHTS.floor + 0.95, BARRACK_HEIGHTS.floor + 2.6],
    [BARRACK_HEIGHTS.band + 0.75, BARRACK_HEIGHTS.band + 2.3],
  ];
  const look = { trim: looks.frame, columns: 4, crossBars: 4 };
  const isNear = (list, X, reach) => list.some((at) => Math.abs(at - X) < reach);
  rows.forEach(([low, high], floor) => {
    for (let X = -Math.floor(31 / step) * step; X < 31; X += step) {
      if (floor || !isNear(doors, X, 1)) build.window('l', X, low, high, 1.05, street, look);
      if (isNear(wings, X, 2.1) || (!floor && isNear(porches, X, 3.4)) || Math.abs(X) > 32) continue;
      if (floor && X > open && X < FLAT_ROOMS.end) continue; // the flat has real windows
      build.window('l', X, low, high, 1.05, yard, look);
    }
    for (const e of [-1, 1]) for (const Z of [-2, 1.6]) build.window('g', Z, low, high, 1.05, e * half, look);
  });
  // the cut corners have a direction of their own
  const [x, y, z, angle] = place;
  for (const e of [-1, 1]) {
    const [X, Z] = [e * (half - cut / 2), street - cut / 2];
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const at = [x + cos * X + sin * Z, y + sin * X - cos * Z];
    const corner = createBuilder(...at, z, angle + (e * Math.PI) / 4);
    for (const [low, high] of rows) corner.window('l', 0, low, high, 1.05, 0.01, look);
    corner.finish();
  }
  for (let X = -28.6; X < 30; X += 5.2) build.box(0.8, 0.4, 0.06, looks.iron, X, 0.2, street + 0.01);
}

/**
 * The hipped roof with its fire walls and chimneys.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {number[]} fire - where the fire walls are along the house
 */
function buildBarrackRoof(build, looks, fire) {
  const { half, yard, street, cut } = BARRACK_SIDES;
  const { eaves, ridge } = BARRACK_HEIGHTS;
  const over = 0.4;
  const middle = (yard + street) / 2;
  const slope = (ridge - eaves) / (street - middle);
  const low = eaves - over * slope + 0.12;
  const top = half - HIP;
  const [back, front, end] = [yard - over, street + over, half + over];
  const turn = half - cut + 0.1;
  const peaks = [
    [-top, ridge, middle],
    [top, ridge, middle],
  ];
  build.face(looks.roof, [-turn, low, front], [turn, low, front], peaks[1], peaks[0]);
  build.face(looks.roof, [end, low, back], [-end, low, back], peaks[0], peaks[1]);
  for (const e of [-1, 1]) {
    const peak = peaks[(e + 1) / 2];
    const corner = [e * end, low, front - cut - 0.1];
    build.face(looks.roof, [e * turn, low, front], corner, peak);
    build.face(looks.roof, corner, [e * end, low, back], peak);
  }
  const reach = Math.hypot(street - middle + over, ridge - low);
  const tilt = Math.atan(slope);
  for (const X of fire)
    for (const e of [-1, 1]) {
      const Z = middle + (e * (street - middle + over)) / 2;
      build.box(0.5, 0.28, reach, looks.fire, X, (ridge + low) / 2 - 0.02, Z, e * tilt);
    }
  for (const [X, long, wide] of RIDGE_CHIMNEYS) {
    build.box(long, 2, wide, looks.brick, X, ridge - 0.8, middle);
    build.box(long + 0.2, 0.16, wide + 0.2, looks.cap, X, ridge + 1.2, middle);
  }
}

/**
 * Builds the four barracks.
 */
export function buildBarracks() {
  const looks = barracksLooks();
  for (const house of BARRACKS) {
    const [x, y] = house.at;
    const angle = (house.turn * Math.PI) / 180;
    const place = [x, y, groundHeight(x, y), angle];
    const build = createBuilder(...place);
    const part = house.step * (house.id == 'C' ? 9.55 : 8.5);
    buildBarrackWalls(build, looks, part, house.open && place[2]);
    buildBarrackWindows(place, build, looks, house);
    buildBarrackRoof(build, looks, house.fire);
    for (const X of house.doors) buildStreetDoor(build, looks, X);
    for (const X of house.wings ?? house.doors)
      buildClosetWing(build, looks, X, X == house.open ? place[2] : undefined);
    if (house.open) buildFlat(place, looks);
    for (const X of house.porches) buildYardPorch(build, looks, X);
    if (house.plate) hangPlate(build, house.plate);
    build.finish();
  }
}
