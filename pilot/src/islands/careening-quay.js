/**
 * @file The careening quay from the 1840s below the overseer's house on Østøya.
 *
 * The line of the wall and the row of pale slabs along it are from the aerial photo of 18 May 1964. The masonry, its
 * height, the posts and what the slabs were are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { tipStones } from '../bastoy/quay-decks.js';
import { TARRED, TARRED_POST } from '../landmarks/harbour-quay.js';
import { STONE } from '../shading/masonry.js';

/** The wall, from the sea house in the north, round the corner and to the gap in the south: metres east and north. */
const CAREENING_LINE = [
  [951, 6776.4],
  [935.4, 6734.8],
  [948.4, 6729.6],
];

/** The height of the top, and how far down the wall goes. */
const CAREENING = { top: 2.24, foot: -2.4 };

/** The slabs beside the edge: metres along the wall from the corner, and the side of the square. */
const EDGE_SLABS = [5.2, 9.8, 14.6, 19, 22.8];

/** Granite in courses, the worn coping, and pale concrete. */
const CAREENING_STONE = {
  wall: paint('#8f8a80', { kind: STONE.blocks }),
  coping: paint('#a8a297', { kind: STONE.granite }),
  slab: paint('#bcb7a8', { kind: STONE.concrete }),
};

/** Builds the wall, its coping, the slabs and the posts that the ships were hauled over with. */
export function buildCareeningQuay() {
  const { top, foot } = CAREENING;
  for (let i = 1; i < CAREENING_LINE.length; i++) {
    const [[x0, y0], [x1, y1]] = [CAREENING_LINE[i - 1], CAREENING_LINE[i]];
    const [long, angle] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
    const build = createBuilder(x0, y0, 0, angle);
    // the sea is on the right hand from north to south, which is Z above zero
    build.box(long + 0.5, top - 0.14 - foot, 4.5, CAREENING_STONE.wall, long / 2, foot, -1.75);
    const stones = Math.round(long / 1.6);
    for (let k = 0; k < stones; k++)
      build.box(
        long / stones - 0.02,
        0.3,
        1.1,
        CAREENING_STONE.coping,
        ((k + 0.5) * long) / stones,
        top - 0.3,
        0.05,
      );
    const at = [x0 + Math.cos(angle) * (long / 2), y0 + Math.sin(angle) * (long / 2)];
    addFloor({ at, angle, along: 'x', half: [long / 2, 2.4], heights: [top, top] });
    for (let X = 3; X < long; X += 8.5) {
      build.add(new THREE.CylinderGeometry(0.17, 0.2, 1.5, 12), TARRED_POST, X, top + 0.1, -0.75);
      build.box(0.62, 0.1, 0.1, TARRED, X, top + 0.55, -0.75);
      build.obstruct(X, -0.75, 0.2, 0.2);
    }
    if (i == 1)
      for (const from of EDGE_SLABS)
        build.box(3.1, 0.12, 3, CAREENING_STONE.slab, long - from, top - 0.1, -2.7);
    build.finish();
  }
  tipStones(
    [
      [951.4, 6777.6],
      [952.4, 6786],
      [953.6, 6795],
    ],
    2.4,
    1.6,
    1.2,
  );
}
