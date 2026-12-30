/**
 * @file Flat roofs with an edge all round, and the small houses for lifts and stairs that stand on them.
 */
import { paint } from '../core/materials.js';

/**
 * Lays a flat roof on a house.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} flat - `edge`, the colour of the edge, `high`, how high it is, `over`, how far it stands out, and
 *   `hats`: `[X, Z, length, width, height, colour]`, where X is along the house and Z is towards `l1`
 */
export function addFlatRoof(house, { edge = '#c9c6bc', high = 0.22, over = 0.12, hats = [] }) {
  const { build, length, width, eaves, roofMat } = house;
  const rim = paint(edge);
  build.box(length - 0.1, 0.12, width - 0.1, roofMat, 0, eaves - 0.12, 0);
  const thick = over + 0.2;
  for (const side of [-1, 1]) {
    build.box(
      length + over * 2,
      high,
      thick,
      rim,
      0,
      eaves - high + 0.12,
      side * (width / 2 + over - thick / 2),
    );
    build.box(
      thick,
      high,
      width + over * 2,
      rim,
      side * (length / 2 + over - thick / 2),
      eaves - high + 0.12,
      0,
    );
  }
  for (const [X, Z, long, wide, up, colour] of hats) {
    build.box(long, up, wide, paint(colour, { kind: 5 }), X, eaves - 0.05, Z);
    build.box(long + 0.16, 0.1, wide + 0.16, rim, X, eaves + up - 0.05, Z);
  }
}
