/**
 * @file Roofs of ordinary houses: hipped, gabled and half-hipped.
 */
import { addHalfHip, halfHipCut } from './half-hips.js';

/**
 * Hipped roof with eaves and gutters.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
export function addHippedRoof({
  length,
  width,
  overhang,
  halfWidth,
  eaves,
  slope,
  build,
  roofMat,
  ridge,
  trim,
  boards = trim,
  gutterMat,
}) {
  const r = Math.max(0.4, (length - width) / 2),
    roofX = length / 2 + overhang,
    roofZ = halfWidth + overhang,
    y0 = eaves - overhang * slope * 0.6 + 0.06;
  for (const q of [-1, 1]) {
    build.face(
      roofMat,
      [-roofX, y0, q * roofZ],
      [roofX, y0, q * roofZ],
      [r, ridge + 0.1, 0],
      [-r, ridge + 0.1, 0],
    );
    build.face(roofMat, [q * roofX, y0, -roofZ], [q * roofX, y0, roofZ], [q * r, ridge + 0.1, 0]);
    build.box(2 * roofX, 0.16, 0.06, boards, 0, y0 - 0.17, q * roofZ);
    build.box(0.06, 0.16, 2 * roofZ, boards, q * roofX, y0 - 0.17, 0);
    build.box(2 * roofX, 0.09, 0.11, gutterMat, 0, y0 - 0.1, q * (roofZ + 0.07));
  }
  build.box(2 * roofX - 0.1, 0.04, 2 * roofZ - 0.1, trim, 0, y0 - 0.16, 0);
  build.box(2 * r + 0.2, 0.1, 0.24, roofMat, 0, ridge + 0.06, 0);
}

/**
 * The parts of a line from -end to end that are outside the openings.
 *
 * @param {number} end - half the length of the line
 * @param {Array<{from: number, to: number}>} openings - gaps in the line
 */
export function spansBetween(end, openings) {
  const spans = [];
  let start = -end;
  for (const { from, to } of [...openings].sort((a, b) => a.from - b.from)) {
    if (from > start + 0.05) spans.push([start, from]);
    start = Math.max(start, to);
  }
  if (end > start + 0.05) spans.push([start, end]);
  return spans;
}

/**
 * Gabled roof with bargeboards, gutters and downpipes. Where a wing or a raised part breaks through the
 * eaves, the overhang and the gutter stop.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {function(number): Array} openingsOn - the openings in the eaves on side -1 or 1
 */
export function addGabledRoof(house, openingsOn) {
  const { length, halfWidth, overhang, eaves, ridge, slope, build, roofMat, gutterMat, boards } = house,
    X = length / 2 + overhang,
    Z = halfWidth + overhang,
    low = eaves - overhang * slope,
    cut = house.halfHip ? halfHipCut(house.halfHip, Z, low, ridge) : [0, ridge];
  for (const e of [-1, 1]) {
    const openings = openingsOn(e),
      spans = spansBetween(X, openings);
    const quad = (from, to, z, y) => {
      for (const [lift, mat] of [
        [0.13, roofMat],
        [0.02, gutterMat],
      ])
        build.face(
          mat,
          [from, y + lift, e * z],
          [to, y + lift, e * z],
          ...(to > X - 0.01 && cut[0] ? [[to, cut[1] + lift, e * cut[0]]] : []),
          [Math.min(to, X - cut[0]), ridge + lift, 0],
          [Math.max(from, cut[0] - X), ridge + lift, 0],
          ...(from < 0.01 - X && cut[0] ? [[from, cut[1] + lift, e * cut[0]]] : []),
        );
    };
    for (const [from, to] of spans) {
      quad(from, to, Z, low);
      build.box(to - from, 0.15, 0.04, boards, (from + to) / 2, low - 0.03, e * Z);
      if (!house.isOutbuilding)
        build.box(to - from, 0.09, 0.11, gutterMat, (from + to) / 2, low + 0.02, e * (Z + 0.07));
    }
    // behind a wing the roof starts at the wall; a raised part has a roof of its own
    for (const { from, to, raised } of openings) if (!raised) quad(from, to, halfWidth, eaves);
    for (const f of [-1, 1]) {
      build.box(
        0.05,
        0.2,
        Math.hypot(Z - cut[0], cut[1] - low) + 0.06,
        boards,
        f * X,
        (low + cut[1]) / 2 - 0.05,
        (e * (Z + cut[0])) / 2,
        e * Math.atan2(ridge - low, Z),
      );
      if (!house.isOutbuilding)
        build.box(0.07, low - 0.1, 0.07, gutterMat, f * (length / 2 - 0.05), 0.1, e * (halfWidth + 0.05));
    }
  }
  if (cut[0])
    for (const f of [-1, 1])
      addHalfHip(build, (a, Y, o) => [f * (X + o), Y + 0.13, f * a], cut, ridge, { roofMat, boards });
  build.box(2 * (X - cut[0]), 0.09, 0.24, roofMat, 0, ridge + 0.08, 0);
}
