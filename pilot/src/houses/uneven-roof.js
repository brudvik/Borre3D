/**
 * @file Gabled roofs where the ridge is not above the middle and the eaves are not equally high, as on a cowshed that
 * was made wider on one side.
 *
 * `uneven` in the parts of a house is how far the ridge is moved towards `l1` in metres, and the height of the eaves on
 * `l-1`. The eaves on `l1` are those of the box.
 */

/**
 * The cross section of the gable, from the eave on `l1` to the one on `l-1`.
 *
 * @param {number[]} uneven - metres from the middle to the ridge, and height of the eaves on `l-1`
 * @param {number} halfWidth - half the width of the house
 * @param {number} eaves - height of the eaves on `l1`
 * @param {number} ridge - height of the ridge
 */
export const unevenProfile = ([moved, eavesBehind], halfWidth, eaves, ridge) => [
  [halfWidth, eaves],
  [moved, ridge],
  [-halfWidth, eavesBehind],
];

/**
 * Builds the two slopes, with bargeboards on the gables and boards along the eaves.
 *
 * @param {Object} house - measurements and materials of the house
 */
export function addUnevenRoof({ build, length, overhang, profile, roofMat, gutterMat, boards }) {
  const X = length / 2 + overhang,
    [middle, top] = profile[1];
  for (const [edge, eaves] of [profile[0], profile[2]]) {
    const side = Math.sign(edge),
      slope = (top - eaves) / Math.abs(edge - middle),
      Z = edge + side * overhang,
      low = eaves - overhang * slope;
    for (const [lift, mat] of [
      [0.13, roofMat],
      [0.02, gutterMat],
    ])
      build.face(
        mat,
        [-X, low + lift, Z],
        [X, low + lift, Z],
        [X, top + lift, middle],
        [-X, top + lift, middle],
      );
    build.box(2 * X, 0.15, 0.04, boards, 0, low - 0.03, Z);
    for (const f of [-1, 1])
      build.box(
        0.05,
        0.2,
        Math.hypot(Z - middle, top - low) + 0.06,
        boards,
        f * X,
        (low + top) / 2 - 0.05,
        (Z + middle) / 2,
        side * Math.atan(slope),
      );
  }
  build.box(2 * X, 0.09, 0.24, roofMat, 0, top + 0.08, middle);
}
