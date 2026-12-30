/**
 * @file Borre station and its goods shed.
 */
import { createBuilder } from '../core/builder.js';
import { chimneyBrick, foundationStone, placeSign, signTexture, specialBox } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { openBorreRooms } from '../indoors/borre-rooms.js';

/** Height of the walls that belong to the rooms on the ground floor. */
const LOW_STOREY = 3.4;

/** The door at the back, towards the church: where it is along the house, and the width of its steps. */
const BACK_DOOR = { X: 1.8, wide: 1.6, landing: 1, tread: 0.32 };

/**
 * The stone steps from the door at the back down to the grass. One can walk on them.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - of the house: metres east and north, height of the floor, and direction
 * @param {number} halfWidth - half width of the house
 */
function addBackSteps(build, [x, y, base, angle], halfWidth) {
  const { X, wide, landing, tread } = BACK_DOOR;
  const toGround = (Z) => [
    x + Math.cos(angle) * X + Math.sin(angle) * Z,
    y + Math.sin(angle) * X - Math.cos(angle) * Z,
  ];
  const edge = halfWidth + landing;
  const drop = base - groundHeight(...toGround(edge + 1));
  const count = Math.max(1, Math.round(drop / 0.18) - 1);
  const rise = drop / (count + 1);
  build.box(wide, drop + 0.3, landing, foundationStone, X, -drop - 0.3, halfWidth + landing / 2);
  for (let i = 1; i <= count; i++) {
    const high = drop + 0.3 - i * rise;
    build.box(wide - 0.1, high, tread, foundationStone, X, -drop - 0.3, edge + (i - 0.5) * tread);
  }
  const floor = { angle, along: 'z' };
  addFloor({
    ...floor,
    at: toGround(halfWidth + landing / 2),
    half: [wide / 2, landing / 2],
    heights: [base, base],
  });
  const long = (count + 0.5) * tread;
  addFloor({
    ...floor,
    at: toGround(edge + long / 2),
    half: [wide / 2, long / 2],
    heights: [base, base - drop],
  });
}

/**
 * The goods shed.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
function addGoodsShed({ X0, build, wallMat, roofMat, trim, darkMat, x, y, base, angle }) {
  const cx = -13.75,
    w2 = 2.65,
    h1 = 3,
    h2 = 5.1,
    a0 = cx - 6.15,
    a1 = X0;
  build.box(a1 - a0, 1, 2 * w2, foundationStone, (a0 + a1) / 2, -0.95, 0);
  for (const e of [-1, 1])
    build.face(wallMat, [a0, 0, e * w2], [a1, 0, e * w2], [a1, h1, e * w2], [a0, h1, e * w2]);
  build.face(wallMat, [a0, 0, -w2], [a0, 0, w2], [a0, h1, w2], [a0, h2, 0], [a0, h1, -w2]);
  build.gableRoof(roofMat, a0, a1 - 0.45, 0, w2, h1, h2, 0.5, 0.5);
  build.bargeboards(trim, a0 - 0.5, 0, w2, h1, h2, 0.5);
  // boards along the eaves, which end the roof against the wall of the station
  for (const e of [-1, 1])
    build.box(a1 - a0 + 0.5, 0.16, 0.05, trim, (a0 + a1 - 0.5) / 2, 2.55, e * (w2 + 0.48));
  for (const e of [-1, 1]) build.box(0.1, h1, 0.12, trim, a0 - 0.03, 0, e * (w2 - 0.05));
  const dx = cx - 1.6;
  build.box(1.9, 2.6, 0.08, darkMat, dx, 0.02, -w2 - 0.03);
  for (const e of [-1.02, 1.02]) build.box(0.13, 2.75, 0.1, trim, dx + e, 0, -w2 - 0.05);
  build.box(0.3, 0.42, 0.16, paint('#2f5b8c'), cx - 3.1, 1.05, -w2 - 0.12);
  for (const [u, f] of [
    [1.6, '#d8d2bf'],
    [2.4, '#c9c3ad'],
    [3.1, '#dcd6c5'],
  ])
    build.box(0.55, 0.42, 0.03, paint(f), cx + u, 1.75, -w2 - 0.04);
  build.obstruct(cx, 0, 6.5, w2 + 0.35);
  placeSign(
    new THREE.PlaneGeometry(1.9, 0.95),
    standardMaterial({
      map: signTexture('BORRE', '#efe9d8', '#23211d', 512, 256, '600 120px Arial,sans-serif', '#23211d'),
    }),
    x,
    y,
    base,
    angle,
    cx - 4.2,
    2.05,
    -w2 - 0.07,
    Math.PI,
  );
}

/**
 * Borre station: from Küenholdt's postcard (fb_268) and fb_270.
 */
export function buildStation() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('stasjon'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#c2a05a', { kind: 2, side: 2 }),
    trim = paint('#efece1'),
    // the colour picture from July 1960 shows red-brown tiles, and grey only on the goods shed
    roofMat = paint('#7a4a40', { kind: 3, side: 2 }),
    shedRoofMat = paint('#5f5d5e', { kind: 3, side: 2 }),
    darkMat = paint('#3a2622'),
    O = { trim, bars: trim, columns: 2, crossBars: 2 },
    halfWidth = width / 2,
    X0 = -length / 2,
    halfLength = length / 2;
  build.box(length + 0.1, 0.95, width + 0.1, foundationStone, 0, -0.95, 0);
  for (const e of [-1, 1])
    build.face(
      wallMat,
      [X0, LOW_STOREY, e * halfWidth],
      [halfLength, LOW_STOREY, e * halfWidth],
      [halfLength, eaves, e * halfWidth],
      [X0, eaves, e * halfWidth],
    );
  for (const X of [X0, halfLength]) {
    build.face(
      wallMat,
      [X, LOW_STOREY, -halfWidth],
      [X, LOW_STOREY, halfWidth],
      [X, eaves, halfWidth],
      [X, ridge, 0],
      [X, eaves, -halfWidth],
    );
    build.box(0.1, 0.16, width + 0.1, trim, X + Math.sign(X) * 0.03, 3.55, 0);
    for (const e of [-1, 1])
      build.box(0.12, eaves, 0.16, trim, X + Math.sign(X) * 0.03, 0, e * (halfWidth - 0.06));
  }
  build.gableRoof(roofMat, X0, halfLength, 0, halfWidth, eaves, ridge, 0.7, 0.75);
  for (const q of [X0 - 0.72, halfLength + 0.72]) {
    const s = Math.sign(q);
    build.bargeboards(trim, q, 0, halfWidth, eaves, ridge, 0.7);
    build.box(0.1, 0.14, 3.2, trim, q, ridge - 1.55, 0);
    build.box(0.1, 1.75, 0.14, trim, q, ridge - 1.65, 0);
    for (const e of [-1, 1]) {
      build.box(0.1, 0.12, 1.4, trim, q, ridge - 1.04, e * 0.62, e * 0.75);
      build.box(0.7, 0.12, 0.12, trim, q - s * 0.36, eaves - 0.04, e * (halfWidth - 0.05));
      build.box(0.9, 0.1, 0.1, trim, q - s * 0.42, eaves - 0.44, e * (halfWidth - 0.05), 0, 0, s * 0.82);
    }
  }
  for (const X of [X0, halfLength]) {
    for (const e of [-1.35, 1.35]) build.window('g', e, 4.75, 6.45, 0.95, X, O);
  }
  addBackSteps(build, [x, y, base, angle], halfWidth);
  // the roof over the platform
  build.face(
    roofMat,
    [X0 - 0.2, 4.2, -halfWidth],
    [halfLength + 0.2, 4.2, -halfWidth],
    [halfLength + 0.2, 3.45, -halfWidth - 2.6],
    [X0 - 0.2, 3.45, -halfWidth - 2.6],
  );
  build.box(length + 0.5, 0.18, 0.1, trim, 0, 3.3, -halfWidth - 2.6);
  // the brackets stand on the wall between the windows and the doors, and above the notice of the opening hours
  for (const q of [X0 + 0.1, -2.6, 2.6, halfLength - 0.1]) {
    build.box(0.12, 0.12, 2.5, trim, q, 3.3, -halfWidth - 1.25, -0.02);
    build.box(0.12, 0.12, 1.45, trim, q, 2.79, -halfWidth - 0.5, 0.785);
  }
  for (const X of [X0 - 0.2, halfLength + 0.2])
    build.box(0.08, 0.2, 2.7, trim, X, 3.72, -halfWidth - 1.3, -0.28);
  for (const a of [-2.9, 2.6]) {
    build.box(0.7, 1.9, 0.7, chimneyBrick, a, ridge - 0.6, 0);
    build.box(0.85, 0.16, 0.85, chimneyBrick, a, ridge + 1.3, 0);
    build.box(0.55, 0.25, 0.55, darkMat, a, ridge + 1.46, 0);
  }
  openBorreRooms([x, y, base, angle], [halfLength, halfWidth], { wall: wallMat, frame: trim });
  addGoodsShed({ X0, build, wallMat, roofMat: shedRoofMat, trim, darkMat, x, y, base, angle });
  placeSign(
    new THREE.PlaneGeometry(1.5, 0.42),
    standardMaterial({
      map: signTexture('BORRE', '#efece1', '#1d1c1a', 512, 144, '600 112px Arial,sans-serif', '#1d1c1a'),
    }),
    x,
    y,
    base,
    angle,
    X0 - 0.04,
    4.05,
    -2.9,
    -Math.PI / 2,
  );
  build.finish();
}
