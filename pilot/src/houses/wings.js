/**
 * @file Parts that break through the eaves of a house: wings with a gable of their own, and raised parts.
 */
import { addFeature } from './wall-features.js';

/** How far the roof of a wing reaches outside its walls, to the sides and in front, in metres. */
const SIDE_OVERHANG = 0.35,
  FRONT_OVERHANG = 0.42;

/**
 * The outline of the front of a wing, as distance from the middle and height, from the eaves to the ridge.
 *
 * @param {Object} wing - from house-parts.json
 * @param {number} half - half the width of the wing
 */
function slopeOf({ shape, eave, ridge }, half) {
  const knee = [half * 0.82, eave + (ridge - eave) * 0.57];
  return shape == 'gambrel'
    ? [[half, eave], knee, [0, ridge]]
    : [
        [half, eave],
        [0, ridge],
      ];
}

/**
 * The side of the house that a part is on.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} part - from house-parts.json; `back` is the side that the photo does not show
 */
function sideOf(house, part) {
  return part.back ? -house.photoSide : house.photoSide;
}

/**
 * The openings in the eaves on one side of the house, along the house from its middle.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} parts - from house-parts.json
 * @param {number} side - -1 or 1
 */
export function openingsInEaves(house, { wings = [], raised = [] }, side) {
  const along = (part, isRaised) => {
    const ends = [side * part.from, side * part.to];
    return { from: Math.min(...ends), to: Math.max(...ends), raised: isRaised };
  };
  return [
    ...wings
      .filter((wing) => sideOf(house, wing) == side && wing.eave > house.eaves - 0.3)
      .map((w) => along(w)),
    ...raised.filter((part) => sideOf(house, part) == side).map((part) => along(part, true)),
  ];
}

/**
 * Adds a wing: a front with a gable or a hip, its walls and its roof, up to the roof of the house.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} wing - from house-parts.json
 */
export function addWing(house, wing) {
  const { build, halfWidth, eaves, slope, wallMat, roofMat, boards, plinth, plinthMat } = house,
    side = sideOf(house, wing),
    out = wing.out ?? 0.015,
    half = (wing.to - wing.from) / 2,
    middle = (wing.from + wing.to) / 2,
    isHip = wing.shape == 'hip',
    // a point of the wing: to the right of its middle, up, and in front of the wall of the house
    at = (a, Y, o) => [side * (middle + a), Y, side * (halfWidth + o)],
    // where the roof of the house has reached this height, behind its wall
    behind = (Y) => -Math.min(halfWidth, Math.max(0, (Y - eaves) / slope) + (Y > eaves ? 0.1 : 0)),
    outline = slopeOf(wing, half);
  const front = isHip
    ? [at(-half, wing.eave, out), at(half, wing.eave, out)]
    : [
        ...outline.map(([a, Y]) => at(-a, Y, out)),
        ...outline
          .slice(0, -1)
          .reverse()
          .map(([a, Y]) => at(a, Y, out)),
      ];
  build.face(wallMat, at(half, 0, out), at(-half, 0, out), ...front);
  for (const e of [-1, 1]) {
    const a = e * half;
    if (wing.eave > eaves)
      build.face(
        wallMat,
        at(a, eaves - 0.1, out),
        at(a, wing.eave, out),
        at(a, wing.eave, behind(wing.eave)),
        at(a, eaves - 0.1, 0),
      );
    if (out > 0.1)
      build.face(
        wallMat,
        at(a, 0, 0),
        at(a, 0, out),
        at(a, Math.min(eaves, wing.eave), out),
        at(a, Math.min(eaves, wing.eave), 0),
      );
    addWingSlope(build, { e, at, outline, out, isHip, half, behind, roofMat, boards });
  }
  if (isHip) {
    const drop = (SIDE_OVERHANG * (wing.ridge - wing.eave)) / half;
    build.face(
      roofMat,
      at(-half - SIDE_OVERHANG, wing.eave - drop + 0.12, out + SIDE_OVERHANG),
      at(half + SIDE_OVERHANG, wing.eave - drop + 0.12, out + SIDE_OVERHANG),
      at(0, wing.ridge + 0.12, out - half),
    );
    const [X, , Z] = at(0, 0, out + SIDE_OVERHANG);
    build.box(2 * (half + SIDE_OVERHANG), 0.16, 0.05, boards, X, wing.eave - drop - 0.03, Z);
  }
  if (out > 0.1) {
    const [X, , Z] = at(0, 0, out / 2);
    build.box(2 * half + 0.1, 1.4 + plinth, out + 0.1, plinthMat, X, -1.4, Z);
    build.obstruct(X, Z, half + 0.3, out / 2 + 0.3);
  }
  for (const [code, u, ...rest] of wing.features || [])
    addFeature({ ...house, outset: out }, 'l', side, [
      code,
      0.5 + (wing.from + u * 2 * half) / house.length,
      ...rest,
    ]);
}

/**
 * One side of the roof of a wing, with its bargeboards.
 *
 * @param {Object} build - builder of the house
 * @param {Object} wing - `e` is the side of the wing; the rest is worked out in addWing
 */
export function addWingSlope(build, { e, at, outline, out, isHip, half, behind, roofMat, boards }) {
  const [[a0, y0], [a1, y1]] = outline,
    reach = isHip ? SIDE_OVERHANG : FRONT_OVERHANG,
    low = y0 - (SIDE_OVERHANG * (y1 - y0)) / (a0 - a1),
    line = [[a0 + SIDE_OVERHANG, low], ...outline.slice(1)];
  for (let i = 0; i < line.length - 1; i++) {
    const [[a, Y], [b, H]] = [line[i], line[i + 1]];
    build.face(
      roofMat,
      at(e * a, Y + 0.12, out + reach),
      at(e * b, H + 0.12, isHip ? out - half : out + reach),
      at(e * b, H + 0.12, behind(H)),
      at(e * a, Y + 0.12, behind(Y)),
    );
    if (isHip) continue;
    const [X0, , Z] = at(e * a, 0, out + reach + 0.02),
      [X1] = at(e * b, 0, 0);
    build.box(
      Math.hypot(a - b, H - Y) + 0.06,
      0.18,
      0.05,
      boards,
      (X0 + X1) / 2,
      (Y + H) / 2 - 0.05,
      Z,
      0,
      0,
      Math.atan2(H - Y, X1 - X0) + (X1 < X0 ? Math.PI : 0),
    );
  }
}

/**
 * Adds a raised part: the wall goes higher, and the roof lies flatter from there to the ridge.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} part - from house-parts.json: where it starts and ends, and the height of its eaves
 */
export function addRaisedPart(house, part) {
  const { build, halfWidth, overhang, eaves, ridge, wallMat, roofMat, gutterMat, boards } = house,
    side = sideOf(house, part),
    [p, q] = [side * part.from, side * part.to].sort((a, b) => a - b),
    top = part.eave,
    Z = (o) => side * o,
    slope = (ridge - top) / halfWidth,
    low = top - overhang * slope;
  build.face(
    wallMat,
    [p, eaves - 0.1, Z(halfWidth)],
    [q, eaves - 0.1, Z(halfWidth)],
    [q, top, Z(halfWidth)],
    [p, top, Z(halfWidth)],
  );
  for (const [X, away] of [
    [p, -0.1],
    [q, 0.1],
  ]) {
    build.face(wallMat, [X, eaves - 0.1, Z(halfWidth)], [X, top, Z(halfWidth)], [X, ridge, 0]);
    build.box(
      0.06,
      0.24,
      Math.hypot(halfWidth + overhang, ridge - low),
      boards,
      X + away,
      (low + ridge) / 2 - 0.03,
      Z((halfWidth + overhang) / 2),
      side * Math.atan2(ridge - low, halfWidth + overhang),
    );
  }
  for (const [lift, mat] of [
    [0.14, roofMat],
    [0.03, gutterMat],
  ])
    build.face(
      mat,
      [p - 0.1, low + lift, Z(halfWidth + overhang)],
      [q + 0.1, low + lift, Z(halfWidth + overhang)],
      [q + 0.1, ridge + lift, 0],
      [p - 0.1, ridge + lift, 0],
    );
  build.box(q - p + 0.2, 0.15, 0.04, boards, (p + q) / 2, low - 0.03, Z(halfWidth + overhang));
  build.box(q - p + 0.2, 0.09, 0.11, gutterMat, (p + q) / 2, low + 0.02, Z(halfWidth + overhang + 0.07));
}
