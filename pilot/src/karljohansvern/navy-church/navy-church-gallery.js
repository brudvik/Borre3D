/**
 * @file The galleries of Horten church, the stairs up to them, and the organ with its front from 1855.
 */
import { flatWall, rectangle } from '../../church/rooms/church-shapes.js';
import { alongWall, foil, pointedOutline, tapered } from '../gothic-walls.js';
import { NAVY_HALL, PIERS, bundlePier } from './navy-church-hall.js';

/** How near the middle the galleries come, the floor, the top of the front, and the end of the one in the west. */
export const LOFT = { edge: 3.9, floor: 5.05, rail: 6.1, organ: -7.35, east: 11.35 };

/** The stairs along the outer walls: from X, to X, and the edge towards the aisle. */
const LOFT_STAIRS = { foot: -4.9, head: -10.6, edge: 6.1 };

/**
 * The front of a gallery: panels with trefoils in two rows, with boards behind, between rails with gold.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} paints - from hallPaints
 * @param {number[][]} line - from one end to the other, with the nave on the right
 */
function loftFront(build, paints, line) {
  const wall = alongWall(build, ...line);
  const { length } = wall;
  const [low, high] = [LOFT.floor - 0.2, LOFT.rail];
  const count = Math.round(length / 0.46);
  const wide = length / count;
  const holes = [];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * wide;
    holes.push(foil(u, low + 0.38, 0.19, 3), foil(u, low + 0.86, 0.19, 3));
  }
  wall.add(flatWall('l', 0, rectangle(0, length, low, high), holes), paints.grey);
  wall.add(flatWall('l', -0.05, rectangle(0, length, low, high)), paints.dark);
  for (const [y, size, out, material] of [
    [low - 0.16, 0.2, 0.05, paints.grey],
    [low + 0.02, 0.05, 0.07, paints.gold],
    [low + 0.6, 0.03, 0.02, paints.gold],
    [high - 0.08, 0.05, 0.05, paints.gold],
    [high - 0.02, 0.09, 0.06, paints.grey],
  ]) {
    const rail = new THREE.BoxGeometry(length, size, 0.14);
    wall.add(rail.translate(length / 2, y + size / 2, out - 0.06), material);
  }
}

/**
 * The stairs on one side, with what keeps the visitor on them.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 * @param {number} e - 1 in the south, and -1 in the north
 */
function loftStairs(house, paints, e) {
  const build = house.inner;
  const { foot, head, edge } = LOFT_STAIRS;
  const { half, floor } = NAVY_HALL;
  const count = 25;
  const [going, rise] = [(foot - head) / count, (LOFT.floor - floor) / count];
  const Z = (e * (edge + half)) / 2;
  const wide = half - edge;
  for (let i = 0; i < count; i++) {
    build.box(
      going + 0.03,
      0.045,
      wide,
      paints.boards,
      foot - (i + 0.5) * going,
      floor + (i + 1) * rise - 0.045,
      Z,
    );
    build.box(0.02, rise, wide, paints.grey, foot - i * going, floor + i * rise, Z);
  }
  const slope = Math.atan2(LOFT.floor - floor, foot - head);
  const long = Math.hypot(LOFT.floor - floor, foot - head);
  const middle = [(foot + head) / 2, (floor + LOFT.floor) / 2];
  build.box(long, 0.32, 0.05, paints.grey, middle[0], middle[1] - 0.2, e * edge, 0, 0, -slope);
  build.box(long, 0.07, 0.08, paints.dark, middle[0], middle[1] + 0.95, e * edge, 0, 0, -slope);
  for (let i = 0; i < count; i += 1)
    build.box(0.035, 0.95, 0.035, paints.pale, foot - (i + 0.5) * going, floor + (i + 0.6) * rise, e * edge);
  house.floor(head, foot, Math.min(e * edge, e * half), Math.max(e * edge, e * half), LOFT.floor, floor);
  house.block((foot + head) / 2 - 0.5, e * edge, (foot - head) / 2 - 0.4, 0.12, 0, 6.2);
  // the edge of the hole in the floor of the gallery
  build.box(0.06, 1, wide, paints.grey, foot + 0.05, LOFT.floor, Z);
  house.block(foot + 0.05, Z, 0.12, wide / 2, LOFT.floor, 2);
}

/**
 * Builds the galleries with their benches.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function buildLofts(house, paints) {
  const build = house.inner;
  const { edge, floor, organ, east } = LOFT;
  const { west, half } = NAVY_HALL;
  const thick = 0.22;
  const slab = (x0, x1, z0, z1) => {
    build.box(x1 - x0, thick, Math.abs(z1 - z0), paints.pale, (x0 + x1) / 2, floor - thick, (z0 + z1) / 2);
    build.box(x1 - x0, 0.012, Math.abs(z1 - z0), paints.boards, (x0 + x1) / 2, floor, (z0 + z1) / 2);
    house.floor(x0, x1, Math.min(z0, z1), Math.max(z0, z1), floor + 0.01);
  };
  slab(west, organ, -edge, edge);
  for (const e of [-1, 1]) {
    slab(west, east, e * edge, e * LOFT_STAIRS.edge);
    slab(LOFT_STAIRS.foot, east, e * LOFT_STAIRS.edge, e * half);
    slab(west, LOFT_STAIRS.head, e * LOFT_STAIRS.edge, e * half);
    loftStairs(house, paints, e);
    const line = [
      [east, e * edge],
      [organ, e * edge],
    ];
    loftFront(build, paints, e > 0 ? line : [...line].reverse());
    house.block((organ + east) / 2, e * edge, (east - organ) / 2, 0.2, floor, 2);
    for (const Z of [4.75, 5.75]) {
      const [a, b] = [-4.2, 10.6];
      build.box(b - a, 0.05, 0.36, paints.dark, (a + b) / 2, floor + 0.43, e * Z);
      build.box(b - a, 0.5, 0.04, paints.grey, (a + b) / 2, floor + 0.43, e * (Z + 0.2));
      build.box(b - a, 0.05, 0.08, paints.dark, (a + b) / 2, floor + 0.93, e * (Z + 0.2));
      for (let X = a + 0.05; X <= b; X += 2.1)
        build.box(0.05, 0.92, 0.46, paints.grey, X, floor, e * (Z + 0.02));
      house.block((a + b) / 2, e * (Z + 0.05), (b - a) / 2, 0.16, floor, 1.4);
    }
  }
  loftFront(build, paints, [
    [organ, edge],
    [organ, -edge],
  ]);
  house.block(organ, 0, 0.2, edge, floor, 2);
  // the gallery in the west rests on single piers in front, and on double ones behind
  for (const Z of [-1.55, 1.55]) {
    bundlePier(build, paints, organ + 0.05, Z, [NAVY_HALL.floor, floor - 0.3]);
    house.block(organ + 0.05, Z, 0.32, 0.32, 0, 2.2);
    for (const dx of [-0.25, 0.25])
      bundlePier(build, paints, west + 0.5 + dx, Z, [NAVY_HALL.floor, floor - 0.3]);
  }
  const arches = [-2.72, 0, 2.72].map((Z) => pointedOutline(Z, Z ? 1 : 1.3, [3.3, 3.32, 4.35], 7));
  build.add(
    flatWall('g', organ + 0.05, rectangle(-edge, edge, 3.3, floor - 0.2), arches),
    paints.grey,
    0,
    0,
    0,
  );
  for (const X of PIERS) build.box(0.2, 0.3, half - edge, paints.grey, X, floor - 0.5, (edge + half) / 2);
  for (const X of PIERS) build.box(0.2, 0.3, half - edge, paints.grey, X, floor - 0.5, -(edge + half) / 2);
}

/**
 * The organ: a front of three gables with pipes between posts, and the bench of the organist.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function buildNavyOrgan(house, paints) {
  const build = house.inner;
  const { floor } = LOFT;
  const X = -9.5;
  const tin = house.paint('#b9bcba', { roughness: 0.3, metalness: 0.6 });
  const fields = [
    { Z: 0, half: 1.05, top: 10.1, pipes: 11, low: 6.9 },
    { Z: -1.95, half: 0.8, top: 9.1, pipes: 8, low: 6.9 },
    { Z: 1.95, half: 0.8, top: 9.1, pipes: 8, low: 6.9 },
  ];
  build.box(1.5, 1.75, 5.7, paints.grey, X - 0.8, floor, 0);
  build.box(1.56, 0.09, 5.8, paints.gold, X - 0.8, floor + 1.75, 0);
  for (const { Z, half, top, pipes, low } of fields) {
    const spring = top - half * 1.5;
    const opening = pointedOutline(Z, half - 0.12, [low, spring, spring + half * 1.35], 8);
    const gable = [
      [Z - half, low - 0.1],
      [Z + half, low - 0.1],
      [Z + half, spring + 0.25],
      [Z, top],
      [Z - half, spring + 0.25],
    ];
    build.add(flatWall('g', X, gable, [opening]), paints.grey, 0, 0, 0);
    build.box(1.2, spring - low + 0.2, 2 * half - 0.05, paints.dark, X - 0.95, low - 0.1, Z);
    for (let i = 0; i < pipes; i++) {
      const u = (i + 0.5) / pipes - 0.5;
      const reach = spring + half * 1.35 * (1 - Math.abs(u) * 1.5) - 0.12;
      const radius = ((half - 0.16) / pipes) * 0.94;
      const [z, height] = [Z + u * 2 * (half - 0.14), reach - low];
      build.add(new THREE.CylinderGeometry(radius, radius, height, 10), tin, X - 0.16, low + height / 2, z);
      build.box(
        0.02,
        0.1,
        radius * 1.1,
        paints.dark,
        X - 0.16 + radius * 0.96,
        low + 0.5 + Math.abs(u) * 0.5,
        z,
      );
    }
    for (const s of [-1, 1]) {
      const z = Z + s * half;
      build.box(0.2, spring - low + 0.5, 0.2, paints.pale, X, low - 0.1, z);
      const foot = [
        [X - 0.1, z - 0.1],
        [X + 0.1, z - 0.1],
        [X + 0.1, z + 0.1],
        [X - 0.1, z + 0.1],
      ];
      const point = foot.map(() => [X, z]);
      build.add(tapered(foot, spring + 0.4, point, spring + 1.3), paints.gold, 0, 0, 0);
      const slope = Math.atan2(top - spring - 0.25, half);
      const long = Math.hypot(top - spring - 0.25, half);
      build.box(
        0.14,
        0.09,
        long,
        paints.gold,
        X,
        (top + spring + 0.25) / 2 - 0.02,
        Z + (s * half) / 2,
        s * slope,
      );
    }
    build.box(0.06, 0.5, 0.06, paints.gold, X, top - 0.05, Z);
    build.box(0.06, 0.06, 0.26, paints.gold, X, top + 0.25, Z);
  }
  house.block(X - 0.8, 0, 0.9, 2.9, floor, 3);
  const wood = house.paint('#6a5137', { roughness: 0.5 });
  build.box(0.75, 1.15, 1.6, wood, X + 0.45, floor, 0);
  for (let i = 0; i < 3; i++)
    build.box(0.16, 0.03, 1.15, paints.plaster, X + 0.92 - i * 0.12, floor + 0.78 + i * 0.09, 0);
  build.box(0.34, 0.05, 1.3, wood, X + 1.4, floor + 0.55, 0);
  for (const z of [-0.6, 0.6]) build.box(0.3, 0.55, 0.05, wood, X + 1.4, floor, z);
  house.block(X + 0.8, 0, 0.75, 0.8, floor, 2);
}
