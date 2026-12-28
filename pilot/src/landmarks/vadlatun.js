/**
 * @file Vadlatun, Kirkebakken 3.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, specialBox, wallBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';

/**
 * The porch towards the road: a gable over three wide panes above white panels. What is behind the panes is not known.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} wallMat - walls
 * @param {THREE.Material} roofMat - roof
 * @param {THREE.Material} trim - trim
 * @param {number} wall - where the long wall is, across the house
 */
function addRoadPorch(build, wallMat, roofMat, trim, wall) {
  const [middle, half, out, eaves, ridge] = [1, 2.45, 2.3, 2.75, 4.5];
  const front = wall + out;
  const pane = { trim, columns: 1, crossBars: 0, sill: false };
  build.box(2 * half + 0.1, 1.2, out, foundationStone, middle, -1.15, wall + out / 2);
  for (const e of [-1, 1]) {
    const X = middle + e * half;
    build.face(wallMat, [X, 0, wall], [X, 0, front], [X, eaves, front], [X, eaves, wall]);
    build.face(
      roofMat,
      [middle + e * (half + 0.3), eaves - 0.2, front + 0.3],
      [middle + e * (half + 0.3), eaves - 0.2, wall - 0.5],
      [middle, ridge, wall - 2.6],
      [middle, ridge, front + 0.3],
    );
    const length = Math.hypot(half + 0.3, ridge - eaves + 0.2);
    const turn = -e * Math.atan2(ridge - eaves + 0.2, half + 0.3);
    build.box(
      length,
      0.18,
      0.06,
      trim,
      middle + (e * (half + 0.3)) / 2,
      (eaves + ridge) / 2 - 0.2,
      front + 0.3,
      0,
      0,
      turn,
    );
    build.window('l', middle + e * 1.55, 1.05, 2.4, 1.3, front, pane);
  }
  build.face(
    wallMat,
    [middle - half, 0, front],
    [middle + half, 0, front],
    [middle + half, eaves, front],
    [middle, ridge - 0.05, front],
    [middle - half, eaves, front],
  );
  build.window('l', middle, 1.05, 2.4, 1.3, front, pane);
  build.box(1.3, 0.9, 0.05, trim, middle, 0.05, front + 0.03);
  build.box(1.8, 0.18, 0.9, foundationStone, middle, -0.15, front + 0.45);
  build.obstruct(middle, wall + out / 2, half + 0.3, out / 2 + 0.3);
}

/**
 * Vadlatun, Kirkebakken 3: the shape from the house as it stands today, and
 * the colours and the porch from the colour picture of July 1960 (Widerøe 2608).
 */
export function buildVadlatun() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('vadlatun'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#ebe8dd', { kind: 2, side: 2 }),
    trim = paint('#f3f1e9'),
    roofMat = paint('#7a4a40', { kind: 3, side: 2 }),
    O = { trim, columns: 2, crossBars: 2 },
    halfLength = length / 2,
    halfWidth = width / 2,
    o = 0.4,
    yy = eaves - 0.1,
    r = halfLength - 4.6;
  build.box(length + 0.05, 1.7, width + 0.05, foundationStone, 0, -1.65, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  for (const e of [-1, 1]) {
    build.face(
      roofMat,
      [-halfLength - o, yy, e * (halfWidth + o)],
      [halfLength + o, yy, e * (halfWidth + o)],
      [r, ridge, 0],
      [-r, ridge, 0],
    );
    build.face(
      roofMat,
      [e * (halfLength + o), yy, -halfWidth - o],
      [e * (halfLength + o), yy, halfWidth + o],
      [e * r, ridge, 0],
    );
    for (const X of [-halfLength, halfLength]) build.box(0.16, eaves, 0.16, trim, X, 0, e * halfWidth);
  }
  build.box(length + 2 * o, 0.14, width + 2 * o, trim, 0, yy - 0.16, 0);
  for (const X of [-7.1, -5.1, -2.5, 5.2, 7.4])
    build.window('l', X, 1.4, 3.35, 1.05, halfWidth, { ...O, sill: true });
  for (const X of [-8, -5, -2, 1]) build.window('l', X, 1.4, 3.35, 1.05, -halfWidth, O);
  for (const Z of [-2.4, 2.4]) build.window('g', Z, 1.4, 3.35, 1.05, -halfLength, O);
  build.window('g', -2.8, 1.4, 3.35, 1.05, halfLength, O);
  build.box(0.1, 2.5, 1.7, trim, halfLength + 0.02, 0.1, 1);
  build.box(0.1, 2.3, 1.4, paint('#5a4334'), halfLength + 0.06, 0.1, 1);
  build.box(1.4, 0.2, 2.4, foundationStone, halfLength + 0.7, -0.12, 1);
  // the dormer facing the road
  {
    const c = 6.2,
      g = 2.35,
      Z = halfWidth - 0.55,
      e0 = eaves + 1.75,
      top = ridge + 0.35;
    build.face(
      wallMat,
      [c - g, yy, Z],
      [c + g, yy, Z],
      [c + g, e0 - 0.3, Z],
      [c + g * 0.45, top - 0.9, Z],
      [c - g * 0.45, top - 0.9, Z],
      [c - g, e0 - 0.3, Z],
    );
    for (const e of [-1, 1]) {
      build.face(
        wallMat,
        [c + e * g, yy, Z],
        [c + e * g, yy, 0.8],
        [c + e * g, e0 - 0.3, 0.8],
        [c + e * g, e0 - 0.3, Z],
      );
      build.face(
        roofMat,
        [c + e * (g + 0.35), e0 - 0.65, Z + 0.4],
        [c + e * g * 0.45, top - 0.85, Z + 0.4],
        [c, top, Z - 0.7],
        [c, top, -0.3],
        [c + e * (g + 0.35), e0 - 0.65, 0.6],
      );
      build.box(
        Math.hypot(g * 0.55 + 0.35, top - e0 - 0.2),
        0.18,
        0.07,
        trim,
        c + e * (g * 0.725 + 0.175),
        (e0 + top) / 2 - 0.84,
        Z + 0.4,
        0,
        0,
        -e * Math.atan2(top - e0 - 0.2, g * 0.55 + 0.35),
      );
    }
    build.face(
      roofMat,
      [c - g * 0.45 - 0.1, top - 0.88, Z + 0.42],
      [c + g * 0.45 + 0.1, top - 0.88, Z + 0.42],
      [c, top, Z - 0.7],
    );
    build.window('l', c, eaves + 0.35, eaves + 1.55, 2.5, Z, { ...O, columns: 4, crossBars: 0 });
  }
  addRoadPorch(build, wallMat, roofMat, trim, halfWidth);
  const pale = paint('#bdbab2', { kind: 5 });
  for (const [X, high] of [
    [-2.9, 1.2],
    [2.5, 0.9],
  ]) {
    build.box(0.6, high, 0.6, pale, X, ridge - 0.5, 0.3);
    build.box(0.74, 0.12, 0.74, pale, X, ridge - 0.5 + high, 0.3);
  }
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
}
