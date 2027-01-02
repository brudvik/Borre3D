/**
 * @file What the quays in Horten and Moss are built of: masonry fronts, wooden piers, posts and bollards.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { QUAY_HEIGHT } from './berths.js';
import { STONE } from '../shading/masonry.js';

/** Concrete, worn on top and stained by the sea on the sides. */
export const QUAY_TOP = paint('#7f7a71', { kind: STONE.concrete });

/** The sides of the quays. */
export const QUAY_SIDE = paint('#857f74', { kind: STONE.concrete });

/** Timber dark with tar. */
export const TARRED_TIMBER = paint('#3a312b', { kind: 1 });

/** Heavy beams along the edges, brown with rust and oil. */
export const EDGE_BEAM = paint('#5c4034', { kind: 1 });

/** Posts and planks, grey from the weather. */
export const GREY_TIMBER = paint('#7d7265', { kind: 1 });

/** Galvanised and painted pipes. */
export const PIPE_RAIL = paint('#b9bcb8', { roughness: 0.55 });

/** Where the posts stand on the bottom. */
const SEA_FLOOR = -2.6;

/**
 * Builds the front of a quay with the water on the left of the line, and a floor behind it.
 *
 * @param {number[][]} line - the edge
 * @param {Map} parts - materials and geometries of the harbour
 * @param {Object} [options]
 * @param {number} [options.depth] - metres of the top behind the edge
 * @param {boolean} [options.hasBeam] - a heavy beam on blocks along the edge
 * @param {boolean} [options.hasPosts] - fender posts in front
 */
export function buildQuayEdge(line, parts, { depth = 5, hasBeam = true, hasPosts = true } = {}) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, parts);
      build.box(long + 0.3, QUAY_HEIGHT - 0.22 - SEA_FLOOR, 0.9, QUAY_SIDE, 0, SEA_FLOOR, 0.45);
      build.box(long + 0.3, 0.7, depth, QUAY_TOP, 0, QUAY_HEIGHT - 0.7, depth / 2 - 0.05);
      if (hasBeam) {
        build.box(long - 0.04, 0.24, 0.26, EDGE_BEAM, 0, QUAY_HEIGHT + 0.12, 0.3);
        build.box(0.5, 0.12, 0.3, EDGE_BEAM, 0, QUAY_HEIGHT, 0.3);
      }
      if (hasPosts) build.box(0.3, QUAY_HEIGHT + 0.25 - SEA_FLOOR, 0.3, TARRED_TIMBER, 0, SEA_FLOOR, -0.16);
      addFloor({
        at: [x + Math.sin(angle) * (depth / 2), y - Math.cos(angle) * (depth / 2)],
        angle,
        half: [long / 2 + 0.1, depth / 2],
        heights: [QUAY_HEIGHT, QUAY_HEIGHT],
        along: 'x',
      });
      if (hasBeam)
        // it does not reach up to the stairs beside the ship
        obstacles.push([
          x + Math.sin(angle) * 0.2,
          y - Math.cos(angle) * 0.2,
          angle,
          long / 2,
          0.25,
          QUAY_HEIGHT - 3,
          QUAY_HEIGHT + 2,
        ]);
    },
    3.6,
  );
}

/**
 * Builds a pier of planks on posts, and lets the visitor walk on it.
 *
 * @param {Object} pier - the middle `at`, `angle`, `half` length and width, `high`, its height, and the `sides` that
 *   have a beam along the edge
 * @param {Map} parts - materials and geometries of the harbour
 * @param {THREE.Material} [cover] - what is on top
 */
export function buildTimberPier(
  { at: [x, y], angle, half: [a, b], high = QUAY_HEIGHT, sides = [-1, 1] },
  parts,
  cover,
) {
  const build = createBuilder(x, y, 0, angle, parts);
  build.box(2 * a, 0.12, 2 * b, cover ?? GREY_TIMBER, 0, high - 0.12, 0);
  for (const e of sides) {
    build.box(2 * a, 0.34, 0.26, TARRED_TIMBER, 0, high - 0.48, e * (b - 0.25));
    build.box(2 * a, 0.2, 0.22, GREY_TIMBER, 0, high, e * (b - 0.13));
    build.box(2 * a, 0.18, 0.12, TARRED_TIMBER, 0, 0.65, e * (b - 0.02));
  }
  const rows = Math.max(2, Math.round((2 * b) / 3.4));
  const count = Math.max(2, Math.round((2 * a) / 2.7));
  for (let i = 0; i <= count; i++)
    for (let j = 0; j <= rows; j++) {
      const isOuter = j == 0 || j == rows || i == 0 || i == count;
      const post = new THREE.CylinderGeometry(0.14, 0.16, high - SEA_FLOOR - 0.1, 7);
      const [X, Z] = [-a + 0.12 + ((2 * a - 0.24) * i) / count, -b + (2 * b * j) / rows];
      if (isOuter) build.add(post, TARRED_TIMBER, X, (high + SEA_FLOOR) / 2, Z);
    }
  addFloor({ at: [x, y], angle, half: [a, b - 0.1], heights: [high, high], along: 'x' });
}

/**
 * Six posts bound together, which the ship leans on.
 *
 * @param {number[]} at - metres east and north
 * @param {number} high - height of the top in metres
 * @param {Map} parts - materials and geometries of the harbour
 */
export function driveDolphin([x, y], high, parts) {
  const build = createBuilder(x, y, 0, 0, parts);
  const height = high - SEA_FLOOR;
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI * 2) / 6;
    const post = new THREE.CylinderGeometry(0.21, 0.23, height + (i % 2) * 0.25, 8);
    const [X, Z] = [Math.cos(turn) * 0.36, Math.sin(turn) * 0.36];
    build.add(post, GREY_TIMBER, X, SEA_FLOOR + height / 2, Z, Z * -0.12, 0, X * 0.12);
  }
  // two beams bolted across the bundle, and one post in the middle
  build.add(
    new THREE.CylinderGeometry(0.21, 0.21, height, 8),
    GREY_TIMBER,
    0,
    SEA_FLOOR + height / 2 + 0.12,
    0,
  );
  for (const side of [-1, 1]) {
    build.box(1.35, 0.26, 0.14, GREY_TIMBER, 0, high - 1.05, side * 0.68);
    build.box(0.14, 0.26, 1.35, GREY_TIMBER, side * 0.68, high - 1.35, 0);
  }
}

/**
 * A bollard of cast iron.
 *
 * @param {number[]} at - metres east and north
 * @param {Map} parts - materials and geometries of the harbour
 */
export function placeBollard([x, y], parts) {
  const build = createBuilder(x, y, QUAY_HEIGHT, 0, parts);
  build.add(new THREE.CylinderGeometry(0.15, 0.2, 0.5, 12), TARRED_TIMBER, 0, 0.25, 0);
  build.add(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12), TARRED_TIMBER, 0, 0.52, 0);
  obstacles.push([x, y, 0, 0.3, 0.3, 0, QUAY_HEIGHT + 0.6]);
}

/**
 * Lays a pipe through some points, with soft bends.
 *
 * @param {Object} build - from createBuilder
 * @param {number[][]} points - X, Y and Z
 * @param {number} [radius] - of the pipe
 * @param {number} [bend] - metres before a corner where the bend begins
 */
export function bendPipe(build, points, radius = 0.027, bend = 0.22) {
  const corners = points.map((point) => new THREE.Vector3(...point));
  const path = new THREE.CurvePath();
  let start = corners[0];
  for (let i = 1; i < corners.length - 1; i++) {
    const [before, corner, after] = [corners[i - 1], corners[i], corners[i + 1]];
    const near = (other) => corner.clone().lerp(other, Math.min(0.45, bend / corner.distanceTo(other)));
    const [enter, leave] = [near(before), near(after)];
    path.add(new THREE.LineCurve3(start, enter));
    path.add(new THREE.QuadraticBezierCurve3(enter, corner, leave));
    start = leave;
  }
  path.add(new THREE.LineCurve3(start, corners[corners.length - 1]));
  for (const curve of path.curves) {
    const parts = curve.isLineCurve3 ? 1 : 5;
    build.add(new THREE.TubeGeometry(curve, parts, radius, 7, false), PIPE_RAIL, 0, 0, 0);
  }
}

/** Chains along the edges. */
const CHAIN_IRON = paint('#3f3e3c', { metalness: 0.4, roughness: 0.6 });

/**
 * Hangs a chain between two posts, along X.
 *
 * @param {Object} build - from createBuilder, halfway between the posts
 * @param {number} long - metres between the posts
 * @param {number} high - height of its ends
 * @param {number} Z - how far to the side it hangs
 * @param {number} [sag] - metres it hangs down in the middle
 */
export function hangChain(build, long, high, Z, sag = 0.22) {
  const count = 6;
  const level = (i) => high - sag * (1 - ((2 * i) / count - 1) ** 2);
  for (let i = 0; i < count; i++) {
    const [low, top] = [level(i), level(i + 1)];
    const step = long / count;
    const [X, Y] = [-long / 2 + step * (i + 0.5), (low + top) / 2];
    build.box(
      Math.hypot(step, top - low),
      0.032,
      0.032,
      CHAIN_IRON,
      X,
      Y,
      Z,
      0,
      0,
      Math.atan2(top - low, step),
    );
  }
}
