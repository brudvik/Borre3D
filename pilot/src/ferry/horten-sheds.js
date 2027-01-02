/**
 * @file The houses on the quays of Horten: the waiting room of the ferry, the warehouses and the kiosk.
 *
 * Places and sizes from the aerial photo of 14 June 1954. The waiting room looks as in photos from 1950 and 1966, and
 * the kiosk and the big warehouse as on a postcard from 1965 (Normann). The colours of the other sheds are assumed.
 * The warehouses by the north quay have ordinary house files, `data/horten/008.json` and `009.json`.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, signTexture, wallBox, whitePaint } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { QUAY_HEIGHT } from './berths.js';

/** Dark felt and slate on the roofs. */
const DARK_ROOF = paint('#4d4a47', { kind: 3, side: 2 });

/** Grey sheets on the roofs. */
const GREY_ROOF = paint('#8b8982', { kind: 3, side: 2 });

/** Doors and gates of brown planks. */
const BROWN_DOOR = paint('#6a4028', { kind: 1 });

/** The sheds with a gable roof: middle, angle, half length and width, eaves and ridge, wall, roof and gates. */
const SHEDS = [
  { at: [1966, 3231], angle: -0.3, half: [9, 10.4], eaves: 4.4, ridge: 8.2, wall: '#d6c79a', gates: 3 },
  {
    at: [1950.6, 3243.4],
    angle: -0.3,
    half: [5.8, 4.2],
    eaves: 3.2,
    ridge: 5,
    wall: '#7a3a30',
    gates: 1,
    dark: true,
  },
  { at: [1945.6, 3233.6], angle: -0.3, half: [4.4, 3.6], eaves: 2.8, ridge: 4.2, wall: '#cfcabb', gates: 1 },
];

/**
 * A warehouse of boards with sliding gates.
 *
 * @param {Object} shed - from SHEDS
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildWarehouse({ at: [x, y], angle, half: [a, b], eaves, ridge, wall, gates, dark }, parts) {
  const build = createBuilder(x, y, Math.max(groundHeight(x, y), QUAY_HEIGHT - 0.1), angle, parts);
  const boards = paint(wall, { kind: 1, side: 2 });
  build.box(2 * a + 0.16, 1.9, 2 * b + 0.16, foundationStone, 0, -1.6, 0);
  wallBox(build, boards, -a, a, -b, b, eaves);
  gables(build, boards, -a, a, b, eaves, ridge);
  build.gableRoof(dark ? DARK_ROOF : GREY_ROOF, -a, a, 0, b, eaves, ridge, 0.5, 0.45);
  for (const X of [-a - 0.42, a + 0.42]) build.bargeboards(whitePaint, X, 0, b, eaves, ridge, 0.5);
  for (const side of [-1, 1]) {
    for (let i = 0; i < gates; i++) {
      const X = gates == 1 ? 0 : (i - 1) * a * 0.62;
      build.box(2.9, 2.75, 0.08, BROWN_DOOR, X, 0.3, side * (b + 0.05));
      build.box(3.4, 0.14, 0.12, foundationStone, X, 3.05, side * (b + 0.08));
    }
    for (const X of gates == 1 ? [-a * 0.65, a * 0.65] : [-a * 0.31, a * 0.31])
      build.window('l', X, 1.7, 2.6, 1.1, side * b, { trim: whitePaint, columns: 3 });
    build.window('g', 0, eaves + 0.3, eaves + 1.4, 1, side * a, {
      trim: whitePaint,
      columns: 2,
      crossBars: 1,
    });
    build.box(0.08, 2.6, 2.6, BROWN_DOOR, side * (a + 0.05), 0.3, 0);
  }
  build.obstruct(0, 0, a + 0.3, b + 0.3);
}

/**
 * The waiting room: one storey, light yellow, with a low dark roof that covers those who wait outside.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildWaitingRoom(parts) {
  const build = createBuilder(1911.5, 3268.3, QUAY_HEIGHT, -0.43, parts);
  const [a, b, eaves, ridge] = [13.2, 3.3, 2.75, 4];
  const wall = paint('#e6dcb6', { kind: 2, side: 2 });
  build.box(2 * a + 0.16, 0.55, 2 * b + 0.16, foundationStone, 0, -0.35, 0);
  wallBox(build, wall, -a, a, -b, b, eaves);
  gables(build, wall, -a, a, b, eaves, ridge);
  build.gableRoof(DARK_ROOF, -a, a, 0, b, eaves, ridge, 1.25, 0.7);
  for (const X of [-a - 0.66, a + 0.66]) build.bargeboards(whitePaint, X, 0, b, eaves, ridge, 1.25);
  for (const side of [-1, 1]) {
    build.box(2 * a + 1.3, 0.16, 0.05, whitePaint, 0, eaves - 0.5, side * (b + 1.25));
    for (const X of [-9.6, -2.6, 4.4, 10.6]) {
      build.box(1.24, 2.2, 0.06, whitePaint, X, 0.15, side * (b + 0.02));
      build.box(1.02, 2.06, 0.08, BROWN_DOOR, X, 0.15, side * (b + 0.03));
    }
    for (const X of [-12, -7.4, -5.1, -0.2, 2, 7, 8.7])
      build.window('l', X, 1, 2.15, 1.15, side * b, { trim: whitePaint, columns: 2, crossBars: 1 });
    build.window('g', 0, 1, 2.15, 1.5, side * a, { trim: whitePaint, columns: 3 });
  }
  for (const X of [-8, 6]) {
    build.box(0.55, 1.5, 0.55, paint('#86503f', { kind: 6 }), X, ridge - 0.5, 0);
    build.box(0.7, 0.12, 0.7, foundationStone, X, ridge + 0.95, 0);
  }
  const sign = (text, wide) => {
    const map = signTexture(text, '#23416b', '#f3efe2', 1024, 96, '600 58px Arial,sans-serif', '#f3efe2');
    const board = standardMaterial({ map, roughness: 0.6 });
    board.userData.isGlass = 1;
    return [new THREE.PlaneGeometry(wide, wide * 0.094), board];
  };
  // the boards stand on the edge of the roof, since it would hide them from those who come close
  build.box(5.44, 0.52, 0.05, whitePaint, 0.9, 2.44, -b - 1.3);
  build.box(4.04, 0.4, 0.05, whitePaint, 0.9, 2.44, b + 1.3);
  build.add(...sign('A/S ALPHA   FERGEN MOSS – HORTEN', 5.4), 0.9, 2.7, -b - 1.33, 0, Math.PI);
  build.add(...sign('VENTESAL   BILLETTER', 4), 0.9, 2.64, b + 1.33);
  build.obstruct(0, 0, a + 0.25, b + 0.25);
}

/**
 * The white shed with a flat roof beside the station fence.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildFlatShed(parts) {
  const [x, y] = [1911, 3229.8];
  const build = createBuilder(x, y, QUAY_HEIGHT - 0.1, 1.24, parts);
  build.box(13.2, 3.4, 7.2, foundationStone, 0, -3.1, 0);
  build.box(13, 3.2, 7, paint('#dfdcd1', { kind: 5 }), 0, 0.1, 0);
  build.box(13.5, 0.22, 7.5, paint('#c9c7bf'), 0, 3.3, 0);
  for (const X of [-4, 0, 4]) build.window('l', X, 1.4, 2.4, 1.4, -3.5, { trim: whitePaint, columns: 3 });
  build.box(2.6, 2.5, 0.08, BROWN_DOOR, 3, 0.2, 3.52);
  build.obstruct(0, 0, 6.8, 3.8);
}

/**
 * The kiosk at the root of the small boats' pier: yellow, with a counter and a flat white roof. In 1954 it stood on the
 * promenade, and in 1964 out on the pier.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildPierKiosk(parts) {
  const [x, y, angle] = [1901.8, 3346.5, -0.65];
  const build = createBuilder(x, y, QUAY_HEIGHT, angle, parts);
  const yellow = paint('#e0b047', { kind: 1 });
  build.box(5.2, 0.95, 2.1, yellow, 0, 0, 0);
  build.box(5.06, 1.35, 1.96, paint('#2f3a3f', { roughness: 0.2 }), 0, 0.95, 0);
  for (const X of [-2.55, -1.5, -0.5, 0.5, 1.5, 2.55])
    for (const Z of [-1, 1]) build.box(0.1, 1.4, 0.1, whitePaint, X, 0.95, Z);
  build.box(5.3, 0.06, 0.4, whitePaint, 0, 0.97, -1.2);
  build.box(5.95, 0.2, 2.75, whitePaint, 0, 2.35, 0);
  build.box(5.99, 0.1, 2.79, yellow, 0, 2.4, 0);
  build.obstruct(0, 0, 2.7, 1.2);
}

/**
 * Builds the houses on the quays.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildHortenSheds(parts) {
  for (const shed of SHEDS) buildWarehouse(shed, parts);
  buildWaitingRoom(parts);
  buildFlatShed(parts);
  buildPierKiosk(parts);
}
