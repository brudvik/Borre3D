/**
 * @file The low building by the gable of the municipal office building, BORRE-303: light walls with ivy, a flat roof,
 * and dark red boards towards the gravel. It is measured in Widerøe 002594 and 002595 (July 1960), where its roof lies
 * just under the window in the gable. No door can be seen in the photos.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { TOWN } from '../houses/town-records.js';

/** How far the boards rise above the roof, and how far they go on past the corner, in metres. */
const SCREEN = { rise: 0.95, past: 1.1, deep: 1.6 };

/** Light plaster, dark red boards, felt on the roof, and ivy. */
const [ANNEX_WALL, SCREEN_BOARDS, ANNEX_ROOF, IVY] = [
  paint('#cfcfc4', { kind: 5, side: 2 }),
  paint('#54332f', { kind: 1, side: 2 }),
  paint('#b3b1a6'),
  [paint('#3f5a30', { side: 2 }), paint('#527040', { side: 2 }), paint('#34492a', { side: 2 })],
];

/**
 * Lets ivy grow over a corner: small leaves in a fixed scatter, denser at the top edge.
 *
 * @param {Object} build - from createBuilder
 * @param {number} x - of the wall that it climbs
 * @param {number} z - middle of the ivy along the wall
 * @param {number} top - height of the edge that it hangs over
 */
function growIvy(build, x, z, top) {
  for (let i = 0; i < 420; i++) {
    const [u, v, w] = [0.7548, 0.5698, 0.3247].map((ratio, k) => ((i + 1) * ratio + k * 0.31) % 1);
    const high = top + 0.12 - v ** 1.4 * (top + 0.9);
    const spread = 0.5 + 0.9 * (1 - v);
    build.box(
      0.03,
      0.15,
      0.17,
      IVY[i % 3],
      x + 0.04 + w * 0.16,
      high,
      z + (u - 0.5) * 2 * spread,
      v,
      w,
      u * 6,
    );
  }
}

/** Builds the low building. */
export function buildOfficeAnnex() {
  const record = TOWN.find(({ id }) => id == 'BORRE-303');
  if (!record) return;
  const { box, base, deep } = record.buildings[0];
  const [x, y, angle, length, width, high] = box;
  const build = createBuilder(x, y, base, angle);
  const front = width / 2;
  build.box(length, high + deep, width, ANNEX_WALL, 0, -deep, 0);
  build.box(length + 0.16, 0.12, width + 0.1, ANNEX_ROOF, 0.08, high, 0);
  // upright boards towards the gravel, with a cap
  const [from, to] = [-length / 2 + 0.05, length / 2 + SCREEN.past];
  const boards = Math.round((to - from) / 0.16);
  for (let i = 0; i < boards; i++) {
    const X = from + ((i + 0.5) * (to - from)) / boards;
    build.box(0.15, high + SCREEN.rise + SCREEN.deep, 0.03, SCREEN_BOARDS, X, -SCREEN.deep, front + 0.06);
  }
  build.box(to - from + 0.06, 0.05, 0.1, SCREEN_BOARDS, (from + to) / 2, high + SCREEN.rise, front + 0.06);
  for (const h of [0.35, high + SCREEN.rise - 0.35])
    build.box(to - from, 0.1, 0.05, SCREEN_BOARDS, (from + to) / 2, h, front + 0.02);
  growIvy(build, length / 2, front - 1.2, high + 0.15);
  growIvy(build, length / 2, front - 3.1, high + 0.05);
  build.finish();
  build.obstruct(0, 0, length / 2 + 0.2, width / 2 + 0.2);
  build.obstruct((from + to) / 2, front + 0.06, (to - from) / 2, 0.2);
}
