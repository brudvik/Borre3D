/**
 * @file The roofs of the administration building on Bastøy: steep slate that is flatter at the eaves, a dome of zinc on
 * the tower, and tall chimneys of brick.
 */
import { chimney } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { turned } from '../church/rooms/church-shapes.js';
import {
  CORNER_ROOM,
  CROSS_WING,
  STOREY_BANDS,
  MAIN_HOUSE,
  NORTH_BAY,
  SOUTH_BAY,
  STAIR_TOWER,
} from './administration-plan.js';
import { BRICKWORK } from './brickwork.js';

/** Slate, zinc and the dark red boards along the gables. */
const ROOFING = {
  slate: paint('#83857f', { kind: 4, side: 2 }),
  zinc: paint('#8b9092', { kind: 5, side: 2, metalness: 0.3, roughness: 0.55 }),
  boards: paint('#6d2a24', { kind: 1 }),
  brick: paint('#75402f', { kind: 6 }),
};

/** The shape of a roof: metres from the ridge, and the height there. It is flatter towards the eaves. */
const MAIN_SHAPE = [
  [0, STOREY_BANDS.ridge],
  [6, 9.15],
  [7.45, 8],
];

/** The shape of the roof over the wing, in the same way. */
const WING_SHAPE = [
  [0, STOREY_BANDS.ridge],
  [5.3, 9.2],
  [6.75, 8],
];

/**
 * The height of a roof at a distance from its ridge.
 *
 * @param {number[][]} shape - the shape of the roof
 * @param {number} away - metres from the ridge
 */
function roofHeight(shape, away) {
  const i = shape.findIndex(([d]) => d >= away);
  if (i <= 0) return i ? shape[shape.length - 1][1] : shape[0][1];
  const [[a, high], [b, low]] = [shape[i - 1], shape[i]];
  return high + ((low - high) * (away - a)) / (b - a);
}

/**
 * The main roof, with a slope towards the south as well.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverMainHouse(build) {
  const { slate } = ROOFING;
  const north = CROSS_WING.middle;
  const reach = MAIN_HOUSE.z1 + 0.6;
  const start = reach - 6.6;
  const end = (away) => start + (away * 6.6) / 7.45;
  for (let i = 1; i < MAIN_SHAPE.length; i++) {
    const [[a, high], [b, low]] = [MAIN_SHAPE[i - 1], MAIN_SHAPE[i]];
    for (const e of [-1, 1])
      build.face(
        slate,
        [e * a, high, north],
        [e * b, low, north],
        [e * b, low, end(b)],
        [e * a, high, end(a)],
      );
    build.face(slate, [-a, high, end(a)], [a, high, end(a)], [b, low, end(b)], [-b, low, end(b)]);
  }
  const [edge, low] = MAIN_SHAPE[2];
  // under the eaves, and the gutters
  for (const e of [-1, 1]) {
    const inner = e * (MAIN_HOUSE.half - 0.05);
    build.face(
      BRICKWORK.cream,
      [e * edge, low, -2],
      [inner, low, -2],
      [inner, low, reach],
      [e * edge, low, reach],
    );
    build.box(0.13, 0.13, reach + 1.5, ROOFING.zinc, e * edge, low - 0.05, (reach - 1.5) / 2);
  }
  build.face(
    BRICKWORK.cream,
    [-edge, low, 13.95],
    [edge, low, 13.95],
    [edge, low, reach],
    [-edge, low, reach],
  );
  build.box(2 * edge, 0.13, 0.13, ROOFING.zinc, 0, low - 0.05, reach);
  // the ridge and its zinc
  build.box(0.3, 0.1, start - north, ROOFING.zinc, 0, STOREY_BANDS.ridge - 0.02, (start + north) / 2);
  build.box(0.75, 0.5, 0.5, ROOFING.zinc, 1.1, 11.1, 11.55);
}

/**
 * The roof over the wing: a pointed gable in the west, and a gable that is cut at the top in the east.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverCrossWing(build) {
  const { slate, boards } = ROOFING;
  const { x0, x1, middle } = CROSS_WING;
  const [west, east] = [x0 - 0.55, x1 + 0.45];
  const [cutFrom, cutAt] = [4.9, 11.3];
  const cutReach = 3.58;
  const shape = [WING_SHAPE[0], [cutReach, cutAt], ...WING_SHAPE.slice(1)];
  const endAt = [cutFrom, east, east, east];
  for (const e of [-1, 1])
    for (let i = 1; i < shape.length; i++) {
      const [[a, high], [b, low]] = [shape[i - 1], shape[i]];
      const [za, zb] = [middle + e * a, middle + e * b];
      build.face(slate, [west, high, za], [west, low, zb], [endAt[i], low, zb], [endAt[i - 1], high, za]);
      const run = Math.hypot(b - a, high - low);
      const turn = -e * Math.atan2(high - low, b - a);
      for (const X of i == 1 ? [west] : [west, east])
        build.box(0.08, 0.3, run + 0.1, boards, X, (high + low) / 2 - 0.2, (za + zb) / 2, -turn);
    }
  build.face(
    slate,
    [cutFrom, STOREY_BANDS.ridge, middle],
    [east + 0.1, cutAt - 0.05, middle - cutReach],
    [east + 0.1, cutAt - 0.05, middle + cutReach],
  );
  build.box(0.08, 0.28, 2 * cutReach, boards, east + 0.05, cutAt - 0.3, middle);
  build.box(cutFrom - west, 0.1, 0.3, ROOFING.zinc, (cutFrom + west) / 2, STOREY_BANDS.ridge - 0.02, middle);
  const [edge, low] = WING_SHAPE[2];
  for (const e of [-1, 1]) {
    const wall = middle + e * 6.1;
    build.face(
      BRICKWORK.cream,
      [west, low, middle + e * edge],
      [east, low, middle + e * edge],
      [east, low, wall],
      [west, low, wall],
    );
  }
  build.box(east - west, 0.13, 0.13, ROOFING.zinc, (west + east) / 2, low - 0.05, middle - edge);
}

/**
 * The small gable over the north door. Its roof runs into the roof of the wing.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverNorthBay(build) {
  const { slate, boards } = ROOFING;
  const { x0, x1, z } = NORTH_BAY;
  const [middle, front] = [(x0 + x1) / 2, z - 0.4];
  const shape = [
    [0, 13.1],
    [0.62, 11.75],
    [1.9, 9.1],
    [2.65, 8],
  ];
  const behind = (h) => {
    for (let away = 0; away < 6.75; away += 0.05)
      if (roofHeight(WING_SHAPE, away) < h) return CROSS_WING.middle - away + 0.1;
    return CROSS_WING.middle - 6.7;
  };
  const starts = [front + 1, front, front, front];
  for (const e of [-1, 1])
    for (let i = 1; i < shape.length; i++) {
      const [[a, high], [b, low]] = [shape[i - 1], shape[i]];
      const [xa, xb] = [middle + e * a, middle + e * b];
      build.face(
        slate,
        [xa, high, starts[i - 1]],
        [xb, low, starts[i]],
        [xb, low, behind(low)],
        [xa, high, behind(high)],
      );
      if (i == 1) continue;
      const run = Math.hypot(b - a, high - low);
      build.box(
        run + 0.06,
        0.24,
        0.08,
        boards,
        (xa + xb) / 2,
        (high + low) / 2 - 0.2,
        front,
        0,
        0,
        -e * Math.atan2(high - low, b - a),
      );
    }
  build.face(slate, [middle, 13.1, front + 1], [middle - 0.62, 11.75, front], [middle + 0.62, 11.75, front]);
  build.box(1.3, 0.2, 0.08, boards, middle, 11.55, front);
}

/**
 * The low roofs, and the dome of the tower.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverLowParts(build) {
  const { zinc, slate } = ROOFING;
  const corner = CORNER_ROOM;
  const [x0, x1, z0, z1] = [corner.x0 - 0.3, CROSS_WING.x0, CROSS_WING.z0 - 0.3, corner.z1 + 0.3];
  build.box(x1 - x0, 0.16, z1 - z0, zinc, (x0 + x1) / 2, corner.top, (z0 + z1) / 2, 0, 0, 0.05);
  const bay = SOUTH_BAY;
  const wall = MAIN_HOUSE.z1;
  const shed = (a, b, back, high, low) =>
    build.face(slate, [a, high, wall], [b, high, wall], [b, low, back], [a, low, back]);
  shed(bay.x0 - 0.2, bay.x1 + 0.35, bay.z + 0.4, 8, bay.top);
  build.box(
    bay.x1 - bay.x0 + 0.5,
    0.18,
    0.1,
    ROOFING.boards,
    (bay.x0 + bay.x1) / 2 + 0.1,
    bay.top - 0.17,
    bay.z + 0.38,
  );
  shed(bay.x1, bay.lowX + 0.3, bay.lowZ + 0.35, 4.3, bay.lowTop + 0.05);
  const { x, z, radius, top } = STAIR_TOWER;
  const dome = turned(
    [
      [radius, top - 0.05],
      [radius + 0.38, top],
      [radius + 0.36, top + 0.12],
      [radius + 0.02, top + 0.75],
      [radius - 0.3, top + 1.35],
      [radius - 0.75, top + 1.95],
      [radius - 1.35, top + 2.5],
      [0.45, top + 2.95],
      [0.2, top + 3.5],
      [0.06, top + 4.3],
      [0.03, top + 4.9],
    ],
    28,
  );
  build.add(dome, zinc, x, 0, z);
  build.add(new THREE.SphereGeometry(0.11, 10, 8), zinc, x, top + 4.95, z);
  build.box(0.4, 0.2, 0.02, zinc, x + 0.2, top + 5.1, z);
}

/**
 * Covers the house.
 *
 * @param {Object} build - builder from createBuilder
 */
export function coverAdministration(build) {
  coverMainHouse(build);
  coverCrossWing(build);
  coverNorthBay(build);
  coverLowParts(build);
  const { brick } = ROOFING;
  chimney(build, 1.65, -9.3, 12, 7.1, 1.35, brick);
  build.box(1.5, 0.16, 1.5, brick, 1.65, 17.4, -9.3);
  chimney(build, 3.3, -5.9, 11.5, 4.5, 0.85, brick);
  chimney(build, -0.95, 12.4, 9.5, 2.9, 0.8, brick);
}
