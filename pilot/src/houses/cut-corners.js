/**
 * @file Houses with a cut corner, as at the crossings in a town: the walls, the hipped roof, and the corner itself as a
 * front of its own, often with a door.
 *
 * `cut` in the parts of a house is `[end, side, metres]`: which end (1 is the one the angle points to), which side
 * (1 is `l1`), and how much is cut off both walls. A fourth number, 1, gives the other end a gable, for a house that is
 * built together with its neighbour. With 2 the ordinary gabled roof reaches out over the corner instead. With 3 the
 * roof is hipped at the corner, and ends in an open gable at the other end.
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
 * A wall with holes for the windows and doors of a room that one can enter.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number[]} start - X and Z of one end
 * @param {number[]} finish - X and Z of the other end
 * @param {number[][]} holes - from, to, lower and upper edge, counted from the start
 */
function raiseWallWithHoles({ build, eaves, wallMat }, start, finish, holes) {
  const long = Math.hypot(finish[0] - start[0], finish[1] - start[1]);
  const at = (u) => start.map((value, i) => value + ((finish[i] - value) * u) / long);
  const piece = (from, to, low, high) => {
    if (to - from < 0.01 || high - low < 0.01) return;
    const [[X, Z], [U, W]] = [at(from), at(to)];
    build.face(wallMat, [X, low, Z], [U, low, W], [U, high, W], [X, high, Z]);
  };
  let reached = 0;
  for (const [from, to, low, high] of holes) {
    piece(reached, from, 0, eaves);
    piece(from, to, 0, low);
    piece(from, to, high, eaves);
    reached = to;
  }
  piece(reached, long, 0, eaves);
}

/**
 * The holes in the wall from one corner of the outline to the next, counted from the first corner. In the file they are
 * counted from the left, as one sees the wall from outside. The outline goes from right to left.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number[]} start - X and Z of the right end
 * @param {number[]} finish - X and Z of the left end
 */
function holesIn({ holes = {}, length, width }, [X, Z], [U, W]) {
  const isAcross = Math.abs(X - U) < 0.01;
  const isCut = !isAcross && Math.abs(Z - W) > 0.01;
  const key = isCut ? 'c' : isAcross ? `g${Math.sign(X)}` : `l${Math.sign(Z)}`;
  const right = isCut
    ? Math.hypot(X - U, Z - W)
    : isAcross
      ? width / 2 - Math.sign(X) * Z
      : length / 2 + Math.sign(Z) * X;
  return (holes[key] ?? []).map(([from, to, low, high]) => [right - to, right - from, low, high]).reverse();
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
    const holes = holesIn(house, [X, Z], [U, W]);
    if (holes.length) raiseWallWithHoles(house, [X, Z], [U, W], holes);
    else build.face(wallMat, [X, 0, Z], [U, 0, W], [U, eaves, W], [X, eaves, Z]);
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
 * The wall of an open gable, and the white boards along the edge of the roof above it.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} out - where the roof ends, in metres along the house
 * @param {number} low - height of the lowest edge of the roof
 */
function closeOpenGable({ build, length, halfWidth, overhang, eaves, ridge, wallMat }, out, low) {
  const X = (Math.sign(out) * length) / 2;
  const boards = paint('#e9e4d8', { side: 2 });
  for (const side of [-1, 1]) {
    build.face(wallMat, [X, eaves, side * halfWidth], [X, eaves, -side * halfWidth], [X, ridge, 0]);
    const Z = side * (halfWidth + overhang);
    build.face(
      boards,
      [out, low - 0.18, Z],
      [out, low + 0.03, Z],
      [out, ridge + 0.12, 0],
      [out, ridge - 0.1, 0],
    );
  }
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
  const top = (sign) => sign * (hasGable == 3 && sign == -end ? length / 2 + overhang : half);
  for (const [i, [X, Z]] of edge.entries()) {
    const [U, W] = edge[(i + 1) % edge.length];
    const isLong = Math.abs(Z - W) < 0.01;
    if (hasGable == 3 && !isLong && Math.sign(X) == -end && Math.abs(X - U) < 0.01) {
      closeOpenGable(house, X, low);
      continue;
    }
    const tops = isLong ? [top(Math.sign(U - X)), top(Math.sign(X - U))] : [top(Math.sign(X + U))];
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
