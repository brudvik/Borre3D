/**
 * @file Borre station and its goods shed.
 */
import { createBuilder } from '../core/builder.js';
import { chimneyBrick, foundationStone, placeSign, signTexture, specialBox } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';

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
  for (const e of [-1, 1]) build.box(0.1, h1, 0.12, trim, a0 - 0.03, 0, e * (w2 - 0.05));
  const dx = cx - 1.6;
  build.box(1.9, 2.6, 0.08, darkMat, dx, 0.02, -w2 - 0.03);
  for (const e of [-1.02, 1.02]) build.box(0.13, 2.75, 0.1, trim, dx + e, 0, -w2 - 0.05);
  build.box(1.5, 0.42, 0.55, darkMat, cx + 3.4, 0, -w2 - 0.6);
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
    roofMat = paint('#6b635f', { kind: 3, side: 2 }),
    darkMat = paint('#3a2622'),
    O = { trim, bars: trim, columns: 2, crossBars: 2 },
    halfWidth = width / 2,
    X0 = -length / 2,
    halfLength = length / 2;
  build.box(length + 0.1, 1, width + 0.1, foundationStone, 0, -0.95, 0);
  for (const e of [-1, 1])
    build.face(
      wallMat,
      [X0, 0, e * halfWidth],
      [halfLength, 0, e * halfWidth],
      [halfLength, eaves, e * halfWidth],
      [X0, eaves, e * halfWidth],
    );
  for (const X of [X0, halfLength]) {
    build.face(
      wallMat,
      [X, 0, -halfWidth],
      [X, 0, halfWidth],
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
    build.box(0.1, 0.14, 3.7, trim, q, ridge - 1.55, 0);
    build.box(0.1, 1.75, 0.14, trim, q, ridge - 1.65, 0);
    for (const e of [-1, 1]) {
      build.box(0.1, 0.12, 1.5, trim, q, ridge - 1.2, e * 0.75, e * 0.75);
      build.box(0.7, 0.12, 0.12, trim, q - s * 0.36, eaves - 0.1, e * (halfWidth - 0.05));
      build.box(0.75, 0.1, 0.1, trim, q - s * 0.4, eaves - 0.55, e * (halfWidth - 0.05), 0, 0, s * 0.8);
    }
  }
  for (const X of [X0, halfLength]) {
    for (const e of [-1.35, 1.35]) build.window('g', e, 4.75, 6.45, 0.95, X, O);
    build.window('g', -3.05, 1.05, 2.95, 0.95, X, O);
  }
  build.window('g', 2.6, 1.05, 2.95, 0.95, halfLength, O);
  for (const a of [-5, -1.7, 1.7, 5.1]) build.window('l', a, 1, 2.95, 1, -halfWidth, O);
  for (const a of [-3.4, 3.4]) {
    build.box(1.15, 2.5, 0.1, trim, a, 0.05, -halfWidth - 0.03);
    build.box(0.95, 2.3, 0.1, darkMat, a, 0.05, -halfWidth - 0.06);
  }
  for (const a of [-4.6, -1.3, 4.6]) build.window('l', a, 1, 2.95, 1, halfWidth, O);
  build.box(1.15, 2.5, 0.1, trim, 1.8, 0.05, halfWidth + 0.03);
  build.box(0.95, 2.3, 0.1, darkMat, 1.8, 0.05, halfWidth + 0.06);
  build.box(1.6, 0.25, 1, foundationStone, 1.8, -0.25, halfWidth + 0.5);
  // the roof over the platform
  build.face(
    roofMat,
    [X0 - 0.2, 4.2, -halfWidth],
    [halfLength + 0.2, 4.2, -halfWidth],
    [halfLength + 0.2, 3.45, -halfWidth - 2.6],
    [X0 - 0.2, 3.45, -halfWidth - 2.6],
  );
  build.box(length + 0.5, 0.18, 0.1, trim, 0, 3.3, -halfWidth - 2.6);
  for (const q of [X0 + 0.1, -2.2, 2.2, halfLength - 0.1]) {
    build.box(0.12, 0.12, 2.5, trim, q, 3.3, -halfWidth - 1.25, -0.02);
    build.box(0.12, 0.12, 2.4, trim, q, 2.62, -halfWidth - 0.8, 0.8);
  }
  for (const X of [X0 - 0.2, halfLength + 0.2])
    build.box(0.08, 0.2, 2.7, trim, X, 3.72, -halfWidth - 1.3, -0.28);
  for (const a of [-2.9, 2.6]) {
    build.box(0.7, 1.9, 0.7, chimneyBrick, a, ridge - 0.6, 0);
    build.box(0.85, 0.16, 0.85, chimneyBrick, a, ridge + 1.3, 0);
    build.box(0.55, 0.25, 0.55, darkMat, a, ridge + 1.46, 0);
  }
  build.obstruct(0, 0, length / 2 + 0.35, halfWidth + 0.35);
  addGoodsShed({ X0, build, wallMat, roofMat, trim, darkMat, x, y, base, angle });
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
