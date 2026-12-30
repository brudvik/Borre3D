/**
 * @file The shore on the east side of the canal's mouth in Horten, HORTEN-374: three round pits with walls of
 * concrete, rows of stone out into the sea, and benches on the grass.
 *
 * All of it is measured in the aerial photo of 18 May 1964. The rows of stone are also seen in Widerøe's colour
 * photo 162182 of 30 August 1965 (National Library of Norway, public domain). How high the walls stood is
 * assumed.
 */
import { tipStones } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { timber } from '../landmarks/timber.js';
import { STONE } from '../shading/masonry.js';

/**
 * The pits: metres east and north, radius inside and outside, the direction of the way in, how many pieces it
 * takes out of the ring, and the level of the floor and the top of the wall. The largest is dug into the hill,
 * as the laser heights show.
 */
const GUN_PITS = [
  [2419.2, 3827.2, 4.3, 6.1, 1.95, 6, 5.5, 9.35],
  [2443.4, 3783.8, 3.1, 4.5, 1.7, 2, 6.1, 7.35],
  [2474.4, 3832.6, 2.7, 3.9, 2.2, 2, 4.55, 5.8],
];

/** How many pieces each ring has. */
const PIT_PIECES = 28;

/** Rows of stone: the line, stones for every metre, how far they spread, and the top. */
const STONE_ROWS = [
  [[2474, 3783.6], [2490, 3778.6], [2506, 3772.6], 7, 1.6, 0.95],
  [[2491, 3843.8], [2510, 3848.6], [2532, 3856.4], 7, 1.7, 1],
  [[2459, 3762], [2472, 3782], [2481, 3810], [2489, 3842], 2.6, 2, 1.1],
  [[2493, 3850], [2498, 3880], [2499, 3908], [2489, 3936], 2.2, 2.4, 1.1],
  [[2466, 3744], [2486, 3727], [2502, 3710], [2513, 3694], 5, 3, 1.5],
];

/** Benches: metres east and north, and direction. */
const SHORE_BENCHES = [
  [2431.4, 3798.6, 0.4],
  [2456.8, 3796.6, 1.05],
];

/**
 * A ring of concrete, open where one walks in.
 *
 * @param {number[]} pit - from GUN_PITS
 */
function castGunPit([x, y, inner, outer, entry, gap, floor, top]) {
  const concrete = paint('#b3ada0', { kind: STONE.concrete, side: 2 });
  const [pieces, foot] = [PIT_PIECES, floor - 0.8];
  const build = createBuilder(x, y, 0, 0);
  const point = (radius, turn, Y) => [Math.cos(turn) * radius, Y, -Math.sin(turn) * radius];
  for (let i = gap; i < pieces; i++) {
    const [a, b] = [i, i + 1].map((n) => entry + ((n - gap / 2) / pieces) * Math.PI * 2);
    build.face(
      concrete,
      point(inner, a, foot),
      point(inner, b, foot),
      point(inner, b, top),
      point(inner, a, top),
    );
    build.face(
      concrete,
      point(outer, a, foot),
      point(outer, b, foot),
      point(outer, b, top - 0.35),
      point(outer, a, top - 0.35),
    );
    build.face(
      concrete,
      point(inner, a, top),
      point(inner, b, top),
      point(outer, b, top - 0.35),
      point(outer, a, top - 0.35),
    );
    const middle = (a + b) / 2;
    const [X, , Z] = point((inner + outer) / 2, middle, 0);
    build.obstruct(X, Z, (outer - inner) / 2, (outer - inner) / 2, floor - 1, top);
  }
  for (const turn of [gap, pieces]) {
    const a = entry + ((turn - gap / 2) / pieces) * Math.PI * 2;
    build.face(
      concrete,
      point(inner, a, foot),
      point(outer, a, foot),
      point(outer, a, top - 0.35),
      point(inner, a, top),
    );
  }
  const slab = new THREE.CylinderGeometry(inner, inner, 0.5, 28);
  build.add(slab, paint('#8f8a7c', { kind: STONE.concrete }), 0, floor - 0.2, 0);
  build.finish();
}

/**
 * Builds what stood on the shore.
 */
export function buildCanalShore() {
  GUN_PITS.forEach(castGunPit);
  for (const row of STONE_ROWS) tipStones(row.slice(0, -3), ...row.slice(-3));
  const [seat, leg] = [timber('#c9bfa6'), timber('#6a6054', true)];
  for (const [x, y, angle] of SHORE_BENCHES) {
    const build = createBuilder(x, y, groundHeight(x, y), angle);
    for (const Z of [-0.14, 0.02, 0.18]) build.box(1.9, 0.05, 0.13, seat, 0, 0.42, Z);
    for (const Y of [0.62, 0.8]) build.box(1.9, 0.12, 0.04, seat, 0, Y, -0.28, -0.2);
    for (const X of [-0.75, 0.75]) {
      build.box(0.08, 0.5, 0.4, leg, X, -0.08, 0);
      build.box(0.08, 0.95, 0.06, leg, X, -0.05, -0.25, -0.15);
    }
    build.obstruct(0, 0, 1, 0.3);
    build.finish();
  }
}
