/**
 * @file Horten station from 1881: two storeys of notched logs, with a wing across the north end.
 *
 * Outline, rooms and the front towards the street follow the drawings of the architect Balthazar Lange, and the look
 * follows Küenholdt's postcard no. 3253 (both in Borreminne 1994, pp. 71-77). The windows towards the platform are
 * assumed. The colours, yellow and white, are read from the colour photo of 30 September 1964.
 */
import { chimney, foundationStone, placeSign, signTexture, whitePaint } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { openingHours, STATION_LOOK } from '../indoors/station-things.js';
import { HORTEN_WALLS, MAIN, WING } from '../indoors/horten-plan.js';
import { furnishHorten } from '../indoors/horten-rooms.js';

/** Middle of the main part: metres east and north, height of the floor, and direction of the north end. */
const HORTEN_PLACE = [1758, 3188, 3.35, 1.195];

/** Yellow boards. */
const LOGS = paint('#cda557', { kind: 2, side: 2 });

/** Grey-brown roof. */
const SLATE = paint('#6f655c', { kind: 3, side: 2 });

/**
 * The storey above, the roofs and the chimneys.
 *
 * @param {Object} build - builder from createBuilder
 */
function addUpperStorey(build) {
  const { x0, x1, half, eaves, ridge } = MAIN;
  const low = STATION_LOOK.height;
  for (const Z of [-half - 0.11, half + 0.11])
    build.face(LOGS, [x0 - 0.11, low, Z], [x1, low, Z], [x1, eaves, Z], [x0 - 0.11, eaves, Z]);
  const X = x0 - 0.11;
  build.face(
    LOGS,
    [X, low, -half - 0.11],
    [X, low, half + 0.11],
    [X, eaves, half + 0.11],
    [X, ridge, 0],
    [X, eaves, -half - 0.11],
  );
  const [z0, z1, end] = [WING.z0 - 0.11, WING.z1 + 0.11, WING.x1 + 0.11];
  const middle = (WING.x0 + WING.x1) / 2;
  build.face(LOGS, [end, low, z0], [end, low, z1], [end, WING.eaves, z1], [end, WING.eaves, z0]);
  for (const [from, to] of [
    [z0, -half],
    [half, z1],
  ])
    build.face(
      LOGS,
      [WING.x0, low, from],
      [WING.x0, low, to],
      [WING.x0, WING.eaves, to],
      [WING.x0, WING.eaves, from],
    );
  for (const Z of [z0, z1]) {
    build.face(
      LOGS,
      [WING.x0 - 0.05, low, Z],
      [end, low, Z],
      [end, WING.eaves, Z],
      [middle, WING.ridge, Z],
      [WING.x0 - 0.05, WING.eaves, Z],
    );
  }
  build.gableRoof(SLATE, x0, middle, 0, half, eaves, ridge, 1, 0.95);
  // the roof of the wing runs across the house
  const [wide, out] = [middle - WING.x0 + 0.95, 0.9];
  const drop = WING.ridge - 0.5 * wide;
  for (const e of [-1, 1]) {
    build.face(
      SLATE,
      [middle + e * wide, drop, z0 - out],
      [middle + e * wide, drop, z1 + out],
      [middle, WING.ridge + 0.08, z1 + out],
      [middle, WING.ridge + 0.08, z0 - out],
    );
    for (const Z of [z0 - out, z1 + out]) {
      const length = Math.hypot(wide, 0.5 * wide);
      build.box(
        length,
        0.2,
        0.07,
        whitePaint,
        middle + (e * wide) / 2,
        (drop + WING.ridge) / 2 - 0.14,
        Z,
        0,
        0,
        -e * 0.4636,
      );
    }
  }
  build.bargeboards(whitePaint, x0 - 0.95, 0, half, eaves, ridge, 1);
  chimney(build, -4.2, 0.2, 8.2, 1.7, 0.75);
  chimney(build, 5.6, 0, 7.6, 2.6, 0.8);
}

/**
 * Corner posts, bands and the windows of the upper storey.
 *
 * @param {Object} build - builder from createBuilder
 */
function addWoodwork(build) {
  const look = { trim: whitePaint, columns: 3, crossBars: 1 };
  const { x0, half } = MAIN;
  for (const [X, width] of [
    [1.9, 1.35],
    [-2.3, 1.35],
    [-4.9, 1.45],
    [-9.1, 1.35],
  ])
    for (const side of [-1, 1]) build.window('l', X, 4.55, 5.55, width, side * (half + 0.11), look);
  for (const Z of [WING.z0 - 0.11, WING.z1 + 0.11])
    build.window('l', 7.6, 4.55, 6.25, 2.2, Z, { ...look, columns: 4 });
  build.window('g', 0, 4.5, 6.3, 1.7, x0 - 0.11, look);
  const band = paint('#b98f45');
  for (const side of [-1, 1]) {
    build.box(MAIN.x1 - x0, 0.14, 0.05, band, (x0 + MAIN.x1) / 2, 3.6, side * (half + 0.13));
    for (const X of [x0, -5.9, -0.37, 0.95]) {
      build.box(0.2, MAIN.eaves, 0.1, LOGS, X, 0, side * (half + 0.15));
      // the curved brackets that carry the wide eaves
      build.box(0.12, 1.25, 0.12, whitePaint, X, 4.78, side * (half + 0.55), side * 0.75);
    }
  }
  build.box(0.05, 0.14, 2 * half, band, x0 - 0.13, 3.6, 0);
  for (const Z of [WING.z0, WING.z1]) {
    const out = Math.sign(Z);
    build.box(WING.x1 - WING.x0, 0.14, 0.05, band, 7.6, 3.6, Z + out * 0.13);
    for (const X of [WING.x0 + 0.05, WING.x1 - 0.05]) {
      build.box(0.2, WING.eaves, 0.1, LOGS, X, 0, Z + out * 0.15);
      build.box(0.12, 1.25, 0.12, whitePaint, X, 5.75, Z + out * 0.55, out * 0.75);
    }
  }
  // the arm with the clock, at the corner of the wing
  build.box(0.09, 0.09, 1.1, whitePaint, WING.x0 + 0.1, 3.52, WING.z1 + 0.6);
}

/**
 * The porch over the street door, the steps and the stone below the house.
 *
 * @param {Object} build - builder from createBuilder
 */
function addStreetDoor(build) {
  const { x0, x1, half } = MAIN;
  build.box(x1 - x0 + 0.25, 1.3, 2 * half + 0.25, foundationStone, (x0 + x1) / 2, -1.32, 0);
  build.box(6.85, 1.3, WING.z1 - WING.z0 + 0.25, foundationStone, 7.6, -1.32, -0.03);
  const Z = -half - 0.11;
  for (const [X, last] of [
    [-3.1, Z],
    [7.4, WING.z0 - 0.11],
  ]) {
    build.box(1.9, 1.2, 1.1, foundationStone, X, -1.22, last - 0.55);
    for (let i = 1; i < 4; i++)
      build.box(1.7, 1.2 - i * 0.17, 0.32, foundationStone, X, -1.22, last - 0.94 - i * 0.32);
  }
  for (const e of [-1, 1]) {
    build.box(0.14, 2.7, 0.14, whitePaint, -3.1 + e * 0.95, 0, Z - 0.9);
    build.face(
      SLATE,
      [-3.1 + e * 1.35, 2.72, Z],
      [-3.1 + e * 1.35, 2.72, Z - 1.3],
      [-3.1, 3.5, Z - 1.3],
      [-3.1, 3.5, Z],
    );
    build.box(1.56, 0.14, 0.05, whitePaint, -3.1 + e * 0.675, 3, Z - 1.3, 0, 0, -e * 0.524);
  }
}

/**
 * Builds the station, with the rooms on the ground floor.
 */
export function buildHortenStation() {
  const look = { ...STATION_LOOK, wall: LOGS, frame: whitePaint };
  const hours = openingHours(5.5, 23);
  const house = createOpenHouse('horten-station', HORTEN_PLACE, look, hours.isOpen);
  house.closedMessage = hours.message;
  hours.hangSign(house, -2.15, MAIN.half + 0.13, 0);
  hours.hangSign(house, -2.05, -MAIN.half - 0.13, Math.PI);
  house.walls(HORTEN_WALLS);
  house.floor(MAIN.x0, WING.x1, -MAIN.half - 0.2, MAIN.half + 0.2);
  // the steps down to the street
  house.floor(-4.05, -2.15, -MAIN.half - 1.2, -MAIN.half - 0.15);
  house.floor(-4.05, -2.15, -MAIN.half - 2.3, -MAIN.half - 1.2, -0.75, 0, 'z');
  addUpperStorey(house.outer);
  addWoodwork(house.outer);
  addStreetDoor(house.outer);
  furnishHorten(house);
  house.finish();
  const [x, y, base, angle] = HORTEN_PLACE;
  const letters = signTexture(
    'HORTEN',
    '#efece1',
    '#1d1c1a',
    1024,
    200,
    '600 150px Arial,sans-serif',
    '#1d1c1a',
  );
  const board = standardMaterial({ map: letters });
  for (const [X, Y, Z, turn] of [
    [MAIN.x0 - 0.17, 3.2, 3.2, -Math.PI / 2],
    [-3.1, 3.05, MAIN.half + 0.17, 0],
  ])
    placeSign(new THREE.PlaneGeometry(2.3, 0.45), board, x, y, base, angle, X, Y, Z, turn);
}
