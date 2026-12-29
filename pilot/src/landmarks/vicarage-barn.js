/**
 * @file The barn of the vicarage, from the aerial photos of March 1954 and 19 July 1960.
 *
 * The long side with positive Z is towards the yard, and the gable with positive X is towards the garden.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, specialBox, wallBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** Height of the brick ground floor, in metres. */
const BRICK_TOP = 2.75;

/** Raised parts of the roof towards the yard: from, to, height of the eaves, and how far out they start. */
const RAISED_ROOFS = [
  [-18.4, -13.4, 8.3, 0],
  [-10.4, -6.5, 8.5, 1.1],
  [6.2, 10.1, 8.75, 1.5],
];

/** The ramp up to the hay loft: middle, half width, height at the wall and length. */
const RAMP = { X: -15.8, half: 2, top: 3.4, length: 15 };

/**
 * Builds the barn.
 */
export function buildVicarageBarn() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('prest_laave'),
    build = createBuilder(x, y, base, angle),
    red = paint('#74322f', { kind: 1, side: 2 }),
    brick = paint('#7c5a4d', { kind: 6, side: 2 }),
    roofMat = paint('#6f4f47', { kind: 3, side: 2 }),
    white = paint('#e6e3d8'),
    green = paint('#4e6a5c', { kind: 1 }),
    dark = paint('#241d1b'),
    X = length / 2,
    Z = width / 2,
    barn = { build, X, Z, eaves, ridge, red, brick, roofMat, white, green, dark };
  build.box(length + 0.1, 1.9, width + 0.1, foundationStone, 0, -1.85, 0);
  wallBox(build, brick, -X, X, -Z, Z, BRICK_TOP);
  wallBox(build, red, -X - 0.06, X + 0.06, -Z - 0.06, Z + 0.06, eaves, BRICK_TOP - 0.1);
  gables(build, red, -X - 0.06, X + 0.06, Z + 0.06, eaves, ridge);
  build.gableRoof(roofMat, -X, X, 0, Z, eaves, ridge, 0.6, 0.6);
  for (const e of [-1, 1]) {
    build.bargeboards(white, e * (X + 0.6), 0, Z, eaves, ridge, 0.6);
    build.box(0.09, eaves, 0.09, white, X - 0.15, 0, e * (Z + 0.12));
  }
  addGableOpenings(barn);
  addYardSide(barn);
  addFieldSide(barn);
  for (const part of RAISED_ROOFS) raiseRoof(barn, part);
  addRamp(barn);
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
  build.finish();
}

/**
 * A white hatch.
 *
 * @param {Object} barn - builder, measurements and materials
 * @param {string} side - 'l' for a long wall, 'g' for a gable
 * @param {number} a - position along the wall
 * @param {number} y0 - height of the lower edge
 * @param {number} pos - position of the wall
 */
function addHatch({ build, white }, side, a, y0, pos) {
  const out = pos + Math.sign(pos) * 0.09;
  if (side == 'l') build.box(1.1, 0.8, 0.06, white, a, y0, out);
  else build.box(0.06, 0.9, 1.15, white, out, y0, a);
}

/**
 * The two gables: windows in the brick wall, hatches, and a row of panes high up.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addGableOpenings(barn) {
  const { build, X, eaves, green } = barn;
  for (const Z of [6.1, 2.4, -1.5, -4.7]) build.window('g', Z, 0.95, 2, 1.3, X, { columns: 3 });
  build.box(0.1, 2.1, 1.05, green, X + 0.03, -0.1, -6.7);
  for (const e of [-1, 1]) {
    for (const Z of [5.4, 0.1, -5.4]) addHatch(barn, 'g', Z, eaves - 1, e * X);
    build.window('g', 0, eaves + 1, eaves + 1.95, 4, e * (X + 0.06), { columns: 5 });
  }
}

/**
 * The side towards the yard: hatches under the eaves, green doors, windows, and a small porch of brick.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addYardSide(barn) {
  const { build, Z, eaves, brick, roofMat, white, green, dark } = barn;
  for (const a of [-10, -4, 2.6, 9.2, 15.6]) addHatch(barn, 'l', a, eaves - 1.15, Z);
  build.box(1.9, 2.4, 0.1, dark, -10.6, -0.1, Z + 0.02);
  build.window('l', -7.4, 1, 1.95, 1.5, Z, { columns: 2 });
  build.box(2.6, 2.4, 0.12, green, -4.3, -0.1, Z + 0.03);
  build.box(0.06, 2.4, 0.05, dark, -4.3, -0.1, Z + 0.1);
  for (const a of [8.6, 12.2, 16]) build.window('l', a, 0.95, 2, 1.2, Z, { columns: 2 });
  // the porch
  const [from, to, out] = [0.4, 4.8, 3.3],
    middle = (from + to) / 2,
    front = Z + out;
  for (const X of [from, to]) build.face(brick, [X, -1, Z], [X, -1, front], [X, 2.7, front], [X, 2.7, Z]);
  build.face(
    brick,
    [from, -1, front],
    [to, -1, front],
    [to, 2.7, front],
    [middle, 3.9, front],
    [from, 2.7, front],
  );
  for (const [X, e] of [
    [from, -1],
    [to, 1],
  ])
    for (const [lift, mat, reach] of [
      [0.1, roofMat, 0.35],
      [-0.02, white, 0.38],
    ])
      build.face(
        mat,
        [X + e * 0.35, 2.51 + lift, Z],
        [X + e * 0.35, 2.51 + lift, front + reach],
        [middle, 3.9 + lift, front + reach],
        [middle, 3.9 + lift, Z],
      );
  build.box(1, 2, 0.1, green, middle - 0.9, -0.1, front + 0.02);
  build.window('g', Z + 1.6, 1, 1.9, 0.9, to, { columns: 2 });
  build.obstruct(middle, Z + out / 2, (to - from) / 2 + 0.3, out / 2 + 0.3);
}

/**
 * The side towards the field: small hatches under the eaves, and doors and windows in the brick wall.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addFieldSide(barn) {
  const { build, Z, eaves, dark } = barn;
  for (const a of [-16, -9.6, -3.2, 3.2, 9.6, 16]) addHatch(barn, 'l', a, eaves - 1.05, -Z);
  for (const a of [-15, -9.5, -4, 8]) build.window('l', a, 1, 1.85, 1.5, -Z, { columns: 3 });
  for (const a of [-12.3, 2, 13.5]) build.box(1.6, 2.3, 0.1, dark, a, -0.1, -Z - 0.03);
}

/**
 * A raised part of the roof, with white boards along its sides.
 *
 * @param {Object} barn - builder, measurements and materials
 * @param {Array<number>} part - from RAISED_ROOFS
 */
function raiseRoof({ build, Z, eaves, ridge, red, roofMat, white }, [from, to, top, inset]) {
  const slope = (ridge - eaves) / Z,
    front = Z - inset,
    foot = eaves + inset * slope,
    // the raised roof is flatter, and meets the roof of the barn near the ridge
    back = 1.2,
    meets = ridge - back * slope + 0.12,
    at = (o) => top + 0.1 + ((meets - top - 0.1) * (front - o)) / (front - back),
    out = front + 0.45,
    middle = (from + to) / 2;
  build.face(red, [from, foot - 0.1, front], [to, foot - 0.1, front], [to, top, front], [from, top, front]);
  if (inset) {
    build.box(to - from - 0.5, top - foot - 0.45, 0.05, white, middle, foot + 0.2, front + 0.02);
    build.window('l', middle, foot + 0.3, top - 0.35, to - from - 0.8, front + 0.03, {
      columns: 4,
      sill: false,
    });
  }
  for (const X of [from, to]) {
    build.face(red, [X, foot - 0.1, front], [X, top + 0.05, front], [X, meets, back]);
    build.face(
      white,
      [X, at(out) - 0.22, out],
      [X, at(out) + 0.03, out],
      [X, meets + 0.03, back],
      [X, meets - 0.2, back],
    );
    build.box(
      0.24,
      0.05,
      Math.hypot(out - back, meets - at(out)),
      white,
      X,
      (at(out) + meets) / 2 + 0.02,
      (out + back) / 2,
      Math.atan2(meets - at(out), out - back),
    );
  }
  build.face(roofMat, [from, at(out), out], [to, at(out), out], [to, meets, back], [from, meets, back]);
}

/**
 * The ramp to the hay loft, with walls of stone, and the open doors above it.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addRamp({ build, Z, white, green, dark }) {
  const { X, half, top, length } = RAMP,
    deck = paint('#857c6c', { kind: 1, side: 2 }),
    stone = paint('#908b81', { kind: STONE.rubble, side: 2 }),
    far = Z + length;
  build.box(3.6, 4.1, 0.08, dark, X, top, Z + 0.05);
  for (const e of [-1, 1]) {
    build.box(0.08, 3.9, 1.8, white, X + e * 1.9, top + 0.05, Z + 0.95);
    build.face(
      stone,
      [X + e * half, -1.4, Z],
      [X + e * half, -1.4, far],
      [X + e * half, -0.2, far],
      [X + e * half, top, Z],
    );
    for (let i = 0; i < 6; i++) {
      const o = 1.6 + i * 2;
      build.box(0.1, 1, 0.1, deck, X + e * (half - 0.1), top - (o / length) * (top + 0.2), Z + o);
    }
    build.face(
      deck,
      [X + e * (half - 0.1), top + 0.55, Z + 1.6],
      [X + e * (half - 0.1), top + 0.75, Z + 1.6],
      [X + e * (half - 0.1), top + 0.75 - (10 / length) * (top + 0.2), Z + 11.6],
      [X + e * (half - 0.1), top + 0.55 - (10 / length) * (top + 0.2), Z + 11.6],
    );
  }
  build.face(deck, [X - half, top, Z], [X + half, top, Z], [X + half, -0.2, far], [X - half, -0.2, far]);
  // a door into the room under the ramp
  build.box(0.1, 1.9, 1.5, green, X + half + 0.03, -0.1, Z + 1.7);
  build.obstruct(X, Z + 4.5, half + 0.2, 4.6);
}
