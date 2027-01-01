/**
 * @file The gate in the road at Langgrunn, just east of the railway: a white boom between tall posts, and a narrow gate
 * for those on foot. The area behind had been the German arsenal MAZA, and then the navy's.
 *
 * It is drawn from Widerøe's oblique photo BK 4087, from before December 1957. The aerial photo of May 1964 shows the
 * line of the fence in the same place, but not whether the boom was still in use. That it was is assumed. It is drawn
 * open, since there was a school behind it by then.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';

/** The post south of the road, and the direction towards the one in the north: metres east and north, and radians. */
const GATE_FOOT = [779.4, 967.3, 1.63];

/** Metres from the southern post to the narrow gate in the south and to the post in the north. */
const [FOOT_GATE, ROAD_GATE] = [1.45, 6.05];

/** How steep the boom stands when the road is open, in radians. */
const BOOM_RAISED = 1.2;

/** The fence of iron posts and wire on both sides of the gate, as the aerial photo shows it: metres east and north. */
const WIRE_FENCES = [
  [
    [779.5, 965.6],
    [779.7, 958.2],
  ],
  [
    [778.9, 974.3],
    [779, 983.2],
    [810, 983.6],
  ],
];

/** Metres between the posts of the fence, and how high each wire is. */
const [FENCE_STEP, WIRE_HEIGHTS] = [3, [0.35, 0.75, 1.15, 1.55, 1.95]];

/**
 * Sets up one stretch of the fence.
 *
 * @param {number[]} from - metres east and north
 * @param {number[]} to - metres east and north
 * @param {Object} iron - material of the posts and the wire
 */
function stretchFence([x0, y0], [x1, y1], iron) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const count = Math.round(long / FENCE_STEP);
  const step = long / count;
  for (let i = 0; i <= count; i++) {
    const [x, y] = [x0 + Math.cos(angle) * step * i, y0 + Math.sin(angle) * step * i];
    const ground = groundHeight(x, y);
    const build = createBuilder(x, y, ground, angle);
    build.box(0.055, 2.5, 0.055, iron, 0, -0.4, 0);
    if (i < count) {
      const rise = groundHeight(x + Math.cos(angle) * step, y + Math.sin(angle) * step) - ground;
      const tilt = Math.atan2(rise, step);
      for (const height of WIRE_HEIGHTS)
        build.box(Math.hypot(step, rise), 0.012, 0.012, iron, step / 2, height + rise / 2, 0, 0, 0, tilt);
      build.obstruct(step / 2, 0, step / 2, 0.08);
    }
    build.finish();
  }
}

/** Builds the gate and the fence beside it. */
export function raiseMainGate() {
  const [x, y, angle] = GATE_FOOT;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const [tarred, white, iron] = [paint('#3d3531', { kind: 1 }), paint('#e6e3d8'), paint('#4b4846')];
  for (const X of [-FOOT_GATE, 0, ROAD_GATE]) {
    build.box(0.2, 2.75, 0.2, tarred, X, -0.5, 0);
    build.obstruct(X, 0, 0.14, 0.14);
  }
  build.box(FOOT_GATE, 0.05, 0.05, iron, -FOOT_GATE / 2, 2.18, 0);
  // the narrow gate stands open, along the road
  for (const Y of [0.2, 0.55, 0.9]) build.box(0.05, 0.07, 1.25, tarred, -0.05, Y, 0.75);
  for (const Z of [0.15, 1.35]) build.box(0.07, 1, 0.07, tarred, -0.05, 0.05, Z);

  // the boom turns on a short post behind the one in the north, with its weight beyond it
  const turn = ROAD_GATE + 0.75;
  build.box(0.18, 1.7, 0.18, tarred, turn, -0.5, 0.05);
  build.obstruct(turn, 0.05, 0.12, 0.12);
  const [long, back] = [6.6, 1.15];
  const middle = (long - back) / 2;
  const [cos, sin] = [Math.cos(BOOM_RAISED), Math.sin(BOOM_RAISED)];
  build.box(
    long + back,
    0.11,
    0.09,
    white,
    turn - middle * cos,
    1.1 + middle * sin,
    -0.1,
    0,
    0,
    -BOOM_RAISED,
  );
  build.box(0.55, 0.3, 0.26, iron, turn + 0.9 * cos, 1.1 - 0.9 * sin - 0.1, -0.1, 0, 0, -BOOM_RAISED);
  // the fork where the boom rests when the road is closed
  build.box(0.08, 1.55, 0.08, tarred, 0.45, -0.5, 0);
  build.finish();
  for (const line of WIRE_FENCES) line.slice(1).forEach((end, i) => stretchFence(line[i], end, iron));
}
