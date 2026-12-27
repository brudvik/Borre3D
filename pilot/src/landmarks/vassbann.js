/**
 * @file The farm Vassbånn, and the two large barns.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, foundationStone, gables, specialBox, wallBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';

/**
 * Barns: red boarding, white hatches under the eaves and in the gable.
 *
 * @param {string} name - name of the house
 * @param {string} wallColour - CSS colour of the walls
 */
export function addBarn(name, wallColour) {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox(name),
    build = createBuilder(x, y, base, angle),
    wallMat = paint(wallColour.wall, { kind: 1, side: 2 }),
    roofMat = paint(wallColour.roof, { kind: 3, side: 2 }),
    whiteMat = paint('#e6e3d8'),
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.05, 1.9, width + 0.05, foundationStone, 0, -1.85, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  gables(build, wallMat, -halfLength, halfLength, halfWidth, eaves, ridge);
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, ridge, 0.6, 0.6);
  for (const X of [-halfLength - 0.6, halfLength + 0.6])
    build.bargeboards(whiteMat, X, 0, halfWidth, eaves, ridge, 0.6);
  const hatch = (s, a, Y, W, H, pos) =>
    s == 'l'
      ? build.box(W, H, 0.06, whiteMat, a, Y, pos + Math.sign(pos) * 0.03)
      : build.box(0.06, H, W, whiteMat, pos + Math.sign(pos) * 0.03, Y, a);
  wallColour.extras(build, hatch, halfLength, halfWidth, eaves, ridge, whiteMat);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
}

/**
 * Vassbånn, Kirkebakken 7: the farmhouse with its broken hipped roof, as it stands today.
 */
export function buildVassbann() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('vassbaann'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#eceae2', { kind: 2, side: 2 }),
    trim = paint('#8d979c'),
    whiteMat = paint('#f1efe6'),
    roofMat = paint('#5b5653', { kind: 3, side: 2 }),
    darkMat = paint('#6f787c'),
    O = { trim, bars: whiteMat, columns: 2, crossBars: 1 },
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.04, 1.7, width + 0.04, foundationStone, 0, -1.66, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  for (const X of [-halfLength, halfLength, -5.6, 5.6])
    for (const e of [-1, 1])
      build.box(
        0.2,
        eaves,
        0.05,
        whiteMat,
        X - Math.sign(X) * (Math.abs(X) == halfLength ? 0.1 : 0),
        0,
        e * (halfWidth + 0.02),
      );
  const ring = (a0, b0, y0, a1, b1, y1) => {
    for (const e of [-1, 1]) {
      build.face(roofMat, [-a0, y0, e * b0], [a0, y0, e * b0], [a1, y1, e * b1], [-a1, y1, e * b1]);
      build.face(roofMat, [e * a0, y0, -b0], [e * a0, y0, b0], [e * a1, y1, b1], [e * a1, y1, -b1]);
    }
  };
  ring(halfLength + 0.5, halfWidth + 0.5, eaves - 0.08, halfLength - 2.1, halfWidth - 2.1, 5.35);
  build.box(length + 1, 0.14, width + 1, whiteMat, 0, eaves - 0.2, 0);
  build.box(length - 4.1, 0.42, width - 4.1, whiteMat, 0, 5.25, 0);
  ring(halfLength - 1.85, halfWidth - 1.85, 5.62, halfLength - 1.85 - (halfWidth - 1.85), 0.02, ridge);
  for (const X of [-8.6, -6.6, -4, 4, 6.3, 8.7]) build.window('l', X, 0.85, 2.45, 1.15, halfWidth, O);
  for (const e of [-1, 1]) build.window('l', e * 1.3, 0.85, 2.35, 0.5, halfWidth, { ...O, columns: 1 });
  build.box(1.75, 2.5, 0.08, trim, 0, 0.05, halfWidth);
  build.box(1.45, 2.3, 0.08, darkMat, 0, 0.05, halfWidth + 0.05);
  build.box(0.05, 2.3, 0.03, trim, 0, 0.05, halfWidth + 0.1);
  for (const u of [-0.36, 0.36])
    for (const v of [0.2, 1.25]) build.box(0.5, 0.85, 0.03, paint('#7d878b'), u, v, halfWidth + 0.1);
  build.box(2.4, 0.2, 1.2, foundationStone, 0, -0.18, halfWidth + 0.65);
  build.box(3, 0.2, 1.9, foundationStone, 0, -0.38, halfWidth + 0.95);
  for (const X of [-7.5, -4.5, -1, 3, 6.8]) build.window('l', X, 0.85, 2.45, 1.1, -halfWidth, O);
  for (const Z of [-2.6, 0, 2.6])
    for (const X of [-halfLength, halfLength]) build.window('g', Z, 0.85, 2.45, 1.1, X, O);
  chimney(build, -4.2, 0, ridge - 0.4, 1.3, 0.75);
  chimney(build, 4.4, 0, ridge - 0.4, 1.3, 0.75);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
}
