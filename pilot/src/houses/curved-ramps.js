/**
 * @file Barn ramps that turn on their way up: a bank of earth with grass on its sides, and a wall where the yard is.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from './house-types.js';

/** Gravel and trodden earth on top. */
const BANK_GRAVEL = paint('#8d8172', { kind: 4, side: 2 });

/** What the sides can be made of: how far they lean out for each metre they rise, and the surface. */
const BANK_SIDES = {
  grass: [1.1, paint('#5f6f38', { kind: 4, side: 2 })],
  lime: [0, paint('#dedbd0', { kind: 5, side: 2 })],
};

/**
 * The unit vector to the left of the way at each point. At a bend it is made longer, so that the width is kept.
 *
 * @param {number[][]} points - `[x, y, height]`
 */
function leftOfPoints(points) {
  const lefts = points.slice(1).map(([x, y], i) => {
    const [dx, dy] = [x - points[i][0], y - points[i][1]];
    return [-dy / Math.hypot(dx, dy), dx / Math.hypot(dx, dy)];
  });
  return points.map((_, i) => {
    const [a, b] = [lefts[Math.max(i - 1, 0)], lefts[Math.min(i, lefts.length - 1)]];
    const share = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / share, (a[1] + b[1]) / share];
  });
}

/**
 * Builds one bank.
 *
 * @param {Array} ramp - `[[[x, y, height], …], width, [left, right]]`: the middle of the way, from the ground to the
 *   gate, with heights above the sea, and what its sides are made of, `grass` or `lime`
 */
export function raiseCurvedRamp([points, width, sides]) {
  const [x0, y0] = points[0];
  const build = createBuilder(x0, y0, 0, 0, sharedTile(x0, y0));
  const lefts = leftOfPoints(points);
  const place = (i, out, height) => [
    points[i][0] + lefts[i][0] * out - x0,
    height,
    -(points[i][1] + lefts[i][1] * out - y0),
  ];
  for (let i = 0; i + 1 < points.length; i++) {
    const [[ax, ay, low], [bx, by, high]] = [points[i], points[i + 1]];
    const edge = width / 2;
    build.face(
      BANK_GRAVEL,
      place(i, edge, low),
      place(i + 1, edge, high),
      place(i + 1, -edge, high),
      place(i, -edge, low),
    );
    for (const [n, side] of [1, -1].entries()) {
      const [lean, mat] = BANK_SIDES[sides[n]];
      const foot = (j) => {
        const height = points[j][2];
        const ground = groundHeight(
          points[j][0] + lefts[j][0] * side * edge,
          points[j][1] + lefts[j][1] * side * edge,
        );
        return place(j, side * (edge + lean * Math.max(height - ground, 0) + 0.1 * lean), ground - 0.15);
      };
      build.face(mat, foot(i), foot(i + 1), place(i + 1, side * edge, high), place(i, side * edge, low));
    }
    // the floors overlap a little at the bends
    addFloor({
      at: [(ax + bx) / 2, (ay + by) / 2],
      angle: Math.atan2(by - ay, bx - ax),
      half: [Math.hypot(bx - ax, by - ay) / 2 + 0.25, edge],
      heights: [low, high],
      along: 'x',
    });
  }
}
