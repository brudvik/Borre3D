/**
 * @file The roof with one slope, of sheds, garages and wings that were built up against something.
 */

/**
 * Roof that falls from the wall `l1` to the wall behind, with bargeboards, a gutter and a downpipe.
 *
 * @param {Object} house - measurements and materials of the house
 */
export function addLeanRoof({ length, halfWidth, overhang, eaves, ridge, slope, build, ...house }) {
  const { roofMat, gutterMat, boards, isOutbuilding } = house,
    [X, Z] = [length / 2 + overhang, halfWidth + overhang],
    [low, high] = [eaves - overhang * slope, ridge + overhang * slope];
  for (const [lift, mat] of [
    [0.13, roofMat],
    [0.02, gutterMat],
  ])
    build.face(mat, [-X, low + lift, -Z], [X, low + lift, -Z], [X, high + lift, Z], [-X, high + lift, Z]);
  build.box(2 * X, 0.15, 0.04, boards, 0, low - 0.03, -Z);
  build.box(2 * X, 0.2, 0.04, boards, 0, high - 0.06, Z);
  for (const f of [-1, 1])
    build.box(
      0.05,
      0.2,
      Math.hypot(2 * Z, high - low),
      boards,
      f * X,
      (low + high) / 2 - 0.05,
      0,
      -Math.atan2(high - low, 2 * Z),
    );
  if (isOutbuilding) return;
  build.box(2 * X, 0.09, 0.11, gutterMat, 0, low + 0.02, -Z - 0.07);
  build.box(0.07, low - 0.1, 0.07, gutterMat, length / 2 - 0.05, 0.1, -halfWidth - 0.05);
}
