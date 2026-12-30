/**
 * @file The traffic islands in the wide crossing by the harbour of Horten.
 *
 * Outlines from the aerial photo of 18 May 1964. The grass is seen in a colour photo by Widerøe from 30 September 1964.
 * The kerb is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { QUAY_TOP } from './quay-parts.js';

/** The outlines of the islands, on the ground. */
const TRAFFIC_ISLANDS = [
  [
    [1907.8, 3460.4],
    [1909.2, 3459.4],
    [1912.6, 3460.3],
    [1916, 3462.8],
    [1917.4, 3465.4],
    [1916.8, 3467],
    [1914.8, 3466.9],
    [1911.4, 3463.8],
  ],
  [
    [1891, 3447.2],
    [1893, 3446.4],
    [1897.6, 3447],
    [1900, 3449.4],
    [1901.2, 3453],
    [1900, 3454.8],
    [1896, 3451],
  ],
];

/**
 * An outline drawn in towards its middle.
 *
 * @param {number[][]} outline - the points
 * @param {number} share - how much of the size is kept
 */
function shrunkShape(outline, share) {
  const [x, y] = [0, 1].map((axis) => outline.reduce((sum, point) => sum + point[axis], 0) / outline.length);
  return new THREE.Shape(outline.map((p) => new THREE.Vector2((p[0] - x) * share, (p[1] - y) * share)));
}

/**
 * Lays the islands: a kerb of stone with grass inside.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildTrafficIslands(parts) {
  const grass = paint('#4e5a30', { kind: 4 });
  for (const outline of TRAFFIC_ISLANDS) {
    const middle = [0, 1].map(
      (axis) => outline.reduce((sum, point) => sum + point[axis], 0) / outline.length,
    );
    const top = Math.max(...outline.map((point) => groundHeight(...point))) + 0.1;
    const build = createBuilder(...middle, top, 0, parts);
    const lay = (share, material, height) => {
      const slab = new THREE.ExtrudeGeometry(shrunkShape(outline, share), {
        depth: 0.6,
        bevelEnabled: false,
      });
      build.add(slab, material, 0, height - 0.6, 0, -Math.PI / 2);
    };
    lay(1, QUAY_TOP, 0);
    lay(0.93, grass, 0.04);
  }
}
