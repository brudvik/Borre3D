/**
 * @file Broken roofs: a steep lower part up to a knee, and a flatter part above it. Hipped, or with gables.
 *
 * `knee` in the parts of a house is how far in from the wall the knee is, and its height above the ground floor.
 */
import { spansBetween } from './roofs.js';

/** How far the steep part reaches outside the walls, how far it falls below them, and the lip at the knee. */
const FOOT = 0.38,
  FOOT_DROP = 0.12,
  LIP = 0.09;

/**
 * The cross section of a gable under a broken roof, from one eave to the other.
 *
 * @param {number[]} knee - distance in from the wall, and height
 * @param {number} halfWidth - half the width of the house
 * @param {number} eaves - height of the eaves
 * @param {number} ridge - height of the ridge
 */
export function brokenProfile([inset, height], halfWidth, eaves, ridge) {
  const across = halfWidth - inset;
  return [
    [halfWidth, eaves],
    [across, height],
    [0, ridge],
    [-across, height],
    [-halfWidth, eaves],
  ];
}

/**
 * Builds a broken roof with gutters, and bargeboards on the gables.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {function(number): Array} openingsOn - the openings in the eaves on side -1 or 1
 */
export function addBrokenRoof(house, openingsOn) {
  const { build, length, halfWidth, overhang, eaves, ridge, isHipped, roofMat, gutterMat, boards } = house,
    [inset, height] = house.knee,
    footX = length / 2 + (isHipped ? FOOT : overhang),
    footZ = halfWidth + FOOT,
    low = eaves - FOOT_DROP,
    kneeX = isHipped ? length / 2 - inset : footX,
    kneeZ = halfWidth - inset,
    ridgeX = isHipped ? Math.max(0.3, kneeX - kneeZ) : footX;
  for (const e of [-1, 1]) {
    const openings = openingsOn(e);
    const steep = (from, to, z, y) =>
      build.face(
        roofMat,
        [from, y, e * z],
        [to, y, e * z],
        [Math.min(to, kneeX), height, e * kneeZ],
        [Math.max(from, -kneeX), height, e * kneeZ],
      );
    for (const [from, to] of spansBetween(footX, openings)) {
      steep(from, to, footZ, low);
      build.box(to - from, 0.14, 0.04, boards, (from + to) / 2, low - 0.12, e * footZ);
      build.box(to - from, 0.09, 0.11, gutterMat, (from + to) / 2, low - 0.07, e * (footZ + 0.07));
    }
    for (const { from, to, raised } of openings) if (!raised) steep(from, to, halfWidth, eaves);
    build.face(
      roofMat,
      [-kneeX - (isHipped ? LIP : 0), height, e * (kneeZ + LIP)],
      [kneeX + (isHipped ? LIP : 0), height, e * (kneeZ + LIP)],
      [ridgeX, ridge + 0.1, 0],
      [-ridgeX, ridge + 0.1, 0],
    );
    build.box(2 * kneeX, 0.07, 0.05, boards, 0, height - 0.08, e * (kneeZ + LIP));
    if (isHipped) addBrokenEnd(house, e, { footX, footZ, low, kneeX, kneeZ, ridgeX });
    else
      for (const f of [-1, 1])
        for (const [z0, y0, z1, y1] of [
          [footZ, low, kneeZ, height],
          [kneeZ, height, 0, ridge],
        ])
          build.box(
            ...[0.05, 0.2, Math.hypot(z0 - z1, y1 - y0) + 0.05, boards],
            ...[f * footX, (y0 + y1) / 2 - 0.08, (e * (z0 + z1)) / 2],
            e * Math.atan2(y1 - y0, z0 - z1),
          );
  }
  build.box(2 * ridgeX + 0.1, 0.09, 0.24, roofMat, 0, ridge + 0.07, 0);
}

/**
 * The end of a hipped broken roof.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} e - which end, -1 or 1
 * @param {Object} lines - the places of the foot, the knee and the ridge
 */
function addBrokenEnd({ build, knee, ridge, roofMat, boards, gutterMat }, e, lines) {
  const { footX, footZ, low, kneeX, kneeZ, ridgeX } = lines,
    height = knee[1],
    lip = kneeX + LIP;
  build.face(
    roofMat,
    [e * footX, low, -footZ],
    [e * footX, low, footZ],
    [e * kneeX, height, kneeZ],
    [e * kneeX, height, -kneeZ],
  );
  build.face(
    roofMat,
    [e * lip, height, -kneeZ - LIP],
    [e * lip, height, kneeZ + LIP],
    [e * ridgeX, ridge + 0.1, 0],
  );
  build.box(0.05, 0.07, 2 * kneeZ, boards, e * lip, height - 0.08, 0);
  build.box(0.04, 0.14, 2 * footZ, boards, e * footX, low - 0.12, 0);
  build.box(0.11, 0.09, 2 * footZ, gutterMat, e * (footX + 0.07), low - 0.07, 0);
}
