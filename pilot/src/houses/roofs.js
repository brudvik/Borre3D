/**
 * @file Roofs of ordinary houses: hipped, gabled and half-hipped.
 */
import { addHalfHip, halfHipCut } from './half-hips.js';

/**
 * A downpipe: from the gutter in to the wall, and down to the ground.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} x - place along the house
 * @param {number} side - side of the house, -1 or 1
 * @param {number} top - height of the gutter
 */
function addDownpipe({ build, halfWidth, overhang, gutterMat, deep = 0 }, x, side, top) {
  const [out, drop] = [overhang - 0.02, 0.32];
  build.box(0.07, top - drop + deep, 0.07, gutterMat, x, -deep, side * (halfWidth + 0.1));
  build.box(
    0.07,
    0.07,
    Math.hypot(out, drop),
    gutterMat,
    x,
    top - drop / 2 - 0.02,
    side * (halfWidth + 0.09 + out / 2),
    -side * Math.atan2(drop, out),
  );
}

/**
 * Hipped roof with eaves and gutters. An `openEnd` has a gable of stone that the roof ends against.
 *
 * @param {Object} house - measurements and materials of the building
 */
export function addHippedRoof(house) {
  const { length, width, overhang, halfWidth, eaves, slope, build, roofMat, ridge, trim, gutterMat } = house;
  const { boards = trim, openEnd } = house;
  const roofZ = halfWidth + overhang;
  const y0 = eaves - overhang * slope * 0.6 + 0.06;
  // how far the eaves and the ridge reach towards each end
  const edge = (q) => q * (length / 2 + (openEnd == q ? -0.02 : overhang));
  const tip = (q) => q * (openEnd == q ? length / 2 - 0.02 : Math.max(0.4, (length - width) / 2));
  const [long, middle] = [edge(1) - edge(-1), (edge(1) + edge(-1)) / 2];
  for (const q of [-1, 1]) {
    build.face(
      roofMat,
      [edge(-1), y0, q * roofZ],
      [edge(1), y0, q * roofZ],
      [tip(1), ridge + 0.1, 0],
      [tip(-1), ridge + 0.1, 0],
    );
    build.box(long, 0.16, 0.06, boards, middle, y0 - 0.17, q * roofZ);
    build.box(long, 0.09, 0.11, gutterMat, middle, y0 - 0.1, q * (roofZ + 0.07));
    if (openEnd == q) continue;
    build.face(roofMat, [edge(q), y0, -roofZ], [edge(q), y0, roofZ], [tip(q), ridge + 0.1, 0]);
    build.box(0.06, 0.16, 2 * roofZ, boards, edge(q), y0 - 0.17, 0);
  }
  // the town hall and other buildings that only borrow the roof have pipes of their own
  if (house.hash != null && !house.isOutbuilding)
    for (const q of [-1, 1]) addDownpipe(house, (q * length) / 2 - q * 0.05, q, y0 - 0.06);
  build.box(long - 0.1, 0.04, 2 * roofZ - 0.1, trim, middle, y0 - 0.16, 0);
  build.box(tip(1) - tip(-1) + 0.2, 0.1, 0.24, roofMat, (tip(1) + tip(-1)) / 2, ridge + 0.06, 0);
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
      const x = f * (length / 2 - 0.05);
      const isOpen = openings.some(({ from, to }) => x > from - 0.1 && x < to + 0.1);
      // there is no wall to hold a pipe where the corner is cut away
      const isCut = house.cut?.[0] == f && house.cut[1] == e;
      if (!house.isOutbuilding && !isOpen && !isCut) addDownpipe(house, x, e, low);
    }
  }
  if (cut[0])
    for (const f of [-1, 1])
      addHalfHip(build, (a, Y, o) => [f * (X + o), Y + 0.13, f * a], cut, ridge, { roofMat, boards });
  build.box(2 * (X - cut[0]), 0.09, 0.24, roofMat, 0, ridge + 0.08, 0);
}
