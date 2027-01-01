/**
 * @file The concrete bridge over Strømsund, between Mellomøya and Østøya, built in 1955.
 *
 * The line and the width are from the aerial photo of 18 May 1964. Its pale legs and its seven openings are seen in an
 * oblique photo in colour from Widerøe, 8 June 1967 (Nasjonalbiblioteket, no. 176046). The rails are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { STONE } from '../shading/masonry.js';

/** Both ends of the bridge: metres east and north, and the height of the road. */
const STROMSUND_ENDS = [
  [937.4, 6641.9, 4.4],
  [989.4, 6644.4, 4.15],
];

/** Half the width, the thickness of the deck, and the number of openings. */
const STROMSUND = { half: 2.15, slab: 0.34, openings: 7 };

/** Concrete with the marks of the boards, the worn road, and painted steel. */
const STROMSUND_PAINT = {
  concrete: paint('#a9a598', { kind: STONE.concrete }),
  road: paint('#938e82', { kind: STONE.concrete }),
  steel: paint('#8d958f', { roughness: 0.6 }),
};

/**
 * One support: two legs on feet, and a beam across their heads.
 *
 * @param {Object} build - builder along the bridge, with height 0
 * @param {number} X - along the bridge
 * @param {number} top - height of the underside of the deck there
 */
function castSupport(build, X, top) {
  const { concrete } = STROMSUND_PAINT;
  build.box(0.55, 0.5, 2 * STROMSUND.half - 0.1, concrete, X, top - 0.5, 0);
  for (const e of [-1, 1]) {
    build.box(0.5, top + 2.6, 0.5, concrete, X, -2.6, e * 1.55);
    build.box(1.3, 3, 1.3, concrete, X, -2.9, e * 1.55);
    // brackets towards the deck on both sides of the leg
    for (const way of [-1, 1])
      build.box(0.9, 0.24, 0.36, concrete, X + way * 0.5, top - 0.42, e * 1.55, 0, 0, way * 0.55);
  }
}

/** Builds the bridge. One can walk over it. */
export function buildStromsundBridge() {
  const [[x0, y0, a], [x1, y1, b]] = STROMSUND_ENDS;
  const { half, slab, openings } = STROMSUND;
  const { concrete, road, steel } = STROMSUND_PAINT;
  const [long, angle] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  const tilt = Math.atan2(b - a, long);
  const at = (X) => a + ((b - a) * X) / long;
  const build = createBuilder(x0, y0, 0, angle);
  const [middle, high] = [long / 2, at(long / 2)];
  build.box(long, slab, 2 * half, concrete, middle, high - slab - 0.03, 0, 0, 0, tilt);
  build.box(long + 0.6, 0.05, 2 * half - 0.5, road, middle, high - 0.03, 0, 0, 0, tilt);
  for (const e of [-1, 1]) {
    build.box(long, 0.45, 0.3, concrete, middle, high - 0.24, e * (half - 0.1), 0, 0, tilt);
    for (const Y of [0.62, 1.02])
      build.add(
        new THREE.CylinderGeometry(0.03, 0.03, long, 8),
        steel,
        middle,
        high + Y,
        e * (half - 0.1),
        0,
        0,
        Math.PI / 2 + tilt,
      );
    const posts = Math.round(long / 2.4);
    for (let i = 0; i <= posts; i++) {
      const X = 0.1 + ((long - 0.2) * i) / posts;
      build.box(0.07, 0.86, 0.07, steel, X, at(X) + 0.18, e * (half - 0.1));
    }
    build.obstruct(middle, e * (half - 0.05), long / 2, 0.15);
  }
  // abutments in the fill at both ends, and supports between them
  for (const X of [0.3, long - 0.3]) build.box(0.9, 4.6, 2 * half, concrete, X, at(X) - 4.9, 0);
  for (let i = 1; i < openings; i++)
    castSupport(build, (long * i) / openings, at((long * i) / openings) - slab);
  addFloor({
    ...{ at: [(x0 + x1) / 2, (y0 + y1) / 2], angle, along: 'x' },
    ...{ half: [long / 2 + 0.4, half], heights: [a, b] },
  });
  build.finish();
}
