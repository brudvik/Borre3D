/**
 * @file The steps over the churchyard wall.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone } from '../core/building-parts.js';
import { groundHeight } from '../core/terrain.js';

/**
 * The stone steps over the wall to the south, visible in the aerial photo.
 */
export function buildWallSteps() {
  const x = 75.3,
    y = -43.8,
    t = Math.atan2(-4, 30),
    build = createBuilder(x, y, 0, t),
    n = 6,
    southZ = groundHeight(x + 0.3, y - 2.6),
    northZ = groundHeight(x - 0.3, y + 2.6),
    topZ = groundHeight(x, y) + 1.02;
  for (const [e, z0] of [
    [1, southZ],
    [-1, northZ],
  ])
    for (let i = 0; i < n; i++) {
      const h = ((topZ - z0) * (i + 1)) / n + 0.4;
      build.box(2.7, h, 0.36, foundationStone, 0, z0 - 0.4, e * (0.28 + 0.34 * (n - 1 - i) + 0.17));
    }
  build.box(2.7, 1.3, 0.6, foundationStone, 0, topZ - 1.3, 0);
  build.finish();
}
