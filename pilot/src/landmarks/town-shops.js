/**
 * @file What stood outside the shops in Åsgårdstrand: the entrance beside the bank with its canopy, sign and post box,
 * and the adverts, tables and chairs at the yellow kiosk by the harbour. The houses themselves are in
 * `data/aasgaardstrand/025.json` and `382.json`.
 *
 * All of it is from Widerøe's colour photos of 20 July 1963 (115472 and 115459B). They are too coarse to read a sign,
 * so the signs and adverts are plain fields in the colours of the photo. That the entrance was that of the post office
 * is assumed from the red post box beside it.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';
import { startHouse } from '../horten/drawn-house.js';
import { sharedTile } from '../houses/house-types.js';

/** Red paint on the post box and in the adverts. */
const POST_RED = paint('#b3302a', { roughness: 0.5 });

/** Dark glass in the door, and the dark hatch of the kiosk. */
const DARK_PANE = paint('#2a2a2e', { roughness: 0.2 });

/** Two tables on the grass between the kiosk and the road: metres east and north. */
const ROADSIDE_TABLES = [
  [492.6, -3785.6],
  [490.4, -3786.9],
];

/** The door in the corner between the bank and its lower part, seen from the square. */
function buildPostEntrance() {
  const { build, length } = startHouse('AASGAARDSTRAND-025');
  // the wall of the lower part, which stands behind that of the bank
  const [wall, bank, X] = [4.5, 5.8, -length / 2 - 0.75];
  const ochre = paint('#b8924e', { kind: 1 });
  build.box(1.3, 2.35, 0.08, paint('#b5622f'), X, 0.45, wall + 0.03);
  build.box(1.1, 0.95, 0.08, ochre, X, 0.5, wall + 0.06);
  build.box(1.1, 1.2, 0.08, DARK_PANE, X, 1.45, wall + 0.06);
  // a pair of windows upstairs, and one below with its blind down
  for (const [low, pane] of [
    [4.1, windowMaterial()],
    [1.5, paint('#d9d8cb')],
  ])
    for (const side of [-0.38, 0.38]) {
      build.box(0.78, 1.45, 0.06, whitePaint, X - 1.75 + side, low - 0.06, wall + 0.03);
      build.box(0.62, 1.3, 0.04, pane, X - 1.75 + side, low, wall + 0.06);
      build.box(0.62, 0.05, 0.04, whitePaint, X - 1.75 + side, low + 0.85, wall + 0.08);
    }
  // the canopy leans on the wall of the bank and falls to the south
  const sheet = paint('#8b979b', { side: 2, roughness: 0.6 });
  const [near, far, front] = [-length / 2, X - 0.95, bank + 0.15];
  build.face(sheet, [near, 4, wall], [near, 4, front], [far, 3.1, front], [far, 3.1, wall]);
  build.face(sheet, [near, 4, front], [near, 2.95, front], [far, 2.95, front], [far, 3.1, front]);
  for (let i = 0; i < 4; i++)
    build.box(1.5, 0.5 - i * 0.16 + 1, 0.6 + i * 0.32, foundationStone, X, -1, wall + 0.3 + i * 0.16);
  build.box(0.04, 0.9, 0.04, DARK_PANE, X - 0.75, 0.3, wall + 1.2);
  build.box(0.04, 0.04, 1.2, DARK_PANE, X - 0.75, 1.2, wall + 0.6);
  // the orange sign and the post box, on the wall of the bank just round the corner
  build.box(0.6, 0.6, 0.06, paint('#d58a2c'), near + 0.85, 2.5, bank + 0.04);
  build.box(0.36, 0.52, 0.2, POST_RED, near + 0.7, 1.05, bank + 0.1);
  build.box(0.4, 0.05, 0.24, POST_RED, near + 0.7, 1.57, bank + 0.11);
}

/**
 * A small garden table with two chairs, painted white.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the kiosk
 * @param {number} Z - metres out from the middle of the kiosk
 */
function setKioskTable(build, X, Z) {
  build.box(0.75, 0.04, 0.75, whitePaint, X, 0.45, Z);
  build.box(0.07, 0.75, 0.07, whitePaint, X, -0.3, Z);
  for (const side of [-1, 1]) {
    build.box(0.42, 0.04, 0.42, whitePaint, X, 0.15, Z + side * 0.72);
    build.box(0.42, 0.45, 0.04, whitePaint, X, 0.19, Z + side * 0.93);
    for (const leg of [-0.18, 0.18]) build.box(0.04, 0.45, 0.4, whitePaint, X + leg, -0.3, Z + side * 0.72);
  }
}

/** The hatch and the adverts of the yellow kiosk, its round sign on the corner of the roof, and the tables. */
function dressHarbourKiosk() {
  const { build, length, width } = startHouse('AASGAARDSTRAND-382', 2);
  const [half, front] = [length / 2, width / 2];
  const board = (from, to, low, high, colour) =>
    build.box(to - from, high - low, 0.05, paint(colour), (from + to) / 2, low, front + 0.03);
  board(-half + 0.05, -half + 0.75, 0.5, 2.2, '#dfe4e4');
  board(-half + 0.1, -half + 0.4, 1, 1.9, '#7f9db8');
  board(-half + 1.75, -half + 2.7, 0.35, 2.15, '#ecebe4');
  board(half - 0.38, half - 0.03, 0.05, 2.4, '#9a9798');
  build.box(0.85, 1, 0.06, DARK_PANE, -half + 1.25, 1.05, front + 0.03);
  build.box(1, 0.05, 0.35, whitePaint, -half + 1.25, 1, front + 0.17);
  // two spots of red and orange on the white advert
  build.box(0.34, 0.3, 0.02, POST_RED, -half + 2.2, 0.8, front + 0.07);
  build.box(0.3, 0.24, 0.02, paint('#cf6d2c'), -half + 2.2, 0.52, front + 0.07);
  const disc = new THREE.CylinderGeometry(0.48, 0.48, 0.07, 24);
  build.add(disc, whitePaint, -half + 0.8, 2.75, front + 0.42, Math.PI / 2);
  build.box(0.4, 0.5, 0.05, paint('#e2cdc4'), -half - 0.25, 2.3, front + 0.3);
  // white chairs and tables at the foot of the wall towards the sea, and two tables by the road
  for (const Z of [-1.1, 0.9]) setKioskTable(build, half + 0.9, Z);
  for (const [x, y] of ROADSIDE_TABLES)
    setKioskTable(createBuilder(x, y, groundHeight(x, y) + 0.3, 0.4, sharedTile(x, y)), 0, 0);
}

/** Builds what stood outside the shops. */
export function buildTownShops() {
  buildPostEntrance();
  dressHarbourKiosk();
}
