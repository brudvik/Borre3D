/**
 * @file The vicarage: main house and long house.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, foundationStone, gables, specialBox, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';

/**
 * The vicarage: main house and long house from the aerial photo of 24 June 1959.
 */
export function buildVicarage() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('prest_hus'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#eeece4', { kind: 1, side: 2 }),
    trim = paint('#f4f2ea'),
    roofMat = paint('#a5a39e', { kind: 3, side: 2 }),
    t2 = paint('#8a8883', { kind: 3, side: 2 }),
    wall = paint('#e2dfd4'),
    O = { trim, columns: 2, crossBars: 2 },
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.05, 1.9, width + 0.05, foundationStone, 0, -1.8, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  gables(build, wallMat, -halfLength, halfLength, halfWidth, eaves, ridge);
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, ridge, 0.45, 0.4);
  for (const X of [-halfLength - 0.4, halfLength + 0.4])
    build.bargeboards(trim, X, 0, halfWidth, eaves, ridge, 0.45);
  for (let i = 0; i < 5; i++) {
    const X = -halfLength + 1.8 + i * 3.45;
    build.window('l', X, 3.75, 5.1, 0.95, halfWidth, O);
    build.window('l', X, 3.75, 5.1, 0.95, -halfWidth, O);
    if (i != 2) build.window('l', X, 0.95, 2.45, 1.05, -halfWidth, O);
    if (i < 1 || i > 3) build.window('l', X, 0.95, 2.45, 1.05, halfWidth, O);
  }
  build.box(1.3, 2.3, 0.1, paint('#5a4334'), 0, 0.05, -halfWidth - 0.03);
  build.box(2, 0.3, 1.2, foundationStone, 0, -0.25, -halfWidth - 0.6);
  for (const Z of [-2.4, 2.4])
    for (const f of [0, 1]) build.window('g', Z, 0.95 + f * 2.8, 2.4 + f * 2.8, 1, -halfLength, O);
  build.window('g', 0, eaves + 0.7, eaves + 2.1, 1.3, halfLength, { ...O, columns: 3 });
  build.window('g', 0, eaves + 0.7, eaves + 2.1, 1.2, -halfLength, O);
  // glazed veranda towards the garden
  {
    const a = -1.2,
      q = 2.6;
    build.box(2 * q, 0.9, 2.3, wallMat, a, -0.1, halfWidth + 1.15);
    build.window('l', a, 0.95, 2.15, 4.8, halfWidth + 2.3, {
      trim,
      columns: 6,
      crossBars: 1,
      glass: windowMaterial(1),
    });
    for (const e of [-1, 1])
      build.window('g', halfWidth + 1.15, 0.95, 2.15, 1.9, a + e * q, {
        trim,
        columns: 3,
        crossBars: 1,
        glass: windowMaterial(1),
      });
    build.box(2 * q, 0.16, 2.35, trim, a, 2.25, halfWidth + 1.15);
    build.face(
      t2,
      [a - q - 0.25, 2.4, halfWidth + 2.65],
      [a + q + 0.25, 2.4, halfWidth + 2.65],
      [a + q + 0.25, 3.4, halfWidth],
      [a - q - 0.25, 3.4, halfWidth],
    );
    for (let i = 0; i < 6; i++)
      build.box(1.4, 0.17, 0.32, foundationStone, a - q - 0.75, -0.05 - i * 0.17, halfWidth + 1 + i * 0.3);
    build.obstruct(a, halfWidth + 1.3, q + 0.3, 1.4);
  }
  // extension at the north end: masonry ground floor with a roof terrace
  build.box(4, 3.1, 7, wall, halfLength + 2, -0.1, 0.9);
  build.box(4, 0.7, 0.18, wall, halfLength + 2, 3, 4.35);
  build.box(0.18, 0.7, 7, wall, halfLength + 3.95, 3, 0.9);
  build.box(1.7, 2.5, 5.2, wallMat, halfLength + 0.85, 3, -0.4);
  build.face(
    roofMat,
    [halfLength + 2.1, 5.2, -3.3],
    [halfLength + 2.1, 5.2, 2.5],
    [halfLength, 6.0, 2.5],
    [halfLength, 6.0, -3.3],
  );
  build.box(0.08, 2, 0.9, paint('#3f332b'), halfLength + 1.72, 3.1, -1);
  build.window('g', 2.2, 0.9, 2.1, 1.1, halfLength + 4, O);
  build.window('g', -1.2, 0.9, 2.1, 1.1, halfLength + 4, O);
  chimney(build, halfLength + 2.6, -2.4, 3, 4.4, 0.65);
  chimney(build, 1.2, 0, ridge - 0.5, 1.7, 0.7);
  chimney(build, 4, 0, ridge - 0.5, 1.6, 0.7);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.obstruct(halfLength + 2, 0.9, 2.3, 3.8);
  build.finish();
}

/**
 * The long house of the vicarage, and its flagpole.
 */
export function buildVicarageWing() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('prest_lang'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#eeece4', { kind: 2, side: 2 }),
    trim = paint('#f4f2ea'),
    roofMat = paint('#7f5245', { kind: 3, side: 2 }),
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
    const X = halfLength - 1.4 - i * 3.03;
    if (i != 5) build.window('l', X, 0.95, 2.45, 0.95, -halfWidth, O);
    if (i != 3) build.window('l', X, 0.95, 2.45, 0.95, halfWidth, O);
  }
  build.box(1.2, 2.3, 0.1, paint('#5a4334'), halfLength - 1.4 - 5 * 3.03, 0.05, -halfWidth - 0.03);
  build.box(1.7, 0.3, 1.1, foundationStone, halfLength - 1.4 - 5 * 3.03, -0.25, -halfWidth - 0.55);
  build.box(1.2, 2.3, 0.1, paint('#5a4334'), halfLength - 1.4 - 3 * 3.03, 0.05, halfWidth + 0.03);
  build.box(1.7, 0.3, 1.1, foundationStone, halfLength - 1.4 - 3 * 3.03, -0.25, halfWidth + 0.55);
  for (const X of [-halfLength, halfLength]) {
    for (const Z of [-2.3, 2.3]) build.window('g', Z, 0.95, 2.4, 1, X, O);
    build.window('g', 0, eaves + 0.7, eaves + 2, 1, X, O);
  }
  chimney(build, 6.2, 0, ridge - 0.5, 1.6, 0.75);
  chimney(build, -3, 0, ridge - 0.5, 1.4, 0.75);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
  const fx = 303,
    fy = 83,
    flightHeight = groundHeight(fx, fy),
    fs = addMesh(new THREE.CylinderGeometry(0.05, 0.1, 13, 10), whitePaint);
  fs.position.set(fx, flightHeight + 6.5, -fy);
  const knob = addMesh(new THREE.SphereGeometry(0.13, 10, 8), paint('#c9a94c'));
  knob.position.set(fx, flightHeight + 13, -fy);
  obstacles.push([fx, fy, 0, 0.3, 0.3]);
}
