/**
 * @file The large hall on Vealøs: a hangar for torpedo planes from 1939, rebuilt into two halls for torpedo boats after
 * the war. One can walk in.
 *
 * A photo from the air of 1940 shows the vault, a pale edge along the front, and dark doors with windows in them. The
 * walls, the windows and the doors of 1964 are assumed after it.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { addFloor } from '../../core/storeys.js';
import { windowMaterial } from '../../core/window-glass.js';
import { STONE } from '../../shading/masonry.js';
import {
  BOAT_HALL,
  HALL_BEAMS,
  HALL_HEIGHTS,
  HALL_MIDDLE,
  BOAT_HALL_PLACE,
  OPEN_BAYS,
  hallPoint,
} from './hangar-frame.js';
import { vaultAt } from './hangar-frame.js';
import { furnishTorpedoBoatHall } from './hall-workshop.js';

/** Plastered walls, concrete, roofing felt, doors and frames. */
const HALL_PAINT = {
  wall: paint('#c9c2ae', { kind: 5, side: 2 }),
  inside: paint('#d6d2c4', { kind: 5, side: 2 }),
  concrete: paint('#b3afa2', { kind: STONE.concrete }),
  frame: paint('#d5d1c5', { kind: STONE.concrete }),
  vault: paint('#8e8c85', { kind: 10, side: 2 }),
  under: paint('#bdb9ad', { kind: STONE.concrete, side: 2 }),
  door: paint('#4d5c50', { kind: 1 }),
  trim: paint('#dedacd'),
  daylight: paint('#c4d6de', { roughness: 0.2, emissive: '#7f929c' }),
};

/** How thick the walls are. */
const BOAT_HALL_WALL = 0.35;

/**
 * The outline of a gable from the front to the back.
 *
 * @returns {number[][]} how deep behind the front, and the height
 */
function vaultedGable() {
  const { front, deep, floor } = BOAT_HALL;
  const arch = Array.from({ length: 17 }, (_, i) => front + ((deep - front) * i) / 16);
  return [
    [0, floor - 1.2],
    [0, HALL_HEIGHTS.flat],
    [front, HALL_HEIGHTS.flat],
    ...arch.map((d) => [d, vaultAt(d)]),
    [deep, floor - 1.2],
  ];
}

/**
 * A wall across the hall, as high as the roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 * @param {boolean} isOuter - whether it is a gable
 */
function raiseCrossWall(build, X, isOuter) {
  const outline = vaultedGable();
  for (const e of [-1, 1]) {
    const ring = outline.map(([d, y]) => [X + (e * BOAT_HALL_WALL) / 2, y, -d]);
    const isInside = !isOuter || (X < 1 ? e > 0 : e < 0);
    build.face(isInside ? HALL_PAINT.inside : HALL_PAINT.wall, ...(e > 0 ? ring : ring.reverse()));
  }
  if (!isOuter) return;
  const out = X < 1 ? -1 : 1;
  // large windows with many panes, high in the gable
  for (const d of [14, 19, 24, 29])
    build.window('g', -d, 6, 9.4, 3.2, X + (out * BOAT_HALL_WALL) / 2, {
      trim: HALL_PAINT.trim,
      columns: 4,
      crossBars: 3,
    });
}

/**
 * One bay of the front: the pillar, the beam above and the tall sliding doors.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} from - the middle of the pillar on the left
 * @param {number} to - the middle of the next
 * @param {boolean} isOpen - whether the doors are pushed aside
 */
function hangHallDoors(build, from, to, isOpen) {
  const { floor } = BOAT_HALL;
  const [a, b] = [from + 0.4, to - 0.4];
  const high = 7.6;
  build.box(b - a, HALL_HEIGHTS.flat - floor - high, 0.3, HALL_PAINT.wall, (a + b) / 2, floor + high, -0.3);
  build.box(b - a, 0.22, 0.5, HALL_PAINT.door, (a + b) / 2, floor + high - 0.05, 0.05);
  const count = Math.round((b - a) / 3.2);
  const wide = (b - a) / count;
  const glass = windowMaterial();
  for (let i = 0; i < count; i++) {
    // open doors stand behind each other at both ends of the bay
    const isLeft = i < count / 2;
    const X = isOpen
      ? isLeft
        ? a + wide / 2 + i * 0.12
        : b - wide / 2 - (count - 1 - i) * 0.12
      : a + (i + 0.5) * wide;
    const Z = isOpen ? -0.02 + (isLeft ? i : count - 1 - i) * 0.16 : i % 2 ? 0.02 : 0.16;
    build.box(wide + 0.06, high, 0.09, HALL_PAINT.door, X, floor, Z);
    build.box(wide - 0.5, 1.9, 0.11, glass, X, floor + 4.9, Z);
    for (const u of [-0.5, 0, 0.5])
      build.box(0.07, 1.9, 0.13, HALL_PAINT.door, X + u * (wide / 2 - 0.2), floor + 4.9, Z);
    build.box(wide - 0.5, 0.07, 0.13, HALL_PAINT.door, X, floor + 5.8, Z);
  }
  if (isOpen) {
    for (const X of [a + wide / 2, b - wide / 2]) build.obstruct(X, 0.1, wide / 2, 0.3, floor, floor + high);
  } else build.obstruct((a + b) / 2, 0, (b - a) / 2, 0.25, floor, floor + high);
}

/**
 * The flat roof over the front, with the beams on top of it.
 *
 * @param {Object} build - builder from createBuilder
 */
function layFrontRoof(build) {
  const { long, front } = BOAT_HALL;
  const { flat, beam } = HALL_HEIGHTS;
  build.box(long + 0.6, 0.35, front + 0.6, HALL_PAINT.concrete, long / 2, flat, -front / 2 + 0.3);
  for (const X of HALL_BEAMS) build.box(0.5, beam - flat, front, HALL_PAINT.frame, X, flat, -front / 2);
  build.box(long + 0.7, 0.9, 0.45, HALL_PAINT.frame, long / 2, flat + 0.1, 0.35);
  build.box(long + 0.7, 1.5, 0.4, HALL_PAINT.frame, long / 2, flat + 0.1, -front + 0.2);
}

/**
 * The vault with its ribs below.
 *
 * @param {Object} build - builder from createBuilder
 */
function layVault(build) {
  const { long, front, deep } = BOAT_HALL;
  const steps = 16;
  const at = (i) => front + ((deep - front) * i) / steps;
  for (let i = 0; i < steps; i++) {
    const [p, q] = [at(i), at(i + 1)];
    const [y, z] = [vaultAt(p), vaultAt(q)];
    const roof = (X, d, up) => [X, d + up, -up];
    const sheet = (material, up) =>
      build.face(
        material,
        ...[
          [-0.35, y, p],
          [long + 0.35, y, p],
          [long + 0.35, z, q],
          [-0.35, z, q],
        ].map(([X, h, d]) => [X, roof(X, h, up)[1], -d]),
      );
    sheet(HALL_PAINT.vault, 0.3);
    sheet(HALL_PAINT.under, 0);
    const slope = Math.atan2(z - y, q - p);
    const reach = Math.hypot(q - p, z - y);
    for (const X of HALL_BEAMS)
      build.box(0.42, 0.55, reach + 0.05, HALL_PAINT.frame, X, (y + z) / 2 - 0.5, -(p + q) / 2, slope);
  }
  for (const d of [front, deep])
    build.box(long + 0.7, 0.45, 0.4, HALL_PAINT.frame, long / 2, vaultAt(d) - 0.1, -d);
}

/**
 * The long wall at the back with its windows, and the low parts outside it.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseBackWall(build) {
  const { long, deep, floor } = BOAT_HALL;
  const high = HALL_HEIGHTS.spring - floor + 1.2;
  build.box(long, high, BOAT_HALL_WALL, HALL_PAINT.wall, long / 2, floor - 1.2, -deep);
  build.box(long, high - 1, 0.04, HALL_PAINT.inside, long / 2, floor, -deep + BOAT_HALL_WALL / 2 + 0.02);
  for (let X = 4; X < long - 2; X += 5.15) {
    const looks = { trim: HALL_PAINT.trim, columns: 4, crossBars: 3 };
    if (X > 22) build.window('l', X, 6, 8.8, 2.9, -deep - BOAT_HALL_WALL / 2, looks);
    // within, one sees only the light: this side is a wall towards the north-east
    const face = -deep + BOAT_HALL_WALL / 2 + 0.05;
    build.box(3.1, 3, 0.04, looks.trim, X, 5.9, face);
    build.box(2.9, 2.8, 0.07, HALL_PAINT.daylight, X, 6, face);
    for (const u of [-0.72, 0, 0.72]) build.box(0.06, 2.8, 0.1, looks.trim, X + u, 6, face);
    for (const y of [0.7, 1.4, 2.1]) build.box(2.9, 0.05, 0.1, looks.trim, X, 6 + y, face);
  }
  // the low house by the north corner, and the narrow one further south
  for (const [from, to, out, top, material] of [
    [0.4, 21, 5.6, 5.9, HALL_PAINT.wall],
    [47.5, 79, 2.6, 4.4, HALL_PAINT.wall],
  ]) {
    const middle = (from + to) / 2;
    build.box(to - from, top - floor + 0.8, out, material, middle, floor - 0.8, -deep - out / 2);
    build.box(to - from + 0.5, 0.18, out + 0.4, HALL_PAINT.concrete, middle, top, -deep - out / 2 - 0.1);
    for (let X = from + 2.5; X < to - 1; X += 4.2)
      build.window('l', X, floor + 1.2, floor + 2.3, 1.2, -deep - out, { trim: HALL_PAINT.trim });
    build.obstruct(middle, -deep - out / 2, (to - from) / 2, out / 2);
  }
  // the low house outside the gable by the slipway
  build.box(7, 4.2, 25, HALL_PAINT.wall, -3.6, floor - 0.8, -22);
  build.box(7.3, 0.18, 25.5, HALL_PAINT.concrete, -3.7, floor + 3.4, -22);
  for (const d of [13, 18, 23, 28])
    build.window('g', -d, floor + 1.3, floor + 2.4, 1.3, -7.1, { trim: HALL_PAINT.trim });
  build.obstruct(-3.6, -22, 3.5, 12.5);
}

/** Builds the hall with what is in it. */
export function buildTorpedoBoatHall() {
  const { at, angle } = BOAT_HALL_PLACE;
  const { long, deep, floor } = BOAT_HALL;
  const build = createBuilder(at[0], at[1], 0, angle);
  build.box(long, 0.5, deep, HALL_PAINT.concrete, long / 2, floor - 0.5, -deep / 2);
  addFloor({
    at: hallPoint(long / 2, -deep / 2),
    angle,
    along: 'x',
    half: [long / 2, deep / 2],
    heights: [floor, floor],
  });
  raiseCrossWall(build, 0, true);
  raiseCrossWall(build, HALL_MIDDLE, false);
  raiseCrossWall(build, long, true);
  for (const X of [0, HALL_MIDDLE, long]) build.obstruct(X, -deep / 2, 0.3, deep / 2);
  build.obstruct(long / 2, -deep, long / 2, 0.35);
  HALL_BEAMS.forEach((X, i) => {
    build.box(0.8, HALL_HEIGHTS.flat - floor + 1, 0.8, HALL_PAINT.frame, X, floor - 1, -0.1);
    build.obstruct(X, -0.1, 0.45, 0.45);
    if (i) hangHallDoors(build, HALL_BEAMS[i - 1], X, OPEN_BAYS.includes(i - 1));
  });
  layFrontRoof(build);
  layVault(build);
  raiseBackWall(build);
  furnishTorpedoBoatHall(build);
  build.finish();
}
