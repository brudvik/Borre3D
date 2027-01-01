/**
 * @file The badge of the navy: an anchor with a rope around it under a crown. It hung on the balcony of Sjømilitære
 * Samfund on a photo from about 1965. The colour is assumed.
 */
import { paint } from '../../core/materials.js';
import { tube } from '../../church/rooms/church-shapes.js';
import { layBar } from '../ships/ship-hull.js';

/**
 * Hangs the badge on a wall that looks towards -Z.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X of its middle, height of its lower edge, and Z of the wall
 */
export function hangNavyBadge(build, [X, y, Z]) {
  const blue = paint('#3a4657', { roughness: 0.5 });
  const gold = paint('#a98d4c', { roughness: 0.45, metalness: 0.35 });
  const bar = (from, to, thick, material = blue) =>
    layBar(build, material, [X + from[0], y + from[1], Z - 0.04], [X + to[0], y + to[1], Z - 0.04], thick);
  const bend = (points, radius, material = blue, sides = 8) =>
    build.add(
      tube(
        points.map(([u, v, w = 0]) => [u, v, -0.04 - w]),
        radius,
        sides,
        24,
      ),
      material,
      X,
      y,
      Z,
    );
  bar([0, 0.1], [0, 1.1], 0.11);
  bar([-0.31, 0.93], [0.31, 0.93], 0.1);
  bend(
    [
      [-0.5, 0.42],
      [-0.33, 0.17],
      [0, 0.04],
      [0.33, 0.17],
      [0.5, 0.42],
    ],
    (t) => 0.035 + 0.035 * Math.sin(Math.PI * t),
  );
  for (const s of [-1, 1]) {
    bar([s * 0.55, 0.5], [s * 0.36, 0.33], 0.07);
    bar([s * 0.55, 0.5], [s * 0.53, 0.25], 0.06);
  }
  const ring = new THREE.TorusGeometry(0.1, 0.025, 8, 20);
  build.add(ring, blue, X, y + 1.19, Z - 0.05);
  // the rope goes from the ring around the shank, and ends at one of the arms
  bend(
    [
      [0.06, 1.24, 0.03],
      [0.13, 1.05, 0.05],
      [-0.12, 0.84, 0.08],
      [0.14, 0.62, 0.08],
      [-0.12, 0.42, 0.08],
      [0.1, 0.24, 0.08],
      [0.24, 0.08, 0.04],
    ],
    0.02,
    gold,
  );
  // the crown: a ring with five points, two arches and a cross
  build.box(0.46, 0.08, 0.06, gold, X, y + 1.36, Z - 0.05);
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * 0.1;
    build.box(0.045, 0.1, 0.05, gold, X + u, y + 1.43, Z - 0.05);
  }
  for (const s of [-1, 1])
    bend(
      [
        [s * 0.21, 1.42],
        [s * 0.25, 1.56],
        [s * 0.12, 1.63],
        [0, 1.58],
      ],
      0.018,
      gold,
    );
  build.add(new THREE.SphereGeometry(0.035, 10, 8), gold, X, y + 1.65, Z - 0.04);
  build.box(0.02, 0.1, 0.02, gold, X, y + 1.68, Z - 0.04);
  build.box(0.07, 0.02, 0.02, gold, X, y + 1.72, Z - 0.04);
}
