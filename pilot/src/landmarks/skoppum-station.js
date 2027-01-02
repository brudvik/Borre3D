/**
 * @file The old station at Skoppum, on the platform between the main line and the Horten line.
 *
 * Measured in Kartverket's surface model, and drawn after photos by Peter Fiskerstrand (CC BY-SA 4.0) and Widerøe's
 * aerial photo 032471 from 1951. From south to north: goods shed, platform roof, low wing and the main house.
 */
import { createBuilder } from '../core/builder.js';
import {
  chimney,
  foundationStone,
  placeSign,
  signTexture,
  wallBox,
  whitePaint,
} from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { windowMaterial } from '../core/window-glass.js';
import { openSkoppumRooms, SKOPPUM_STOREY } from '../indoors/skoppum-rooms.js';
import { GOODS_LINE } from '../railway/alignment.js';
import { addPlatformRoof, buildSkoppumYard, furnishPlatform } from './skoppum-platform.js';
import { addGlazedDoor, addGooseneck, addGutter, addPlankGate } from './station-fittings.js';

/** Middle of the platform: metres east and north, height of the floors, and the direction to the north end. */
const PLACE = [-2611, 1150, 40.3, 1.4591];

/** Yellow, as today. The colour in 1960 is assumed: the photo in black and white only shows that it was light. */
const YELLOW = paint('#dfc07a', { kind: 2, side: 2 });

/** Brown tiles. */
const TILES = paint('#76473a', { kind: 3, side: 2 });

/** Doors. */
const DOOR = paint('#8b8d84');

/**
 * One part of the building: walls, gables, roof, corner boards and foundation.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{x0: number, x1: number, middle: number, half: number, eaves: number, ridge: number, low: number}} part - its
 *   measures; X is north and Z is east. The walls start at `low` when there are rooms below
 */
function addPart(build, { x0, x1, middle, half, eaves, ridge, low = 0 }) {
  const [z0, z1] = [middle - half, middle + half];
  build.box(x1 - x0 + 0.1, 0.8, 2 * half + 0.1, foundationStone, (x0 + x1) / 2, -0.8, middle);
  wallBox(build, YELLOW, x0, x1, z0, z1, eaves, low);
  for (const X of [x0, x1]) {
    const out = Math.sign(X - (x0 + x1) / 2);
    build.face(YELLOW, [X, eaves, z0], [X, eaves, z1], [X, ridge, middle]);
    build.bargeboards(whitePaint, X + out * 0.5, middle, half, eaves, ridge, 0.6);
    for (const Z of [z0 + 0.06, z1 - 0.06]) build.box(0.1, eaves, 0.16, whitePaint, X + out * 0.03, 0, Z);
    for (const Z of [z0, z1])
      build.box(0.16, eaves, 0.1, whitePaint, X - out * 0.06, 0, Z + Math.sign(Z - middle) * 0.03);
  }
  build.gableRoof(TILES, x0, x1, middle, half, eaves, ridge, 0.6, 0.5);
}

/**
 * A window with two casements and a bar high up, as they still are.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` in a long wall and `g` in a gable
 * @param {number} at - middle of the window along the wall
 * @param {number[]} heights - lower and upper edge
 * @param {number} width - in metres
 * @param {number} wall - position of the wall
 */
function addWindow(build, side, at, [y0, y1], width, wall) {
  build.window(side, at, y0, y1, width, wall, { trim: whitePaint });
  const [bar, out] = [y0 + (y1 - y0) * 0.66, wall + Math.sign(wall) * 0.045];
  if (side == 'l') build.box(width, 0.08, 0.075, whitePaint, at, bar, out);
  else build.box(0.075, 0.08, width, whitePaint, out, bar, at);
  // the ledge above the window
  if (side == 'l')
    build.box(width + 0.4, 0.06, 0.16, whitePaint, at, y1 + 0.11, wall + Math.sign(wall) * 0.07);
  else build.box(0.16, 0.06, width + 0.4, whitePaint, wall + Math.sign(wall) * 0.07, y1 + 0.11, at);
}

/**
 * The ends of the rafters below the eaves.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{x0: number, x1: number, middle: number, half: number, eaves: number, ridge: number}} part - as in addPart
 */
function addRafterEnds(build, { x0, x1, middle, half, eaves, ridge }) {
  const slope = (ridge - eaves) / half;
  const [under, tilt] = [eaves - 0.3 * slope - 0.1, Math.atan(slope)];
  for (const side of [-1, 1])
    for (let X = x0 + 0.35; X < x1; X += 0.95)
      build.box(0.09, 0.12, 0.62, whitePaint, X, under, middle + side * (half + 0.3), side * tilt);
}

/**
 * The goods shed at the south end, with a plank gate in the gable and one towards each track.
 *
 * @param {Object} build - builder from createBuilder
 */
function addGoodsPart(build) {
  const part = { x0: -24, x1: -15.3, middle: -0.6, half: 4.4, eaves: 3.6, ridge: 5.9 };
  addPart(build, part);
  addRafterEnds(build, part);
  build.box(0.05, 1.95, 0.14, whitePaint, -24.03, 3.75, -0.6);
  addPlankGate(build, { side: 'g', at: -0.9, wall: -24, out: -1, width: 2.4, height: 2.5 }, DOOR);
  addWindow(build, 'g', 2.2, [1, 2.5], 1.1, -24);
  addGooseneck(build, -24.06, 3.35, 1, [-1, 0]);
  for (const [wall, side] of [
    [-5, -1],
    [3.8, 1],
  ]) {
    addPlankGate(build, { side: 'l', at: -19.6, wall, out: side, width: 2.2, height: 2.4 }, DOOR);
    addGutter(build, [-24.4, -14.9], 3.32, wall + side * 0.62, [[-15.6, wall, -0.2]]);
    addGooseneck(build, -17.4, 2.7, wall + side * 0.02, [0, side]);
  }
}

/**
 * A window in a gable that looks to the south.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} wall - X of the gable
 * @param {number} Z - middle of the window
 * @param {number[]} heights - lower and upper edge
 * @param {number} width - in metres
 */
function addSouthWindow(build, wall, Z, [y0, y1], width) {
  const box = (y, w, h, deep, mat, z = 0) => build.box(0.06, h, w, mat, wall - deep, y, Z + z);
  box(y0 - 0.11, width + 0.22, y1 - y0 + 0.22, 0.02, whitePaint);
  box(y0, width, y1 - y0, 0.035, windowMaterial());
  box(y0, 0.07, y1 - y0, 0.05, whitePaint);
  box(y0 + (y1 - y0) * 0.66, width, 0.08, 0.05, whitePaint);
  build.box(0.14, 0.05, width + 0.32, whitePaint, wall - 0.06, y0 - 0.16, Z);
  build.box(0.16, 0.06, width + 0.4, whitePaint, wall - 0.07, y1 + 0.11, Z);
}

/**
 * The low wing, and the main house with its cross gable.
 *
 * @param {Object} build - builder from createBuilder
 */
function addMainPart(build) {
  const wing = { x0: 8.5, x1: 13.7, middle: 0, half: 4.8, eaves: 3, ridge: 5.2 };
  const house = { x0: 13.7, x1: 28.2, middle: 0.7, half: 4.7, eaves: 5.2, ridge: 8.6, low: SKOPPUM_STOREY };
  for (const part of [wing, house]) {
    addPart(build, part);
    addRafterEnds(build, part);
  }
  // the south gables look towards smaller X, so the walls are turned
  addGlazedDoor(build, 8.5, 0.35, -1, { leaf: DOOR, glass: windowMaterial() });
  for (const [Z, width] of [
    [-3.3, 1.15],
    [-1.35, 0.75],
    [2.75, 1.1],
  ])
    addSouthWindow(build, 8.5, Z, [1, 2.6], width);
  addSouthWindow(build, 13.7, 0.7, [5.75, 7], 1);
  for (const Z of [-1.5, 2.9]) addWindow(build, 'g', Z, [3.6, 5], 1, 28.2);
  build.box(0.05, 1.7, 0.14, whitePaint, 28.23, 6.6, 0.7);
  for (const [side, low, wall] of [
    [-1, -4.8, -4],
    [1, 4.8, 5.4],
  ]) {
    addWindow(build, 'l', side < 0 ? 11 : 9.6, [1, 2.6], 1, low);
    for (const X of [15.4, 18, 20.6]) addWindow(build, 'l', X, [3.7, 4.9], 1, wall);
    addCrossGable(build, side, wall);
    addGutter(build, [8.2, 13.6], 2.72, low + side * 0.62, [[8.75, low, -0.2]]);
    addGutter(build, [13.4, 23.2], 4.82, wall + side * 0.62, [[13.95, wall, -0.2]]);
    addGooseneck(build, 14.5, 2.75, wall + side * 0.02, [0, side]);
    addGooseneck(build, 22.6, 2.75, wall + side * 0.02, [0, side]);
  }
  chimney(build, 17.6, 0.7, 8, 1.6, 0.62);
  chimney(build, 23.4, 0.7, 8, 1.6, 0.62);
}

/**
 * The bay under the steep cross gable on one side of the main house.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the east wall and -1 for the west wall
 * @param {number} wall - the wall behind it
 */
function addCrossGable(build, side, wall) {
  const [x0, x1, eaves, ridge] = [23.6, 28.15, 5.1, 8.1];
  const X = (x0 + x1) / 2;
  const front = wall + side * 1.4;
  build.box(x1 - x0, 0.8, 1.5, foundationStone, X, -0.8, wall + side * 0.7);
  build.face(
    YELLOW,
    [x0, SKOPPUM_STOREY, front],
    [x1, SKOPPUM_STOREY, front],
    [x1, eaves, front],
    [X, ridge, front],
    [x0, eaves, front],
  );
  for (const end of [x0, x1]) {
    build.face(
      YELLOW,
      [end, SKOPPUM_STOREY, wall],
      [end, SKOPPUM_STOREY, front],
      [end, eaves, front],
      [end, eaves, wall],
    );
    build.box(0.12, eaves, 0.12, whitePaint, end, 0, front);
    const out = Math.sign(end - X);
    const [low, high] = [
      [end + out * 0.5, eaves - 0.6],
      [X, ridge + 0.08],
    ];
    const [near, far] = [front + side * 0.5, 0.7];
    build.face(TILES, [...low, near], [...high, near], [...high, far], [...low, far]);
    const length = Math.hypot(high[0] - low[0], high[1] - low[1]);
    const tilt = Math.atan2(high[1] - low[1], high[0] - low[0]);
    build.box(
      length,
      0.2,
      0.07,
      whitePaint,
      (low[0] + X) / 2,
      (low[1] + high[1]) / 2 - 0.22,
      near,
      0,
      0,
      tilt,
    );
  }
  addWindow(build, 'l', X, [3.7, 5.2], 1.3, front);
}

/**
 * Builds the station.
 */
export function buildSkoppumStation() {
  const [x, y, base, angle] = PLACE;
  const build = createBuilder(x, y, base, angle);
  addGoodsPart(build);
  addPlatformRoof(build, TILES);
  furnishPlatform(build, PLACE);
  addMainPart(build);
  for (const [X, Z, length, width] of [
    [-19.65, -0.6, 4.7, 4.75],
    [11.1, 0, 2.95, 5.15],
  ])
    build.obstruct(X, Z, length, width);
  build.finish();
  openSkoppumRooms(PLACE, { wall: YELLOW, frame: whitePaint });
  const name = signTexture(
    'SKOPPUM',
    '#efece1',
    '#1d1c1a',
    1024,
    200,
    '600 150px Arial,sans-serif',
    '#1d1c1a',
  );
  const board = standardMaterial({ map: name });
  for (const [X, Y, Z, turn] of [
    [-24.09, 4.05, -0.6, -Math.PI / 2],
    [28.29, 3.2, 0.7, Math.PI / 2],
    [18, 3.05, -4.09, Math.PI],
    [18, 3.05, 5.49, 0],
  ])
    placeSign(new THREE.PlaneGeometry(2.6, 0.5), board, x, y, base, angle, X, Y, Z, turn);
  // the dark hut at the north end, seen in the photos from 1951 and 1964
  const hut = createBuilder(-2602.3, 1211.4, 39.9, -0.2);
  const brown = paint('#5f4034', { kind: 1, side: 2 });
  wallBox(hut, brown, -2.6, 2.6, -1.9, 1.9, 2.4);
  for (const X of [-2.6, 2.6]) hut.face(brown, [X, 2.4, -1.9], [X, 2.4, 1.9], [X, 3.5, 0]);
  hut.gableRoof(paint('#5b5651', { side: 2 }), -2.6, 2.6, 0, 1.9, 2.4, 3.5, 0.3, 0.3);
  hut.finish();
  obstacles.push([-2602.3, 1211.4, -0.2, 2.9, 2.2]);
  buildSkoppumYard(GOODS_LINE);
}
