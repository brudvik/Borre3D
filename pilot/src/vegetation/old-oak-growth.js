/**
 * @file Grows an old oak that has stood in the open: a short and thick stem with a foot that spreads, a few heavy limbs
 * that leave it low down, and a wide crown of rounded heaps of leaves.
 */
import { TAU, vec3 } from '../core/helpers.js';
import { buildGeometry, mergeGeometries } from '../core/meshes.js';
import { randomBetween } from '../core/random.js';
import { state } from '../core/state.js';
import { leafGeometry, woodGeometry } from './tree-growth.js';
import { TREE_TYPES } from './tree-types.js';

/** Width of the crown on a tree one unit high. */
export const OAK_WIDTH = 1.1;

/** Numbers of heavy limbs, of heaps of leaves and of tufts in each heap. */
const [OAK_LIMBS, LEAF_HEAPS, HEAP_TUFTS] = [10, 74, 13];

/** The leaves, on a wider crown and in smaller tufts than on a young oak. */
const OLD_LEAVES = { ...TREE_TYPES.oak, crownWidth: OAK_WIDTH, clusterSize: 0.096 };

/** Heights of the rings of the stem, as shares of the height where the limbs leave it. */
const STEM_RINGS = [-0.12, 0, 0.08, 0.18, 0.32, 0.5, 0.7, 0.88, 1.04, 1.2];

/**
 * A point in the crown.
 *
 * @param {number} round - angle around the stem
 * @param {number} up - angle above the middle of the crown
 * @param {number} reach - 1 at the outside
 */
const crownPoint = (round, up, reach) =>
  vec3(
    (Math.cos(round) * Math.cos(up) * OAK_WIDTH * reach) / 2,
    0.57 + Math.sin(up) * 0.4 * reach,
    (Math.sin(round) * Math.cos(up) * OAK_WIDTH * reach) / 2,
  );

/**
 * The stem: ribs that run down into the roots, burrs, and on the thickest a hollow that has opened.
 *
 * @param {number} radius - of the stem at the height of a chest
 * @param {number} fork - how high the limbs leave it
 * @param {boolean} isHollow - true for a stem with an opening
 */
function stemGeometry(radius, fork, isHollow) {
  const [sides, positions, uvs, indices] = [26, [], [], []];
  const [turn, bend] = [randomBetween(0, TAU), randomBetween(0, TAU)];
  STEM_RINGS.forEach((share, ring) => {
    const foot = Math.exp(-Math.max(0, share) * 6.5);
    const lean = Math.max(0, share) ** 2 * radius * 0.35;
    for (let i = 0; i <= sides; i++) {
      const angle = (i / sides) * TAU;
      const ribs = Math.cos(angle * 5 + turn) * 0.6 + Math.cos(angle * 8 + turn * 2.3) * 0.4;
      const burrs = Math.sin(angle * 3 + share * 9 + turn) * 0.045;
      let r = radius * (1 + foot * (0.34 + 0.24 * ribs) + ribs * 0.045 + burrs - 0.16 * Math.min(1, share));
      if (share > 1) r *= 1 - (share - 1) * 2.4;
      const off = Math.atan2(Math.sin(angle - 5.2), Math.cos(angle - 5.2));
      if (isHollow) r *= 1 - 0.62 * Math.exp(-((off / 0.3) ** 2) - ((share - 0.36) / 0.2) ** 2);
      positions.push(
        Math.cos(angle) * r + Math.cos(bend) * lean,
        share * fork,
        Math.sin(angle) * r + Math.sin(bend) * lean,
      );
      uvs.push((i / sides) * Math.max(1, Math.round(radius * 34)), share * fork * 7);
      if (!ring || !i) continue;
      const at = positions.length / 3 - 1;
      const under = at - sides - 1;
      indices.push(under - 1, at - 1, under, under, at - 1, at);
    }
  });
  const geometry = buildGeometry(positions, uvs, indices);
  geometry.computeVertexNormals();
  // the first and the last corner of a ring are the same place, and must not show as a seam
  const { array } = geometry.attributes.normal;
  for (let ring = 0; ring < STEM_RINGS.length; ring++) {
    const [first, last] = [ring * (sides + 1) * 3, (ring * (sides + 1) + sides) * 3];
    for (let axis = 0; axis < 3; axis++)
      array[first + axis] = array[last + axis] = (array[first + axis] + array[last + axis]) / 2;
  }
  return geometry;
}

/**
 * Pieces of a branch that bends between two points.
 *
 * @param {Object[]} way - where it starts, what it bends towards, and where it ends
 * @param {number[]} radii - at the start and at the end
 * @param {number} count - of pieces
 * @param {number} crooked - how far a joint may be out of line
 */
function bentBranch([from, towards, to], [thick, thin], count, crooked) {
  const pieces = [];
  let [last, lastRadius] = [from, thick];
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const next = from
      .clone()
      .multiplyScalar((1 - t) ** 2)
      .addScaledVector(towards, 2 * t * (1 - t))
      .addScaledVector(to, t * t);
    if (i < count)
      next.add(
        vec3(randomBetween(-1, 1), randomBetween(-1, 1), randomBetween(-1, 1)).multiplyScalar(crooked),
      );
    const radius = thick + (thin - thick) * t ** 0.7;
    pieces.push([last, next, lastRadius, radius]);
    [last, lastRadius] = [next, radius];
  }
  return pieces;
}

/**
 * Grows an old oak one unit high. Returns the geometry of the wood and of the leaves.
 *
 * @param {number} thickness - of the stem, as a share of the width of the crown
 * @param {number} seed - random seed
 * @param {boolean} [isCandelabra] - true when the limbs go far out before they turn up
 */
export function growOldOak(thickness, seed, isCandelabra = false) {
  state.randomSeed = seed;
  const radius = (thickness * OAK_WIDTH) / 2;
  const fork = isCandelabra ? 0.15 : 0.2;
  const [segments, joints, tufts] = [[], [], []];
  for (let i = 0; i < OAK_LIMBS; i++) {
    const share = (i + 0.5) / OAK_LIMBS;
    const round = i * 2.4 + randomBetween(-0.3, 0.3);
    const end = crownPoint(round, -0.42 + share * 1.75, randomBetween(0.72, 0.86));
    const start = vec3(
      Math.cos(round) * radius * 0.35,
      fork * (0.72 + 0.4 * share),
      Math.sin(round) * radius * 0.35,
    );
    const out = isCandelabra ? 0.85 : 0.5;
    const towards = vec3(end.x * out, start.y + (end.y - start.y) * (isCandelabra ? 0.08 : 0.5), end.z * out);
    const thick = Math.max(0.011, radius * (0.56 - 0.2 * share));
    for (const piece of bentBranch([start, towards, end], [thick, thick * 0.24], 7, 0.014)) {
      segments.push(piece);
      joints.push([piece[1], piece[3]]);
    }
  }
  for (let i = 0; i < LEAF_HEAPS; i++) {
    const up = Math.asin(-0.52 + (1.5 * (i + 0.5)) / LEAF_HEAPS);
    const round = i * 2.39996 + randomBetween(-0.2, 0.2);
    const lump = 0.07 * Math.sin(round * 3 + seed) * Math.cos(up * 4);
    const heap = crownPoint(round, up, randomBetween(0.74, 0.92) + lump);
    const [joint, thick] = joints.reduce((best, other) =>
      other[0].distanceTo(heap) < best[0].distanceTo(heap) ? other : best,
    );
    const middle = joint
      .clone()
      .lerp(heap, 0.5)
      .add(vec3(0, 0.02, 0));
    segments.push(...bentBranch([joint, middle, heap], [Math.min(0.009, thick * 0.7), 0.0022], 3, 0.01));
    for (let k = 0; k < HEAP_TUFTS; k++) {
      const away = vec3(randomBetween(-1, 1), randomBetween(-0.75, 0.75), randomBetween(-1, 1));
      const tuft = heap.clone().addScaledVector(away, 0.1);
      tuft.y = Math.max(0.13, tuft.y);
      if (k % 4 == 0) segments.push([heap, tuft, 0.0022, 0.0008]);
      tufts.push([tuft, 1]);
    }
  }
  return [
    mergeGeometries(
      [stemGeometry(radius, fork, thickness > 0.1), woodGeometry(segments)].map((part) =>
        part.toNonIndexed(),
      ),
    ),
    leafGeometry(tufts, OLD_LEAVES),
  ];
}
