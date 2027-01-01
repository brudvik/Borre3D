/**
 * @file The concrete quay on Vealøs with the slipway, and the track that carried boats sideways along the hall.
 *
 * All lines are from the aerial photo of 18 May 1964: two long pale strips with dark slots across between them, and at
 * the end rails that go down into the water between two piers. That it was a side track for cradles is how the picture
 * is read here. The heights, the cradle and the tall posts are assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { addFloor } from '../../core/storeys.js';
import { TARRED, TARRED_POST } from '../../landmarks/harbour-quay.js';
import { layBar } from '../../karljohansvern/ships/ship-hull.js';
import { STONE } from '../../shading/masonry.js';
import { BOAT_HALL, BOAT_HALL_PLACE, hallPoint } from './hangar-frame.js';

/** Concrete, worn rails, and the dark timber in the slots. */
const SLIP_PAINT = {
  concrete: paint('#b6b2a5', { kind: STONE.concrete }),
  edge: paint('#9d998c', { kind: STONE.concrete }),
  rail: paint('#6d5646', { roughness: 0.7 }),
  slot: paint('#4a463f', { kind: 1 }),
  steel: paint('#5b6164', { roughness: 0.6, metalness: 0.3 }),
};

/**
 * The piers beside the slip and the edge of the quay, in the measures of the hall: from and to along X, and along Z.
 */
const SLIP_PIERS = [
  [-8.5, -1.9, 9, 39.4],
  [-12.6, -8.5, 9, 25.6],
  [7.6, 12.6, 24, 39.5],
];

/** The edge of the quay towards the harbour, in the same measures. */
const SLIP_QUAY_EDGE = [
  [12.4, 27],
  [20, 26.7],
  [84.4, 32.7],
];

/** The side track: from and to along X, and the strips that the rails lie on. */
const SIDE_TRACK = { from: 0.5, to: 77, rails: [3.4, 10] };

/** The slip: its rails along X, where it leaves the level yard, and where and how deep it ends. */
const SLIP_WAY = { rails: [-0.6, 1.6, 4.2, 6.4], top: 11, foot: 42, deep: -1.9 };

/**
 * The side track with its slots and rails.
 *
 * @param {Object} build - builder in the measures of the hall
 */
function laySideTrack(build) {
  const { from, to, rails } = SIDE_TRACK;
  const [middle, long, level] = [(from + to) / 2, to - from, BOAT_HALL.floor];
  const [near, far] = rails;
  build.box(long + 1, 0.5, far - near + 1.6, SLIP_PAINT.concrete, middle, level - 0.48, (near + far) / 2);
  for (const Z of rails) {
    build.box(long, 0.05, 0.5, SLIP_PAINT.edge, middle, level + 0.02, Z);
    build.box(long, 0.09, 0.08, SLIP_PAINT.rail, middle, level + 0.03, Z);
  }
  for (let i = 0, X = from + 1.2; X < to - 1; X += i++ % 2 ? 3.3 : 2.2) {
    build.box(0.62, 0.03, far - near - 1.1, SLIP_PAINT.slot, X, level + 0.01, (near + far) / 2);
    build.box(0.07, 0.07, far - near - 1.1, SLIP_PAINT.rail, X, level + 0.02, (near + far) / 2);
  }
}

/**
 * The slip with its rails and a cradle at the edge of the water.
 *
 * @param {Object} build - builder in the measures of the hall
 */
function laySlipWay(build) {
  const { rails, top, foot, deep } = SLIP_WAY;
  const at = (Z) => BOAT_HALL.floor + ((deep - BOAT_HALL.floor) * (Z - top)) / (foot - top);
  const slope = Math.atan2(BOAT_HALL.floor - deep, foot - top);
  const [middle, long] = [(top + foot) / 2, Math.hypot(foot - top, BOAT_HALL.floor - deep)];
  build.box(9.6, 0.5, long, SLIP_PAINT.edge, 2.9, at(middle) - 0.5, middle, slope);
  for (const X of rails) {
    build.box(0.34, 0.16, long, TARRED, X, at(middle) - 0.02, middle, slope);
    build.box(0.09, 0.1, long, SLIP_PAINT.rail, X, at(middle) + 0.13, middle, slope);
  }
  for (const [a, b, Z] of [
    [-0.6, 1.6, 19],
    [4.2, 6.4, 22.5],
  ]) {
    for (const X of [a, b]) build.box(0.3, 0.35, 7, SLIP_PAINT.steel, X, at(Z) + 0.45, Z, slope);
    for (const d of [-2.8, 0, 2.8])
      build.box(b - a + 1.6, 0.3, 0.3, TARRED, (a + b) / 2, at(Z + d) + 0.8, Z + d);
    for (const X of [a, b])
      for (const d of [-2.8, 2.8])
        layBar(build, TARRED, [X, at(Z + d) + 1, Z + d], [X, at(Z + d) + 2.4, Z + d], 0.16);
    build.obstruct((a + b) / 2, Z, 1.9, 3.6, 0, 3);
  }
  addFloor({
    at: hallPoint(2.9, middle),
    angle: BOAT_HALL_PLACE.angle,
    along: 'z',
    half: [4.8, (foot - top) / 2],
    heights: [BOAT_HALL.floor, deep],
  });
}

/** Builds the quay, the slip and the side track. */
export function buildBoatSlip() {
  const { at, angle } = BOAT_HALL_PLACE;
  const build = createBuilder(at[0], at[1], 0, angle);
  const level = BOAT_HALL.floor;
  for (const [x0, x1, z0, z1] of SLIP_PIERS) {
    const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
    build.box(x1 - x0, level + 3, z1 - z0, SLIP_PAINT.concrete, X, -3, Z);
    addFloor({
      at: hallPoint(X, Z),
      angle,
      along: 'x',
      half: [(x1 - x0) / 2, (z1 - z0) / 2],
      heights: [level, level],
    });
  }
  for (let i = 1; i < SLIP_QUAY_EDGE.length; i++) {
    const [[x0, z0], [x1, z1]] = [SLIP_QUAY_EDGE[i - 1], SLIP_QUAY_EDGE[i]];
    const [long, turn] = [Math.hypot(x1 - x0, z1 - z0), Math.atan2(z1 - z0, x1 - x0)];
    const [X, Z] = [(x0 + x1) / 2 + Math.sin(turn) * 2.6, (z0 + z1) / 2 - Math.cos(turn) * 2.6];
    build.box(long + 0.2, level + 3, 5.2, SLIP_PAINT.concrete, X, -3, Z, 0, -turn);
    build.box(
      long + 0.2,
      0.2,
      0.3,
      SLIP_PAINT.edge,
      X - Math.sin(turn) * 2.4,
      level,
      Z + Math.cos(turn) * 2.4,
      0,
      -turn,
    );
    addFloor({
      at: hallPoint(X, Z),
      angle: angle - turn,
      along: 'x',
      half: [long / 2, 2.6],
      heights: [level, level],
    });
    for (let d = 3; d < long; d += 9) {
      const [px, pz] = [
        x0 + Math.cos(turn) * d + Math.sin(turn) * 0.8,
        z0 + Math.sin(turn) * d - Math.cos(turn) * 0.8,
      ];
      build.add(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 12), TARRED, px, level + 0.27, pz);
      build.add(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 12), TARRED, px, level + 0.56, pz);
      build.obstruct(px, pz, 0.25, 0.25, 0, level + 1);
    }
  }
  // three tall posts on the pier, which threw long lines over the water
  for (const [X, Z] of [
    [-2.6, 27.5],
    [-2.9, 20.5],
    [-2.6, 13.6],
  ]) {
    build.add(new THREE.CylinderGeometry(0.1, 0.17, 10.5, 10), TARRED_POST, X, level + 5.2, Z);
    layBar(build, SLIP_PAINT.steel, [X, level + 10, Z], [X + 1.7, level + 10.3, Z], 0.07);
    build.add(
      new THREE.CylinderGeometry(0.07, 0.26, 0.2, 12),
      SLIP_PAINT.concrete,
      X + 1.7,
      level + 10.15,
      Z,
    );
    build.obstruct(X, Z, 0.25, 0.25);
  }
  laySideTrack(build);
  laySlipWay(build);
  build.finish();
}
