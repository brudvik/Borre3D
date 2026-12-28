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

/** Middle of the platform: metres east and north, height of the floors, and the direction to the north end. */
const PLACE = [-2611, 1150, 40.3, 1.4591];

/** Yellow, as today. The colour in 1960 is assumed. */
const YELLOW = paint('#cfae62', { kind: 2, side: 2 });

/** Brown tiles. */
const TILES = paint('#76473a', { kind: 3, side: 2 });

/** Doors. */
const DOOR = paint('#8b8d84');

/**
 * One part of the building: walls, gables, roof, corner boards and foundation.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{x0: number, x1: number, middle: number, half: number, eaves: number, ridge: number}} part - its measures;
 *   X is north and Z is east
 */
function addPart(build, { x0, x1, middle, half, eaves, ridge }) {
  const [z0, z1] = [middle - half, middle + half];
  build.box(x1 - x0 + 0.1, 0.8, 2 * half + 0.1, foundationStone, (x0 + x1) / 2, -0.8, middle);
  wallBox(build, YELLOW, x0, x1, z0, z1, eaves);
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
 * A door with a white frame in a wall along the platform.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - position along the building
 * @param {number} Z - the wall
 * @param {number} side - 1 for the east wall and -1 for the west wall
 * @param {number} width - width in metres
 */
function addDoor(build, X, Z, side, width) {
  build.box(width + 0.24, 2.5, 0.08, whitePaint, X, 0, Z + side * 0.03);
  build.box(width, 2.3, 0.08, DOOR, X, 0, Z + side * 0.05);
}

/**
 * The goods shed at the south end, with a gate in the gable and one towards each track.
 *
 * @param {Object} build - builder from createBuilder
 */
function addGoodsPart(build) {
  addPart(build, { x0: -24, x1: -15.3, middle: -0.6, half: 4.4, eaves: 3.6, ridge: 5.9 });
  build.box(0.08, 2.65, 2.7, whitePaint, -24.03, 0, -0.9);
  build.box(0.08, 2.5, 2.4, DOOR, -24.05, 0, -0.9);
  build.window('g', 2.2, 1.0, 2.5, 1.1, -24, { trim: whitePaint, crossBars: 2 });
  for (const [Z, side] of [
    [-5, -1],
    [3.8, 1],
  ])
    addDoor(build, -19.6, Z, side, 2.2);
}

/**
 * The roof over the platform, open below, on posts with braces.
 *
 * @param {Object} build - builder from createBuilder
 */
function addPlatformRoof(build) {
  const [x0, x1, middle] = [-15.3, 8.5, -0.5];
  build.gableRoof(TILES, x0, x1, middle, 3.1, 2.85, 3.65, 0.5, -0.1);
  build.gableRoof(paint('#d8d4c6', { side: 2 }), x0, x1, middle, 3.1, 2.74, 3.54, 0.45, -0.12);
  for (const side of [-1, 1]) {
    const Z = middle + side * 1.9;
    build.box(x1 - x0, 0.16, 0.14, whitePaint, (x0 + x1) / 2, 2.78, Z);
    build.box(x1 - x0, 0.18, 0.06, whitePaint, (x0 + x1) / 2, 2.66, middle + side * 3.6);
    for (let X = x0 + 2.2; X < x1 - 1; X += 4.9) {
      build.box(0.16, 2.8, 0.16, whitePaint, X, 0, Z);
      for (const e of [-1, 1]) build.box(0.1, 1.1, 0.1, whitePaint, X + e * 0.42, 1.85, Z, 0, 0, -e * 0.78);
      build.box(0.1, 1.15, 0.1, whitePaint, X, 1.8, Z + side * 0.42, side * 0.78);
      build.obstruct(X, Z, 0.3, 0.3);
    }
  }
  // two benches back to back
  for (const e of [-1, 1]) {
    build.box(2.6, 0.06, 0.42, paint('#7a5a3c', { kind: 1 }), -4, 0.42, middle + e * 0.26);
    build.box(2.6, 0.45, 0.05, paint('#7a5a3c', { kind: 1 }), -4, 0.5, middle + e * 0.05);
    for (const X of [-5.1, -2.9]) build.box(0.08, 0.42, 0.4, DOOR, X, 0, middle + e * 0.26);
  }
  build.obstruct(-4, middle, 1.4, 0.55);
}

/**
 * The low wing, and the main house with its cross gable.
 *
 * @param {Object} build - builder from createBuilder
 */
function addMainPart(build) {
  const look = { trim: whitePaint, crossBars: 2 };
  addPart(build, { x0: 8.5, x1: 13.7, middle: 0, half: 4.8, eaves: 3, ridge: 5.2 });
  addPart(build, { x0: 13.7, x1: 28.2, middle: 0.7, half: 4.7, eaves: 5.2, ridge: 8.6 });
  build.box(0.08, 2.5, 1.5, whitePaint, 8.47, 0, -1.6);
  build.box(0.08, 2.3, 1.25, DOOR, 8.45, 0, -1.6);
  build.window('g', 1.6, 1, 2.6, 1.1, 8.5, look);
  build.window('g', 0.7, 5.6, 7, 1.0, 13.7, look);
  for (const Z of [-1.5, 2.9]) {
    build.window('g', Z, 1, 2.7, 1.0, 28.2, look);
    build.window('g', Z, 3.6, 5, 1.0, 28.2, look);
  }
  for (const [side, wing, wall] of [
    [-1, -4.8, -4],
    [1, 4.8, 5.4],
  ]) {
    build.window('l', side < 0 ? 11 : 9.6, 1, 2.6, 1, wing, look);
    for (const X of [15.4, 20.6]) build.window('l', X, 1, 2.7, 1, wall, look);
    addDoor(build, 18, wall, side, 1.2);
    for (const X of [15.4, 18, 20.6]) build.window('l', X, 3.7, 4.9, 1, wall, look);
    addCrossGable(build, side, wall, look);
  }
  chimney(build, 19.5, 0.7, 8, 1.7, 0.7);
}

/**
 * The bay under the steep cross gable on one side of the main house.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the east wall and -1 for the west wall
 * @param {number} wall - the wall behind it
 * @param {Object} look - settings for the windows
 */
function addCrossGable(build, side, wall, look) {
  const [x0, x1, eaves, ridge] = [23.6, 28.15, 5.1, 8.1];
  const X = (x0 + x1) / 2;
  const front = wall + side * 1.4;
  build.box(x1 - x0, 0.8, 1.5, foundationStone, X, -0.8, wall + side * 0.7);
  build.face(
    YELLOW,
    [x0, 0, front],
    [x1, 0, front],
    [x1, eaves, front],
    [X, ridge, front],
    [x0, eaves, front],
  );
  for (const end of [x0, x1]) {
    build.face(YELLOW, [end, 0, wall], [end, 0, front], [end, eaves, front], [end, eaves, wall]);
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
  build.window('l', X - 0.8, 1, 2.7, 1, front, look);
  build.window('l', X + 0.8, 1, 2.7, 1, front, look);
  build.window('l', X, 3.7, 5.2, 1.3, front, look);
}

/**
 * Builds the station.
 */
export function buildSkoppumStation() {
  const [x, y, base, angle] = PLACE;
  const build = createBuilder(x, y, base, angle);
  addGoodsPart(build);
  addPlatformRoof(build);
  addMainPart(build);
  for (const [X, Z, length, width] of [
    [-19.65, -0.6, 4.7, 4.75],
    [11.1, 0, 2.95, 5.15],
    [20.95, 0.7, 7.6, 5.05],
    [25.9, 0.7, 2.6, 6.4],
  ])
    build.obstruct(X, Z, length, width);
  build.finish();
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
  const hut = createBuilder(-2606.5, 1209, 39.9, angle);
  const brown = paint('#5f4034', { kind: 1, side: 2 });
  wallBox(hut, brown, -2.6, 2.6, -1.9, 1.9, 2.4);
  for (const X of [-2.6, 2.6]) hut.face(brown, [X, 2.4, -1.9], [X, 2.4, 1.9], [X, 3.5, 0]);
  hut.gableRoof(paint('#5b5651', { side: 2 }), -2.6, 2.6, 0, 1.9, 2.4, 3.5, 0.3, 0.3);
  hut.finish();
  obstacles.push([-2606.5, 1209, angle, 2.9, 2.2]);
}
