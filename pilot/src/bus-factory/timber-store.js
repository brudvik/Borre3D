/**
 * @file The lean-to along the south wall of the old hall, HORTEN-324: a slanting roof of light sheets, a closed part,
 * and an open bay where boards and sheets of plywood stood dry.
 *
 * It is seen in Widerøe's photos 104629 of 17 September 1956 and 002613 of 19 July 1960 (National Library of Norway,
 * public domain). In 1964 only its roof is seen.
 */
import { paint } from '../core/materials.js';
import { openWall, openWindow } from '../core/open-walls.js';
import { createRandom } from '../core/random.js';

/** The lean-to in the coordinates of the hall: along it, across it, height at the wall and at the edge, and the bay. */
const LEAN_TO = { from: -10.5, to: 10.4, deep: 6, high: 3.9, low: 2.55, bay: [3.2, 8.9] };

/**
 * Builds the lean-to.
 *
 * @param {Object} build - builder in the coordinates of the hall
 * @param {number} wall - where the south wall of the hall is
 * @param {THREE.Material} green - paint of the walls
 */
export function buildTimberStore(build, wall, green) {
  const { from, to, deep, high, low, bay } = LEAN_TO;
  const edge = wall + deep;
  const white = paint('#e6e4da');
  const dark = paint('#3b3f3d');
  const layers = [{ material: green, thickness: 0.1, offset: 0 }];
  const window = [-3.4, -1.6, 1, 2.2];
  openWall(
    build,
    { side: 'l', at: edge, from, to: bay[0], bottom: -0.8, top: low, openings: [window] },
    layers,
  );
  openWindow(build, 'l', window, edge + 0.03, 1, { trim: white, columns: 4, crossBars: 1, depth: 0.1 });
  build.box(to - bay[1], low + 0.8, 0.1, green, (to + bay[1]) / 2, -0.8, edge);
  // the ends slant with the roof, and so does the wall beside the open bay
  for (const [X, material] of [
    [from, green],
    [bay[0], dark],
    [bay[1], dark],
    [to, green],
  ])
    for (const e of [-0.04, 0.04]) {
      const x = X + e;
      build.face(material, [x, -0.8, wall], [x, -0.8, edge], [x, low, edge], [x, high, wall]);
      build.face(material, [x, -0.8, edge], [x, -0.8, wall], [x, high, wall], [x, low, edge]);
    }
  const sheet = paint('#a9b4b0', { roughness: 0.6, metalness: 0.2 });
  const run = Math.hypot(deep + 0.4, high - low);
  const tilt = Math.atan2(high - low, deep);
  const [middle, height] = [wall + deep / 2 + 0.15, (high + low) / 2 + 0.04];
  build.box(to - from + 0.5, 0.05, run, sheet, (from + to) / 2, height, middle, tilt);
  for (let X = from - 0.2; X < to + 0.3; X += 0.62)
    build.box(0.04, 0.04, run, sheet, X, height + 0.04, middle, tilt);
  build.box(to - from + 0.5, 0.14, 0.05, white, (from + to) / 2, low - 0.08, edge + 0.32);
  // boards on edge, and yellow plywood that leans against the wall inside
  const random = createRandom(1956);
  const ply = ['#c9a566', '#b9935a', '#d2b27a'].map((c) => paint(c, { kind: 1 }));
  for (let i = 0; i < 9; i++)
    build.box(1.22, 2.3, 0.02, ply[i % 3], bay[0] + 0.9 + random() * 1.4, 0.05, wall + 0.5 + i * 0.09, -0.16);
  for (let k = 0; k < 7; k++)
    for (let i = 0; i < 5; i++)
      build.box(
        0.2,
        0.05,
        4 + random() * 0.8,
        ply[(i + k) % 3],
        bay[0] + 3.6 + i * 0.23,
        0.15 + k * 0.07,
        wall + 3,
      );
  build.box(0.12, low, 0.12, dark, (bay[0] + bay[1]) / 2, 0, edge);
  // frames of windows in crates stood along the wall in 1960
  for (const X of [-9.2, -6.6])
    build.box(2.2, 1.2, 0.1, paint('#b8a681', { kind: 1 }), X + 0.4, 0.1, edge + 0.45, -0.2);
  const closed = (bay[0] - from) / 2;
  build.obstruct(from + closed, wall + deep / 2, closed, deep / 2 + 0.2);
  build.obstruct((bay[0] + bay[1]) / 2 + 0.6, wall + 2.6, 2.3, 2.6);
  build.obstruct((to + bay[1]) / 2, wall + deep / 2, (to - bay[1]) / 2, deep / 2);
}
