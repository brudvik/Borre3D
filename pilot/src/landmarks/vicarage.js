/**
 * @file The vicarage: main house and long house.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, foundationStone, gables, specialBox, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';
import { addFlag } from './flags.js';

/**
 * The main house, from the aerial photos of 24 June 1959 and 19 July 1960.
 */
export function buildVicarage() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('prest_hus'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#eeece4', { kind: 1, side: 2 }),
    trim = paint('#f4f2ea'),
    roofMat = paint('#8d6054', { kind: 3, side: 2 }),
    t2 = paint('#614a43', { kind: 3, side: 2 }),
    wall = paint('#e6e3d8', { kind: 5, side: 2 }),
    O = { trim, columns: 2, crossBars: 2 },
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.1, 2.3, width + 0.1, foundationStone, 0, -1.85, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  gables(build, wallMat, -halfLength, halfLength, halfWidth, eaves, ridge);
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, ridge, 0.45, 0.4);
  for (const X of [-halfLength - 0.4, halfLength + 0.4])
    build.bargeboards(trim, X, 0, halfWidth, eaves, ridge, 0.45);
  for (const X of [-7.2, -4.4, -0.4, 4.4, 7]) build.window('l', X, 4.45, 5.75, 0.95, halfWidth, O);
  for (const X of [-7.2, -4.4, 7]) build.window('l', X, 1.35, 2.8, 1.05, halfWidth, O);
  for (let i = 0; i < 5; i++) {
    const X = -halfLength + 1.9 + i * 3.7;
    build.window('l', X, 4.45, 5.75, 0.95, -halfWidth, O);
    if (i != 2) build.window('l', X, 1.35, 2.8, 1.05, -halfWidth, O);
  }
  build.box(1.3, 2.3, 0.1, paint('#5a4334'), 0, 0.05, -halfWidth - 0.03);
  build.box(2, 0.3, 1.2, foundationStone, 0, -0.25, -halfWidth - 0.6);
  // the gable towards the south has only two windows, low on the wall, and a tiny one under the ridge
  for (const Z of [-3.3, 2.6]) build.window('g', Z, 1.1, 2.6, 0.9, -halfLength, O);
  build.window('g', -0.1, 7, 7.4, 0.35, -halfLength, { trim });
  build.window('g', 0, eaves + 0.65, eaves + 1.95, 1.3, halfLength, { ...O, columns: 3 });
  addVicarageVeranda(build, { wallMat, trim, roofMat: t2 }, halfWidth);
  addVicarageNorthEnd(build, { wallMat, wall, trim, roofMat, windows: O }, halfLength, halfWidth);
  for (const X of [-1.2, 2.7]) {
    build.box(0.75, 1.7, 0.75, paint('#cbc5b7', { kind: 5 }), X, ridge - 0.5, 0);
    build.box(0.9, 0.12, 0.9, foundationStone, X, ridge + 1.2, 0);
  }
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
}

/**
 * The glazed veranda towards the garden, on white lattice, with steps down to the garden.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} materials - walls, trim and roof
 * @param {number} halfWidth - half the width of the house
 */
function addVicarageVeranda(build, { wallMat, trim, roofMat }, halfWidth) {
  const a = 0.1,
    q = 3.5,
    out = 2.5,
    front = halfWidth + out,
    panes = { trim, crossBars: 1, glass: windowMaterial(1) };
  build.box(2 * q, 1.3, out, wallMat, a, 0.1, halfWidth + out / 2);
  addVicarageLattice(build, trim, a, q, front + 0.02);
  build.window('l', a, 1.45, 2.5, 2 * q - 0.4, front, { ...panes, columns: 8 });
  for (const e of [-1, 1])
    build.window('g', halfWidth + out / 2, 1.45, 2.5, out - 0.4, a + e * q, { ...panes, columns: 3 });
  build.box(2 * q, 0.2, out, trim, a, 2.6, halfWidth + out / 2);
  build.face(
    roofMat,
    [a - q - 0.25, 2.8, front + 0.35],
    [a + q + 0.25, 2.8, front + 0.35],
    [a + q + 0.25, 4, halfWidth],
    [a - q - 0.25, 4, halfWidth],
  );
  for (const e of [-1, 1])
    build.face(
      wallMat,
      [a + e * q, 2.7, halfWidth],
      [a + e * q, 2.7, front],
      [a + e * q, 2.85, front],
      [a + e * q, 3.95, halfWidth],
    );
  for (let i = 0; i < 8; i++)
    build.box(1.5, 0.17, 0.32, foundationStone, a + 0.7, 0.55 - i * 0.17, front + 0.17 + i * 0.3);
  build.obstruct(a, halfWidth + out / 2, q + 0.3, out / 2 + 0.2);
}

/**
 * The north end: a narrow part of two storeys with a lean-to roof, and a lower part with a roof terrace that
 * reaches the gable of the long house.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} materials - walls, trim, roof and the look of the windows
 * @param {number} halfLength - half the length of the main house
 * @param {number} halfWidth - half its width
 */
function addVicarageNorthEnd(build, { wallMat, wall, trim, roofMat, windows }, halfLength, halfWidth) {
  const back = -4.05, // the gable of the long house
    tall = halfLength + 2.4,
    end = halfLength + 6.6,
    middle = (halfWidth + back) / 2,
    [high, low] = [6, 4.85];
  build.box(end - halfLength, 4, halfWidth - back, wall, (halfLength + end) / 2, -1.55, middle);
  build.box(end - tall, 0.6, 0.18, wall, (tall + end) / 2, 2.45, halfWidth - 0.09);
  build.box(0.18, 0.6, halfWidth - back, wall, end - 0.09, 2.45, middle);
  build.box(tall - halfLength, low, halfWidth - back, wallMat, (halfLength + tall) / 2, 0, middle);
  for (const Z of [back, halfWidth])
    build.face(wallMat, [halfLength, low, Z], [tall, low, Z], [halfLength, high, Z]);
  const slope = (high - low) / (tall - halfLength),
    edge = [tall + 0.35, low + 0.06 - 0.35 * slope];
  for (const [mat, lift] of [
    [roofMat, 0.06],
    [trim, -0.06],
  ])
    build.face(
      mat,
      [edge[0], edge[1] + lift, back],
      [edge[0], edge[1] + lift, halfWidth + 0.35],
      [halfLength, high + 0.06 + lift, halfWidth + 0.35],
      [halfLength, high + 0.06 + lift, back],
    );
  build.face(
    trim,
    [edge[0], edge[1] - 0.16, halfWidth + 0.35],
    [edge[0], edge[1] + 0.06, halfWidth + 0.35],
    [halfLength, high + 0.12, halfWidth + 0.35],
    [halfLength, high - 0.1, halfWidth + 0.35],
  );
  const X = halfLength + 1;
  build.window('l', X, 4.05, 5.3, 0.95, halfWidth, windows);
  build.window('l', X, 1.25, 2.55, 1.05, halfWidth, windows);
  build.window('l', tall + 2, 0.75, 1.95, 1, halfWidth, windows);
  build.box(0.08, 2, 0.9, paint('#3f332b'), tall + 0.02, 2.5, 1.6); // the door to the terrace
  chimney(build, halfLength + 0.9, back + 0.6, low, 2, 0.65);
  build.obstruct((halfLength + end) / 2, middle, (end - halfLength) / 2 + 0.2, (halfWidth - back) / 2 + 0.2);
}

/**
 * White lattice under the veranda.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} trim - white paint
 * @param {number} a - middle of the veranda
 * @param {number} q - half its length
 * @param {number} Z - position across the house
 */
function addVicarageLattice(build, trim, a, q, Z) {
  const dark = paint('#4b463e');
  build.box(2 * q, 1.5, 0.04, dark, a, -0.75, Z - 0.03);
  for (let X = a - q + 0.3; X < a + q - 0.2; X += 0.42)
    for (const e of [-1, 1]) build.box(0.05, 1.5, 0.03, trim, X, -0.75, Z, 0, 0, e * 0.7);
  for (const Y of [-0.75, 0.72]) build.box(2 * q, 0.1, 0.06, trim, a, Y, Z);
}

/**
 * The long house of the vicarage, and its flagpole.
 */
export function buildVicarageWing() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('prest_lang'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#eeece4', { kind: 2, side: 2 }),
    trim = paint('#f4f2ea'),
    roofMat = paint('#6b4d45', { kind: 3, side: 2 }),
    O = { trim, columns: 2, crossBars: 2 },
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.05, 1.9, width + 0.05, foundationStone, 0, -1.8, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  gables(build, wallMat, -halfLength, halfLength, halfWidth, eaves, ridge);
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, ridge, 0.45, 0.4);
  for (const X of [-halfLength - 0.4, halfLength + 0.4])
    build.bargeboards(trim, X, 0, halfWidth, eaves, ridge, 0.45);
  for (let i = 0; i < 8; i++) {
    const X = halfLength - 1.4 - i * 2.8;
    if (i != 5) build.window('l', X, 0.95, 2.45, 0.95, -halfWidth, O);
    if (i != 3) build.window('l', X, 0.95, 2.45, 0.95, halfWidth, O);
  }
  build.box(1.2, 2.3, 0.1, paint('#5a4334'), halfLength - 1.4 - 5 * 2.8, 0.05, -halfWidth - 0.03);
  build.box(1.7, 0.3, 1.1, foundationStone, halfLength - 1.4 - 5 * 2.8, -0.25, -halfWidth - 0.55);
  build.box(1.2, 2.3, 0.1, paint('#5a4334'), halfLength - 1.4 - 3 * 2.8, 0.05, halfWidth + 0.03);
  build.box(1.7, 0.3, 1.1, foundationStone, halfLength - 1.4 - 3 * 2.8, -0.25, halfWidth + 0.55);
  for (const Z of [-2.3, 2.3]) build.window('g', Z, 0.95, 2.4, 1, -halfLength, O);
  build.window('g', 0, eaves + 0.7, eaves + 2, 1, -halfLength, O);
  // the gable towards the garden is hidden behind the main house, except for this window
  build.window('g', 0, eaves + 0.8, eaves + 2.2, 1.1, halfLength, O);
  chimney(build, 6.2, 0, ridge - 0.5, 1.6, 0.75);
  chimney(build, -3, 0, ridge - 0.5, 1.4, 0.75);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
  const [fx, fy, height] = [295.6, 77, 13];
  const flagGround = groundHeight(fx, fy);
  const pole = addMesh(new THREE.CylinderGeometry(0.05, 0.1, height, 10), whitePaint);
  pole.position.set(fx, flagGround + height / 2, -fy);
  const knob = addMesh(new THREE.SphereGeometry(0.13, 10, 8), paint('#c9a94c'));
  knob.position.set(fx, flagGround + height, -fy);
  addFlag(fx, fy, flagGround + height, height);
  obstacles.push([fx, fy, 0, 0.3, 0.3]);
}
