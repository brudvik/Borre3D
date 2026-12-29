/**
 * @file Half-hipped roofs: gables where the top is cut off by a small roof of its own.
 *
 * `halfHip` in house-parts.json is the share of the gable, from the ridge downwards, that is cut off.
 */

/**
 * Where the cut goes through a gable.
 *
 * @param {number} share - share of the gable that is cut off
 * @param {number} half - half the width of the gable
 * @param {number} eave - height of the eaves
 * @param {number} ridge - height of the ridge
 * @returns {number[]} distance from the middle, and height
 */
export function halfHipCut(share, half, eave, ridge) {
  return [half * share, ridge - (ridge - eave) * share];
}

/**
 * The outline of a wall under a half-hipped roof, in place of the point of the gable.
 *
 * @param {number} share - share of the gable that is cut off
 * @param {number[][]} profile - the eaves, the ridge and the other eaves, as distance from the middle and height
 * @param {number} overhang - how far the roof reaches outside the wall
 */
export function cutProfile(share, [[half, eave], [, ridge]], overhang) {
  const slope = (ridge - eave) / half,
    [across, height] = halfHipCut(share, half, eave, ridge),
    // the small roof is a little higher where it passes the wall
    top = Math.min(ridge, height + overhang * slope),
    side = Math.max(0, across - overhang);
  return [
    [half, eave],
    [side, top],
    [-side, top],
    [-half, eave],
  ];
}

/**
 * The end of a roof with a half hip: the small roof, and boards under its edge.
 *
 * @param {Object} build - builder of the house
 * @param {function(number, number, number): number[]} at - a point from metres across, height, and metres out from
 *   the edge of the roof
 * @param {number[]} cut - from halfHipCut
 * @param {number} ridge - height of the ridge
 * @param {Object} materials - `roofMat` and `boards`
 */
export function addHalfHip(build, at, [across, height], ridge, { roofMat, boards }) {
  build.face(roofMat, at(-across, height, 0), at(across, height, 0), at(0, ridge, -across));
  build.face(
    boards,
    at(-across - 0.05, height - 0.17, 0.02),
    at(across + 0.05, height - 0.17, 0.02),
    at(across + 0.05, height + 0.03, 0.02),
    at(-across - 0.05, height + 0.03, 0.02),
  );
}
