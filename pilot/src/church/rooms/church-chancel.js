/**
 * @file What stands in the chancel: the altar with its carved pictures, the ring around it, and the priest's
 * pew.
 */
import { churchBrass, churchPaint, churchPicture, paintedMarble } from './church-paint.js';
import { CHANCEL } from './church-plan.js';
import { cutOut, turned } from './church-shapes.js';
import { RING, DAIS_HEIGHT, buildAltarRing } from './church-altar-ring.js';

/** The altar: front, back, half its width, and the top. */
const ALTAR = { front: 16.62, back: 17.45, half: 0.98, top: 1.2 };

/**
 * The altar table with its cloths, the candles, the Bible, and the altarpiece behind it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {function(number[]): void} addFlame - puts a flame on a candle
 */
function buildAltar(build, addFlame) {
  const { front, back, half, top } = ALTAR;
  const [X, Z] = [(front + back) / 2, RING.Z];
  const low = CHANCEL.floor + DAIS_HEIGHT;
  build.box(back - front, top - low - 0.03, 2 * half, churchPaint('#3a4c33'), X, low, Z);
  // the cloth hangs in folds, with a gold edge and fringes
  const green = churchPaint('#3f5c37', { roughness: 0.95 });
  for (let i = 0; i < 30; i++) {
    const at = Z - half + ((i + 0.5) * 2 * half) / 30;
    build.box(
      0.02 + 0.012 * (i % 3),
      top - low - 0.14,
      (2 * half) / 30 + 0.004,
      green,
      front - 0.008,
      low + 0.1,
      at,
    );
  }
  const gold = churchPaint('#b7964a');
  build.box(0.022, 0.07, 2 * half, gold, front - 0.012, low + 0.04, Z);
  for (const e of [-1, 1])
    build.box(0.024, top - low - 0.2, 0.05, gold, front - 0.022, low + 0.12, Z + e * (half - 0.13));
  build.box(back - front + 0.04, 0.03, 2 * half + 0.06, churchPaint('#ebe8df'), X, top - 0.03, Z);
  const lace = churchPicture('altar-lace', { transparent: true, side: 2 });
  const drop = 0.44;
  build.add(
    new THREE.PlaneGeometry(2 * half + 0.05, drop),
    lace,
    front - 0.05,
    top - drop / 2,
    Z,
    0,
    -Math.PI / 2,
  );
  for (const e of [-1, 1])
    build.add(new THREE.PlaneGeometry(back - front, drop), lace, X, top - drop / 2, Z + e * (half + 0.035));
  const brass = churchBrass();
  for (const e of [-1, 1]) {
    const stick = [
      [0.1, 0],
      [0.1, 0.02],
      [0.03, 0.06],
      [0.045, 0.12],
      [0.02, 0.17],
      [0.035, 0.24],
      [0.055, 0.29],
      [0.06, 0.31],
    ];
    const at = Z + e * 0.56;
    build.add(turned(stick), brass, front + 0.3, top, at);
    build.add(
      new THREE.CylinderGeometry(0.031, 0.031, 0.52, 12),
      churchPaint('#eee9da'),
      front + 0.3,
      top + 0.57,
      at,
    );
    addFlame([front + 0.3, top + 0.85, at]);
  }
  // the open Bible on its stand
  const paper = churchPaint('#e4dcc6');
  for (const e of [-1, 1])
    build.box(0.34, 0.035, 0.25, paper, front + 0.33, top + 0.1, Z + e * 0.125, e * 0.1, 0, 0.42);
  build.box(0.36, 0.02, 0.54, churchPaint('#3d2a1c'), front + 0.34, top + 0.075, Z, 0, 0, 0.42);
  build.box(0.1, 0.16, 0.4, churchPaint('#5a3f28'), front + 0.44, top, Z);
  const wide = 2.62;
  const picture = churchPicture('altarpiece', { alphaTest: 0.5, side: 2, roughness: 0.5, metalness: 0.15 });
  const height = (wide * 1232) / 1024;
  cutOut(build, picture, [wide, height], [back - 0.18, top - 0.02, Z], -Math.PI / 2, {
    thickness: 0.03,
    layers: 2,
  });
  // from behind one sees the bare wood, and what holds it up
  const bare = churchPicture('altarpiece', { alphaTest: 0.5, side: 2, roughness: 0.95, color: '#4a3528' });
  cutOut(build, bare, [wide, height], [back - 0.13, top - 0.02, Z], -Math.PI / 2, {
    thickness: 0.12,
    layers: 5,
  });
  for (const e of [-1, 1]) build.box(0.05, 2.3, 0.08, churchPaint('#4a3628'), back + 0.02, top, Z + e * 0.42);
  for (const y of [0.35, 1.5]) build.box(0.04, 0.1, 1.5, churchPaint('#4a3628'), back + 0.02, top + y, Z);
}

/**
 * The priest's pew by the arch, with four columns that carry a cornice.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildPriestPew(house) {
  const build = house.inner;
  const floor = CHANCEL.floor;
  const [X0, X1, Z0, Z1] = [9.85, 11.12, 1.62, 2.56];
  const [middle, length] = [(X0 + X1) / 2, X1 - X0];
  const red = churchPaint('#7b3327');
  const [slant, dark] = [paintedMarble('slant'), churchPaint('dark')];
  build.box(length, 1.0, 0.05, red, middle, floor, Z0);
  build.box(0.05, 1.0, Z1 - Z0, red, X1, floor, (Z0 + Z1) / 2);
  for (const e of [-1, 1]) {
    build.box(0.5, 0.68, 0.02, dark, middle + e * 0.3, floor + 0.1, Z0 - 0.03);
    build.box(0.38, 0.56, 0.02, slant, middle + e * 0.3, floor + 0.16, Z0 - 0.036);
  }
  build.box(0.02, 0.56, 0.56, slant, X1 + 0.03, floor + 0.16, (Z0 + Z1) / 2);
  build.box(length + 0.04, 0.16, 0.08, paintedMarble('dark'), middle, floor + 0.84, Z0);
  build.box(length + 0.14, 0.05, 0.2, slant, middle, floor + 1.0, Z0);
  build.box(0.2, 0.05, Z1 - Z0, slant, X1, floor + 1.0, (Z0 + Z1) / 2);
  for (const [X, Z] of [
    [X0 + 0.08, Z0],
    [X1 - 0.02, Z0],
    [X0 + 0.08, Z1 - 0.1],
    [X1 - 0.02, Z1 - 0.1],
  ]) {
    const column = [
      [0.075, 0],
      [0.075, 0.04],
      [0.045, 0.07],
      [0.06, 0.14],
      [0.045, 0.86],
      [0.06, 0.9],
      [0.075, 0.96],
    ];
    build.add(turned(column, 8), slant, X, floor + 1.05, Z);
    build.box(0.15, 0.08, 0.15, dark, X, floor + 2.0, Z);
  }
  for (const [y, h, more, material] of [
    [2.08, 0.1, 0.0, red],
    [2.18, 0.06, 0.06, dark],
    [2.24, 0.05, 0.13, slant],
  ]) {
    for (const Z of [Z0, Z1 - 0.1])
      build.box(length + 2 * more, h, 0.09 + 2 * more, material, middle, floor + y, Z);
    for (const X of [X0 + 0.05, X1])
      build.box(0.09 + 2 * more, h, Z1 - Z0, material, X, floor + y, (Z0 + Z1) / 2);
  }
  build.box(0.4, 0.04, 0.75, churchPaint('pale'), X0 + 0.3, floor + 0.45, 2.1);
  house.block(middle, 2.1, length / 2 + 0.05, 0.5, 0, 1.6);
}

/**
 * Builds everything in the chancel that stands on the floor or hangs on the walls.
 *
 * @param {Object} house - from createOpenHouse
 * @param {function(number[]): void} addFlame - puts a flame on a candle
 */
export function furnishChancel(house, addFlame) {
  const build = house.inner;
  buildAltarRing(house);
  buildAltar(build, addFlame);
  buildPriestPew(house);
  const { floor, north, south } = CHANCEL;
  const [pale, brown] = [churchPaint('pale'), churchPaint('#643b30')];
  for (const [X, length, Z, e] of [
    [12.0, 3.4, north, 1],
    [13.2, 1.7, south, -1],
  ]) {
    build.box(length, 0.05, 0.38, brown, X, floor + 0.42, Z + e * 0.22);
    build.box(length, 0.52, 0.04, pale, X, floor + 0.47, Z + e * 0.03);
    build.box(length, 0.04, 0.07, brown, X, floor + 0.99, Z + e * 0.04);
    for (const u of [-0.5, 0, 0.5])
      build.box(0.05, 0.42, 0.34, pale, X + u * (length - 0.1), floor, Z + e * 0.2);
    house.block(X, Z + e * 0.2, length / 2, 0.24, 0, 1.6);
  }
  // Christ as a man of sorrows, on the north wall, and the small cupboard in the wall beside it
  build.box(0.72, 1.07, 0.04, churchPaint('#2a2019'), 14.75, 1.72, north + 0.03);
  build.add(new THREE.PlaneGeometry(0.68, 1.03), churchPicture('painting'), 14.75, 2.255, north + 0.055);
  build.box(0.3, 0.46, 0.012, churchPaint('#4b4742'), 16.0, 1.45, north + 0.006);
}
