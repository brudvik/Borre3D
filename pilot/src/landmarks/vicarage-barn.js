/**
 * @file The barn of the vicarage, from the aerial photos of March 1954 and 19 July 1960.
 *
 * The long side with positive Z is towards the yard, and the gable with positive X is towards the garden.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, specialBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { openCowhouse } from '../indoors/vicarage-cowhouse.js';
import { openHayloft } from '../indoors/vicarage-hayloft.js';
import { STONE } from '../shading/masonry.js';

/** Height of the brick ground floor, in metres. */
const BRICK_TOP = 3;

/** Raised parts of the roof towards the yard: from, to, height of the eaves, and how far out they start. */
const RAISED_ROOFS = [
  [-18.4, -13.4, 8.3, 0],
  [-10.4, -6.5, 8.5, 1.1],
  [6.2, 10.1, 8.75, 1.5],
];

/** The ramp up to the hay loft: middle, half width, height at the wall, length, and height at its foot. */
const RAMP = { X: -15.8, half: 2, top: 3.4, length: 16, foot: 1.3 };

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
  build.box(length + 0.1, 1.8, width + 0.1, foundationStone, 0, -1.84, 0);
  openCowhouse([x, y, base, angle], [X, Z], { wall: brick, frame: white }, BRICK_TOP);
  const [floor, skin] = [RAMP.top, 0.06];
  const loft = { ramp: RAMP, bottom: BRICK_TOP - floor, eaves: eaves - floor, ridge: ridge - floor };
  openHayloft([x, y, base + floor, angle], [X + skin, Z + skin], { wall: red, frame: white }, loft);
  gables(build, red, -X - 0.06, X + 0.06, Z + 0.06, eaves, ridge);
  build.gableRoof(roofMat, -X, X, 0, Z, eaves, ridge, 0.6, 0.6);
  for (const e of [-1, 1]) {
    build.bargeboards(white, e * (X + 0.6), 0, Z, eaves, ridge, 0.6);
    build.box(0.09, eaves, 0.09, white, X - 0.15, 0, e * (Z + 0.12));
  }
  addGableOpenings(barn);
  addYardSide(barn);
  for (const a of [-16, -9.6, -3.2, 3.2, 9.6, 16]) addHatch(barn, 'l', a, eaves - 1.05, -Z);
  for (const part of RAISED_ROOFS) raiseRoof(barn, part);
  addRamp(barn);
  stepOnRamp([x, y, base, angle], Z);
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
 * The two gables: hatches, and a row of panes high up. What is in the brick wall is in vicarage-cowhouse.js.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addGableOpenings(barn) {
  const { build, X, eaves } = barn;
  for (const e of [-1, 1]) {
    for (const Z of [5.4, 0.1, -5.4]) addHatch(barn, 'g', Z, eaves - 1, e * X);
    build.window('g', 0, eaves + 1, eaves + 1.95, 4, e * (X + 0.06), { columns: 5 });
  }
}

/**
 * The side towards the yard: hatches under the eaves, and a small porch of brick.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addYardSide(barn) {
  const { build, Z, eaves, brick, roofMat, white, green } = barn;
  for (const a of [-10, -4, 2.6, 9.2, 15.6]) addHatch(barn, 'l', a, eaves - 1.15, Z);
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
 * The ramp to the hay loft, with walls of stone, rails and the white doors that stand open.
 *
 * @param {Object} barn - builder, measurements and materials
 */
function addRamp({ build, Z, white, green, dark }) {
  const { X, half, top, length, foot } = RAMP,
    deck = paint('#857c6c', { kind: 1, side: 2 }),
    stone = paint('#908b81', { kind: STONE.rubble, side: 2 }),
    far = Z + length,
    slope = Math.atan2(top - foot, length),
    heightAt = (o) => top - (o / length) * (top - foot);
  for (const e of [-1, 1]) {
    build.box(0.08, 2.85, 1.8, white, X + e * 1.86, top + 0.03, Z + 0.97);
    for (const y of [0.4, 1.4, 2.4]) build.box(0.03, 0.1, 1.7, dark, X + e * 1.81, top + y, Z + 0.97);
    build.face(
      stone,
      [X + e * half, -1.4, Z],
      [X + e * half, -1.4, far + 2],
      [X + e * half, foot, far],
      [X + e * half, top, Z],
    );
    const rail = X + e * (half - 0.1);
    for (let o = 2.1; o < length - 1; o += 1.9) build.box(0.1, 1, 0.1, deck, rail, heightAt(o), Z + o);
    const long = (length - 3) / Math.cos(slope);
    for (const y of [0.5, 0.92])
      build.box(0.05, 0.13, long, deck, rail, heightAt(length / 2 + 0.4) + y, Z + length / 2 + 0.4, slope);
  }
  build.face(deck, [X - half, top, Z], [X + half, top, Z], [X + half, foot, far], [X - half, foot, far]);
  // the doors into the room under the ramp, and its window
  for (const o of [1.5, 5.6]) {
    build.box(0.08, 1.9, 1.3, green, X + half + 0.03, -0.05, Z + o);
    build.box(0.05, 0.1, 1.5, white, X + half + 0.05, 1.86, Z + o);
  }
  build.window('g', Z + 3.6, 0.8, 1.5, 0.9, X + half, { columns: 2 });
}

/**
 * Lets the visitor walk up the ramp, and keeps everyone from walking through its walls.
 *
 * @param {number[]} place - of the barn: metres east and north, height, and direction
 * @param {number} Z - half width of the barn
 */
function stepOnRamp([x, y, base, angle], Z) {
  const { X, half, top, length, foot } = RAMP;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toGround = (a, b) => [x + cos * a + sin * b, y + sin * a - cos * b];
  const middle = Z + length / 2;
  addFloor({
    at: toGround(X, middle),
    angle,
    half: [half, length / 2],
    heights: [base + top, base + foot],
    along: 'z',
  });
  for (const e of [-1, 1])
    obstacles.push([...toGround(X + e * half, Z + length / 2 - 1.2), angle, 0.3, length / 2 - 1.2]);
}
