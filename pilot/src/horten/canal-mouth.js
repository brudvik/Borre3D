/**
 * @file The small footbridge at the north end of the canal in Horten, HORTEN-368, where the canal meets the inner
 * harbour.
 *
 * Its place, length and width are measured in the aerial photo of 18 May 1964, where the railings are seen as two pale
 * lines. How high it lay and how it was built are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { driveQuayPiles, layQuayDeck } from '../bastoy/quay-decks.js';
import { lineBetween } from './canal-moorings.js';

/** Both ends in metres east and north, half the width, and the height of the deck above the level of the map. */
const MOUTH_BRIDGE = {
  ends: [
    [1932.4, 4494.6],
    [1953.4, 4509],
  ],
  ...{ half: 0.75, top: 1.92 },
};

/**
 * Builds the footbridge, and lets the visitor walk over it.
 */
export function buildCanalMouth() {
  const { ends, half, top } = MOUTH_BRIDGE;
  const { x, y, angle, long } = lineBetween(ends);
  const build = createBuilder(x, y, 0, angle);
  const area = [-long / 2, long / 2, -half, half];
  layQuayDeck(build, [x, y, angle], area, top);
  driveQuayPiles(build, area, top, 2);
  const railing = paint('#dcd8ca', { kind: 1 });
  for (const side of [-1, 1]) {
    const Z = side * (half + 0.02);
    for (const [above, tall] of [
      [1, 0.1],
      [0.5, 0.09],
    ])
      build.box(long - 2, tall, 0.05, railing, 0, top + above, Z);
    build.box(long - 2, 0.04, 0.13, railing, 0, top + 1.1, Z);
    for (let X = -long / 2 + 1.05; X < long / 2 - 0.9; X += (long - 2.1) / 10)
      build.box(0.09, 1.35, 0.09, railing, X, top - 0.25, Z + side * 0.06);
    build.obstruct(0, Z, long / 2 - 1, 0.05, top - 0.4, top + 1.1);
  }
  build.finish();
}
