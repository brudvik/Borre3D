/**
 * @file The cottages by the shore.
 */
import { createBuilder } from '../core/builder.js';
import { plinthStone, registerBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';

/**
 * The houses by Steinbrygga: footprints from today's map, colours and windows are assumed.
 *
 * @param {string} name - name of the house
 * @param {string} wallColour - CSS colour of the walls
 * @param {string} roofColour - CSS colour of the roof
 * @param {number} eaves - height of the eaves
 * @param {boolean} hipped - hipped roof
 */
export function addCottage(name, wallColour, roofColour, eaves, hipped) {
  const [x, y, angle, length, width, , height] = registerBox(name),
    z = groundHeight(x, y) + 0.3,
    build = createBuilder(x, y, z, angle),
    wallMat = paint(wallColour, { kind: 2, side: 2 }),
    roofMat = paint(roofColour, { kind: 3, side: 2 }),
    whiteMat = paint('#f1efe6'),
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.1, 1.5, width + 0.1, plinthStone, 0, -1.5, 0);
  for (const e of [-1, 1])
    build.face(
      wallMat,
      [-halfLength, 0, e * halfWidth],
      [halfLength, 0, e * halfWidth],
      [halfLength, eaves, e * halfWidth],
      [-halfLength, eaves, e * halfWidth],
    );
  for (const X of [-halfLength, halfLength])
    build.face(
      wallMat,
      [X, 0, -halfWidth],
      [X, 0, halfWidth],
      [X, eaves, halfWidth],
      [X, height, 0],
      [X, eaves, -halfWidth],
    );
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, height, 0.4, 0.4);
  for (const X of [-halfLength - 0.4, halfLength + 0.4])
    build.bargeboards(whiteMat, X, 0, halfWidth, eaves, height, 0.4);
  const O = { columns: 2, crossBars: 2 },
    n2 = Math.max(1, Math.round(length / 3.2)),
    y0 = eaves > 4 ? 1 : 0.85;
  for (let i = 0; i < n2; i++) {
    const a = -halfLength + ((i + 0.5) * length) / n2;
    for (const e of [-1, 1]) {
      if (!(e > 0 && i == 0)) build.window('l', a, y0, y0 + 1.15, 0.95, e * halfWidth, O);
      else {
        build.box(1.05, 2.05, 0.09, whiteMat, a, 0, halfWidth + 0.02);
        build.box(0.85, 1.95, 0.1, paint('#4f5e52'), a, 0, halfWidth + 0.05);
        build.box(1.3, 0.2, 0.8, plinthStone, a, -0.28, halfWidth + 0.45);
      }
      if (eaves > 4) build.window('l', a, eaves - 1.6, eaves - 0.4, 0.95, e * halfWidth, O);
    }
  }
  for (const X of [-halfLength, halfLength]) {
    build.window('g', 0, y0, y0 + 1.15, 1, X, O);
    if (height > 5.5) build.window('g', 0, eaves + 0.1, eaves + 1.1, 0.8, X, O);
  }
  if (length > 8)
    build.box(0.55, 1.3, 0.55, paint('#86503f', { kind: 6 }), halfLength * 0.3, height - 0.5, 0);
  build.finish();
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
}
