/**
 * @file Houses with a cut corner, as at the crossings in a town: the walls, the hipped roof, and the corner itself as a
 * front of its own, often with a door.
 *
 * `cut` in the parts of a house is `[end, side, metres]`: which end (1 is the one the angle points to), which side
 * (1 is `l1`), and how much is cut off both walls. A fourth number, 1, gives the other end a gable, for a house that is
 * built together with its neighbour. With 2 the ordinary gabled roof reaches out over the corner instead.
 */
import { paint } from '../core/materials.js';

/**
 * The outline of the house around its middle, with the corner cut, as `[X, Z]` in order.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} [out] - how far outside the walls
 */
function cutOutline({ length, halfWidth, cut: [end, side, by] }, out = 0) {
  const [a, b] = [length / 2 + out, halfWidth + out];
  const off = by + out * (2 - Math.SQRT2);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  return corners.flatMap(([e, s]) => {
    if (e != end || s != side) return [[e * a, s * b]];
    const pair = [
      [e * (a - off), s * b],
      [e * a, s * (b - off)],
    ];
    return e * s > 0 ? pair.reverse() : pair;
  });
}

/**
 * Walls and foundation, up to the eaves.
 *
 * @param {Object} house - measurements and materials of the house
 */
export function addCutWalls(house) {
  const { build, eaves, deep, plinth, wallMat, plinthMat } = house;
  const [walls, foot] = [cutOutline(house), cutOutline(house, 0.05)];
  for (const [i, [X, Z]] of walls.entries()) {
    const next = (i + 1) % walls.length;
    const [U, W] = walls[next];
    build.face(wallMat, [X, 0, Z], [U, 0, W], [U, eaves, W], [X, eaves, Z]);
    const [[A, B], [C, D]] = [foot[i], foot[next]];
    build.face(plinthMat, [A, plinth, B], [C, plinth, D], [C, -deep, D], [A, -deep, B]);
    build.face(plinthMat, [X, plinth, Z], [U, plinth, W], [C, plinth, D], [A, plinth, B]);
  }
  if (house.cut[3] == 2) closeGables(house);
}

/**
 * The gables above a cut corner, and the ceiling under the roof that reaches out over it.
 *
 * @param {Object} house - measurements and materials of the house
 */
function closeGables({ build, length, halfWidth, eaves, ridge, wallMat, cut: [end, side, by] }) {
  for (const e of [-1, 1]) {
    const X = (e * length) / 2;
    build.face(wallMat, [X, eaves, -halfWidth], [X, eaves, halfWidth], [X, ridge, 0]);
  }
  const [X, Z] = [(end * length) / 2, side * halfWidth];
  build.face(
    paint('#dcd8cc', { side: 2 }),
    [X, eaves, Z],
    [X - end * by, eaves, Z],
    [X, eaves, Z - side * by],
  );
}

/**
 * A hipped roof that follows the cut corner with a slope of its own.
 *
 * @param {Object} house - measurements and materials of the house
 */
export function addCutRoof(house) {
  const { build, length, width, overhang, eaves, slope, ridge, roofMat, trim, gutterMat } = house;
  const half = Math.max(0.4, (length - width) / 2);
  const [end, , , hasGable] = house.cut;
  // how far out the ridge goes at each end
  const reach = { [end]: end * half, [-end]: -end * (hasGable ? length / 2 + 0.1 : half) };
  const low = eaves - overhang * slope * 0.6 + 0.06;
  const edge = cutOutline(house, overhang);
  for (const [i, [X, Z]] of edge.entries()) {
    const [U, W] = edge[(i + 1) % edge.length];
    const isLong = Math.abs(Z - W) < 0.01;
    const tops = isLong ? [Math.sign(U - X) * half, Math.sign(X - U) * half] : [Math.sign(X + U) * half];
    build.face(roofMat, [X, low, Z], [U, low, W], ...tops.map((x) => [x, ridge + 0.1, 0]));
    const [long, turn] = [Math.hypot(U - X, W - Z), Math.atan2(Z - W, U - X)];
    const [nx, nz] = [Math.sin(turn + Math.PI), Math.cos(turn + Math.PI)];
    const [x, z] = [(X + U) / 2, (Z + W) / 2];
    build.box(long, 0.16, 0.06, trim, x, low - 0.17, z, 0, turn, 0);
    build.box(long, 0.09, 0.11, gutterMat, x + nx * 0.07, low - 0.1, z + nz * 0.07, 0, turn, 0);
  }
  build.face(paint('#dcd8cc', { side: 2 }), ...edge.map(([X, Z]) => [X, low - 0.14, Z]));
  const [from, to] = [reach[-1], reach[1]];
  build.box(to - from + 0.2, 0.1, 0.24, roofMat, (from + to) / 2, ridge + 0.06, 0);
}

/**
 * The cut corner as a wall that a street front can be drawn on, as its side `l1`.
 *
 * @param {Object} house - measurements and materials of the house
 */
export function cutCornerWall(house) {
  const { build, length, halfWidth, cut, box: place } = house;
  const [end, side, by] = cut;
  const middle = [end * (length / 2 - by / 2), side * (halfWidth - by / 2)];
  const turn = Math.atan2(end, side);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (X, Z) => [middle[0] + cos * X + sin * Z, middle[1] - sin * X + cos * Z];
  const [x, y, angle] = place;
  const [cosine, sine] = [Math.cos(angle), Math.sin(angle)];
  return {
    ...house,
    cut: undefined,
    length: by * Math.SQRT2,
    width: 0,
    halfWidth: 0,
    box: [
      x + cosine * middle[0] + sine * middle[1],
      y + sine * middle[0] - cosine * middle[1],
      angle + turn,
      by * Math.SQRT2,
      0,
      place[5],
    ],
    build: {
      ...build,
      box: (w, h, d, mat, X, Y, Z, rx = 0, ry = 0, rz = 0) => {
        const [U, W] = at(X, Z);
        build.box(w, h, d, mat, U, Y, W, rx, ry + turn, rz);
      },
      add: (geometry, mat, X, Y, Z, rx = 0, ry = 0, rz = 0) => {
        const [U, W] = at(X, Z);
        build.add(geometry, mat, U, Y, W, rx, ry + turn, rz);
      },
      face: (mat, ...points) =>
        build.face(
          mat,
          ...points.map(([X, Y, Z]) => {
            const [U, W] = at(X, Z);
            return [U, Y, W];
          }),
        ),
    },
  };
}
