/**
 * @file The pale bands across the dark roofs of three long houses on Østøya.
 *
 * Where they lie is from the aerial photo of 18 May 1964. What they were is not known. Here they are low ribs of
 * concrete.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/**
 * The roofs: the middle in metres east and north, direction in degrees, length, width, the heights of the eaves and the
 * ridge above the sea, and the bands: metres from the middle, width, and 1 or -1 when it crosses only the right or the
 * left slope.
 */
const STRIPED_ROOFS = [
  {
    ...{ at: [1526.4, 6693], degrees: 76, long: 35, wide: 12.6, heights: [21, 22.2] },
    bands: [
      [17, 0.6],
      [8.2, 0.7, 1],
      [5, 0.7],
      [-5.2, 0.7, -1],
      [-12.4, 0.6, 1],
      [-17, 0.6],
    ],
  },
  {
    ...{ at: [1548.6, 6681], degrees: 76, long: 48, wide: 16.6, heights: [21.15, 22.75] },
    bands: [
      [23.6, 0.6],
      [22, 0.6],
      [19.6, 0.9],
      [15.8, 1.5],
      [12.8, 0.7],
      [9.6, 0.6],
      [7.9, 0.6],
      [-16, 1.1, -1],
      [-19.2, 0.7],
      [-22.6, 1.1],
      [-23.7, 0.5],
    ],
  },
  {
    ...{ at: [1497.2, 6604.6], degrees: 76, long: 29.6, wide: 10.4, heights: [19.75, 21.25] },
    bands: [
      [14.4, 0.5],
      [9.8, 1],
      [1.8, 0.7],
      [-2.6, 0.9],
      [-4.6, 0.6],
      [-10.6, 0.6],
      [-14.3, 0.7],
    ],
  },
];

/** Lays the bands on both slopes. */
export function buildStripedRoofs() {
  const concrete = paint('#b9b5a7', { kind: STONE.concrete });
  for (const { at, degrees, wide, heights, bands } of STRIPED_ROOFS) {
    const build = createBuilder(at[0], at[1], 0, (degrees * Math.PI) / 180);
    const half = wide / 2;
    const [eaves, ridge] = heights;
    const slope = Math.atan2(ridge - eaves, half);
    for (const [X, broad, side] of bands)
      for (const e of side ? [side] : [-1, 1])
        build.box(
          ...[broad, 0.14, half / Math.cos(slope) + 0.1, concrete],
          ...[X, (eaves + ridge) / 2 + 0.06, (e * half) / 2, e * slope],
        );
    build.finish();
  }
}
