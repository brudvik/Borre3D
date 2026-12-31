/**
 * @file The side of Kronstad, Raveien 10, towards the lane: the low annex of white boards, its door with stairs, the
 * tall window beside the shop, and what is fixed to the wall.
 *
 * All of it is measured in an undated photo from the lane, sent in by the owner of this project. The camera was found
 * from the windows along the road. The colours are assumed, since the photo is black and white.
 */
import { paint } from '../core/materials.js';
import { STEP_STONE } from '../houses/street-shops.js';
import { KRONSTAD_CONCRETE, KRONSTAD_HALF, KRONSTAD_PLASTER } from './kronstad-parts.js';

/** The annex: its ends along the house, its sides across it, and how high the roof is by the road and by the sea. */
const LANE_ANNEX = { from: 6.9, to: 8.7, west: 0.75, east: 4.4, high: 2.52, low: 2.36, foot: -0.16 };

/** White boards, a roof of sheet iron, and dark window frames. */
const [LANE_BOARDS, LANE_ROOF, LANE_FRAME] = [
  paint('#dedcd2', { kind: 1, side: 2 }),
  paint('#7d8387', { side: 2 }),
  paint('#4d4a46'),
];

/** Rails of iron. */
const LANE_IRON = paint('#4f5150', { roughness: 0.5, metalness: 0.4 });

/** Insulators of porcelain high up by the corner, where the wires came in: across the gable, and height. */
const INSULATORS = [
  [-4.05, 5.5],
  [-4.3, 5.35],
  [-4.42, 5.62],
  [-4.42, 5.05],
  [-4.42, 4.5],
];

/**
 * The annex: concrete below, boards above, a roof that is nearly flat, and a wide window with four panes.
 *
 * @param {Object} build - builder of the house
 */
function raiseAnnex(build) {
  const { from, to, west, east, high, low, foot } = LANE_ANNEX;
  const [middle, across, long] = [(from + to) / 2, (west + east) / 2, to - from];
  build.box(long, 1.75, east - west, KRONSTAD_CONCRETE, middle, foot - 1.75, across);
  build.face(LANE_BOARDS, [to, foot, west], [to, foot, east], [to, low, east], [to, high, west]);
  for (const [Z, top] of [
    [west, high],
    [east, low],
  ])
    build.face(LANE_BOARDS, [from, foot, Z], [to, foot, Z], [to, top, Z], [from, top, Z]);
  const tilt = Math.atan((high - low) / (east - west));
  build.box(long + 0.3, 0.1, east - west + 0.7, LANE_ROOF, middle + 0.12, (high + low) / 2, across, tilt);
  build.window('g', 2.45, 1, 2, 1.36, to, { trim: LANE_FRAME, columns: 4 });
  // two dark openings to the cellar
  for (const Z of [1.48, 2.08]) build.box(0.05, 0.52, 0.5, paint('#24211f'), to + 0.01, -0.92, Z);
  build.obstruct(middle, across, long / 2 + 0.3, (east - west) / 2 + 0.3);
}

/**
 * The door of the annex, which looks to the road, with a small roof, and stairs down along the wall of the house.
 *
 * @param {Object} build - builder of the house
 * @param {THREE.Material} white - paint
 */
function setAnnexDoor(build, white) {
  const [X, Z] = [7.72, LANE_ANNEX.west];
  build.box(0.98, 2.02, 0.07, white, X, -0.14, Z - 0.02);
  build.box(0.8, 1.9, 0.07, paint('#6b6257', { kind: 1 }), X, -0.14, Z - 0.035);
  build.box(1.2, 0.05, 0.22, white, X, 1.94, Z - 0.1);
  build.box(1.15, 1.3, 0.5, STEP_STONE, X, -1.48, Z - 0.25);
  for (let i = 0; i < 3; i++) build.box(1.15, 1.2, 0.3, STEP_STONE, X, -1.57 - i * 0.19, Z - 0.65 - i * 0.3);
  const [rail, down] = [X + 0.55, Math.atan(0.57 / 0.9)];
  for (const [y, out] of [
    [-0.18, 0.08],
    [-0.18, 0.48],
    [-0.75, 1.38],
  ])
    build.box(0.035, 0.92, 0.035, LANE_IRON, rail, y, Z - out);
  build.box(0.035, 0.035, 0.44, LANE_IRON, rail, 0.72, Z - 0.28);
  build.box(0.035, 0.035, 1.07, LANE_IRON, rail, 0.44, Z - 0.93, -down);
}

/**
 * Builds the annex, and dresses the gable towards the lane.
 *
 * @param {Object} build - builder of the house
 */
export function dressLaneGable(build) {
  const { long, wide } = KRONSTAD_HALF;
  const white = paint('#eeebe0', { kind: 5 });
  raiseAnnex(build);
  setAnnexDoor(build, white);
  build.window('g', -1.54, 0.56, 2.2, 0.8, long, { trim: LANE_FRAME, columns: 1, sill: false });
  // the bands along the front go on around the corner, as far as the window
  build.box(0.08, 0.1, wide - 0.95, white, long, 2.33, -(wide + 0.95) / 2);
  build.box(0.08, 0.08, wide - 0.8, KRONSTAD_PLASTER, long, 0.3, -(wide + 0.8) / 2);
  const wall = long + 0.05;
  for (const [Z, y] of INSULATORS) {
    build.box(0.16, 0.03, 0.03, LANE_IRON, wall + 0.08, y - 0.05, Z);
    build.add(new THREE.CylinderGeometry(0.035, 0.05, 0.11, 8), white, wall + 0.15, y + 0.02, Z);
  }
}
