/**
 * @file The shape of small wooden boats: clinker or smooth hulls with a curved stem, and a pointed or a flat stern.
 */
import { buildGeometry } from '../core/meshes.js';

/** Thickness of the planks with the ribs, in metres. */
const PLANKING = 0.035;

/**
 * Point on a hull. X runs from the stern to the stem, Y upwards from the keel, and Z to the side.
 *
 * @param {Object} shape - `long`, `beam` and `depth` in metres, and `transom`: width of a flat stern as a share, or 0
 * @param {number} u - from -1 at the stern to 1 at the stem
 * @param {number} v - from 0 at the keel to 1 at the gunwale
 * @param {number} [out] - metres outside the planks
 */
export function hullPoint({ long, beam, depth, transom }, u, v, out = 0) {
  const [bow, aft] = [Math.max(0, u), Math.max(0, -u)];
  const plan =
    u > 0 ? (1 - bow ** 2.3) ** 0.85 : transom ? 1 - (1 - transom) * aft ** 2.2 : (1 - aft ** 2.5) ** 0.85;
  const top = depth * (1 + 0.52 * bow ** 2.2 + (transom ? 0.2 : 0.36) * aft ** 2.2);
  const keel = depth * (0.02 + 0.1 * bow ** 4 + (transom ? 0.22 * aft ** 3 : 0.1 * aft ** 4));
  // the sections are round amidships and sharp at the ends
  const round = 0.8 * (1 - 0.85 * bow ** 1.5 - (transom ? 0.2 * aft ** 2 : 0.85 * aft ** 1.5));
  const turn = (v * Math.PI) / 2;
  const side = v ** 0.9 * (1 - round) + Math.sin(turn) ** 0.75 * round;
  const rise = v * (1 - round) + (1 - Math.cos(turn)) * round;
  const rake = 0.2 * bow ** 4 - (transom ? 0.03 : 0.15) * aft ** 4;
  return [
    (long / 2) * (u - rake * (1 - v) ** 1.7),
    keel + (top - keel) * rise - out * 0.4 * (1 - v),
    (beam / 2) * plan * side + 0.018 + out,
  ];
}

/**
 * Half the width inside a hull at some height above the keel, and 0 below the planks.
 *
 * @param {Object} shape - as for hullPoint
 * @param {number} u - from -1 at the stern to 1 at the stem
 * @param {number} height - metres
 */
export function widthInside(shape, u, height) {
  let [low, high] = [0, 1];
  if (hullPoint(shape, u, 0)[1] > height) return 0;
  for (let i = 0; i < 12; i++) {
    const middle = (low + high) / 2;
    if (hullPoint(shape, u, middle)[1] < height) low = middle;
    else high = middle;
  }
  return Math.max(0, hullPoint(shape, u, low)[2] - PLANKING);
}

/**
 * A smooth surface through rows of points.
 *
 * @param {number[][][]} rows - rows with equally many points
 */
export function skin(rows) {
  const [positions, uvs, indices] = [[], [], []];
  const wide = rows[0].length;
  rows.forEach((row, i) =>
    row.forEach((point, j) => {
      positions.push(...point);
      uvs.push(point[0], point[1] + point[2]);
      if (!i || !j) return;
      const at = i * wide + j;
      indices.push(at - wide - 1, at - 1, at, at - wide - 1, at, at - wide);
    }),
  );
  return buildGeometry(positions, uvs, indices);
}

/**
 * Even steps from a to b.
 *
 * @param {number} a - first number
 * @param {number} b - last number
 * @param {number} count - number of steps
 */
export function steps(a, b, count) {
  return Array.from({ length: count + 1 }, (_, i) => a + ((b - a) * i) / count);
}

/**
 * The same rows on the other side of the boat.
 *
 * @param {number[][][]} rows - rows of points
 */
export function mirrored(rows) {
  return rows.map((row) => row.map(([X, Y, Z]) => [X, Y, -Z])).reverse();
}

/** Stations along a hull, closer together at the ends where it bends most. */
const FRAMES = steps(-1, 1, 14).map((t) => Math.sin((t * Math.PI) / 2) * 0.55 + t * 0.45);

/**
 * The planks of a hull.
 *
 * @param {Object} shape - as for hullPoint
 * @param {boolean} isClinker - each strake lies over the edge of the one below
 * @param {function(number): Object} toneOf - colour of a strake, from its place 0..1 above the keel
 * @param {Function} add - takes a geometry and a colour
 */
export function plankHull(shape, isClinker, toneOf, add) {
  const strakes = 7;
  for (let j = 0; j < strakes; j++) {
    const [low, high] = [j / strakes, (j + 1) / strakes];
    const lap = isClinker && j ? 0.013 : 0;
    const edges = isClinker ? [low, high] : [low, (low + high) / 2, high];
    const rows = edges.map((v) => FRAMES.map((u) => hullPoint(shape, u, v, v == low ? lap : 0)));
    // the lower edge of the strake makes a thin shade along the hull
    const bands = lap ? [[FRAMES.map((u) => hullPoint(shape, u, low)), rows[0]], rows] : [rows];
    const colour = toneOf((low + high) / 2);
    for (const band of bands) for (const side of [band, mirrored(band)]) add(skin(side), colour);
  }
}

/**
 * The inside of an open hull, with ribs.
 *
 * @param {Object} shape - as for hullPoint
 * @param {Object} tone - colour
 * @param {Function} add - takes a geometry and a colour
 */
export function lineHull(shape, tone, add) {
  const rows = steps(0, 0.97, 5).map((v) => FRAMES.map((u) => hullPoint(shape, u * 0.985, v, -PLANKING)));
  add(skin(rows), tone);
  add(skin(mirrored(rows)), tone);
  for (const u of steps(-0.8, 0.72, Math.round(shape.long * 2))) {
    const wide = 0.05 / shape.long;
    const rib = [u - wide, u + wide].map((at) =>
      steps(0.1, 0.96, 5).map((v) => hullPoint(shape, at, v, -PLANKING - 0.018)),
    );
    add(skin(rib), tone);
    add(skin(mirrored(rib)), tone);
  }
}

/**
 * The rail along the gunwale, the stem, the keel and the stern.
 *
 * @param {Object} shape - as for hullPoint
 * @param {Object} rail - colour of the woodwork
 * @param {Object} stern - colour of a flat stern
 * @param {Function} add - takes a geometry and a colour
 */
export function trimHull(shape, rail, stern, add) {
  const edge = FRAMES.map((u) => hullPoint(shape, u, 1));
  const rows = [
    [0.02, -0.06],
    [0.028, 0.005],
    [0.012, 0.018],
    [-0.05, 0.018],
    [-0.052, -0.03],
  ].map(([out, up]) => edge.map(([X, Y, Z]) => [X, Y + up, Math.max(0, Z + out)]));
  add(skin(rows), rail);
  add(skin(mirrored(rows)), rail);
  /** A post along the end of the hull. */
  const post = (u, reach) => {
    const line = steps(0, 1.06, 7).map((v) => {
      const [X, Y] = hullPoint(shape, u, Math.min(v, 1));
      return [X, Y + Math.max(0, v - 1) * shape.depth * 1.4];
    });
    const sides = [
      [-0.03, 0.024],
      [reach, 0.018],
      [reach, -0.018],
      [-0.03, -0.024],
    ].map(([out, Z]) => line.map(([X, Y]) => [X + u * out, Y - 0.01, Z]));
    for (let i = 0; i < 3; i++) add(skin([sides[i], sides[i + 1]]), rail);
  };
  post(1, 0.05);
  if (!shape.transom) post(-1, 0.05);
  else {
    const half = steps(0, 1, 6).map((v) => hullPoint(shape, -1, v));
    add(skin([half, half.map(([X, Y, Z]) => [X, Y, -Z])]), stern);
  }
}
