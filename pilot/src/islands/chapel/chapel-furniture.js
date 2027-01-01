/**
 * @file What stood in Løvøy kapell in 1964: the altar with its crucifix, the rail, the pulpit, the font and the pews.
 *
 * Norges Kirker tells what came when. The organ, the painted windows and the cross of mosaic came later.
 */
import { flatWall, levelFloor, turned } from '../../church/rooms/church-shapes.js';
import { lampGlobe } from '../../core/indoor-light.js';
import { ringOf, tapered } from '../../karljohansvern/gothic-walls.js';
import { STONE } from '../../shading/masonry.js';
import { hangCarvedCrucifix } from './chapel-crucifix.js';
import { raiseKneelingRail } from './chapel-rail.js';
import { LANCET_DOOR, STONE_WALLS } from './chapel-plan.js';

/** The name of the room, which its lamps share. */
export const CHAPEL_ROOM = 'løvøy kapell';

/** The step that the altar stands on: where it begins, and its height. */
const ALTAR_STEP = { X: 4.15, high: 0.16 };

/** The pews: the first from the altar, metres between them, and from where to where beside the aisle. */
const CHAPEL_PEWS = { first: 3.05, pitch: 0.78, from: 0.78, to: 3.3, floor: 0.12 };

/**
 * The floors: slabs of stone in the aisle and by the altar, and painted boards below the pews, one step up.
 *
 * @param {Object} house - from createOpenHouse
 */
function layChapelFloor(house) {
  const build = house.inner;
  const { length, width } = STONE_WALLS.within;
  const stone = house.paint('#9b9486', { kind: 8 });
  const boards = house.paint('#9a9c98', { kind: 1 });
  const { X, high } = ALTAR_STEP;
  build.add(levelFloor([-length - 1, X, -width, width], 0), stone, 0, 0, 0);
  build.add(levelFloor([LANCET_DOOR.at - 0.6, LANCET_DOOR.at + 0.6, width, width + 0.6], 0), stone, 0, 0, 0);
  house.floor(-length, X, -width, width, 0);
  build.box(length - X, high, 2 * width, stone, (X + length) / 2, 0, 0);
  house.floor(X, length, -width, width, high);
  const { first, pitch, from, floor } = CHAPEL_PEWS;
  const wide = width - from + 0.12;
  const gap = [LANCET_DOOR.at - 0.62, LANCET_DOOR.at + 0.62];
  const last = first - 11 * pitch - 0.3;
  for (const [e, x0, x1] of [
    [-1, first - 8 * pitch - 0.3, first + 0.72],
    [1, gap[1], first + 0.72],
    [1, last, gap[0]],
  ]) {
    const Z = e * (from - 0.12 + wide / 2);
    build.box(x1 - x0, floor, wide, boards, (x0 + x1) / 2, 0, Z);
    house.floor(x0, x1, Z - wide / 2, Z + wide / 2, floor);
  }
}

/**
 * The pews: plain, with ends that get narrower upwards, and painted blue-green.
 *
 * @param {Object} house - from createOpenHouse
 */
function setChapelPews(house) {
  const build = house.inner;
  const colour = house.paint('#5d7468', { side: 2, roughness: 0.55 });
  const { first, pitch, from, to, floor } = CHAPEL_PEWS;
  const long = to - from;
  const end = [
    [-0.16, 0],
    [0.34, 0],
    [0.3, 0.46],
    [0.02, 0.84],
    [-0.1, 0.9],
    [-0.16, 0.86],
  ];
  for (let i = 0; i < 12; i++) {
    const X = first - i * pitch;
    for (const e of [-1, 1]) {
      // the way in from the south door is free, and so is the back of the north side
      if (e > 0 ? Math.abs(X - LANCET_DOOR.at) < 0.6 : i > 8) continue;
      const Z = (e * (from + to)) / 2;
      build.box(0.035, 0.5, long, colour, X - 0.1, floor + 0.38, Z, 0, 0, 0.1);
      build.box(0.38, 0.035, long, colour, X + 0.1, floor + 0.42, Z);
      build.box(0.17, 0.028, long, colour, X - 0.17, floor + 0.87, Z);
      build.box(0.03, 0.3, long, colour, X + 0.2, floor + 0.08, Z);
      for (const z of [from, to]) {
        for (const s of [-1, 1]) build.add(flatWall('l', e * z + s * 0.022, end), colour, X, floor, 0);
        build.box(0.14, 0.03, 0.05, colour, X - 0.09, floor + 0.88, e * z, 0, 0, -0.1);
        build.box(0.035, 0.84, 0.044, colour, X - 0.15, floor, e * z);
      }
      house.block(X, Z, 0.16, long / 2, 0, 1.3);
    }
  }
}

/**
 * The altar of masonry with its two old slabs, a cloth, candles and a book.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildStoneAltar(house) {
  const build = house.inner;
  const low = ALTAR_STEP.high;
  const X = 5.72;
  const [stone, slab] = [
    house.paint('#b09a7c', { kind: STONE.limedRubbleInside }),
    house.paint('#8d877c', { kind: 11 }),
  ];
  build.box(0.86, 0.9, 2.7, stone, X, low, 0);
  for (const [Z, wide] of [
    [-0.78, 1.42],
    [0.72, 1.54],
  ])
    build.box(1.06, 0.12, wide, slab, X, low + 0.9, Z);
  const linen = house.paint('#ece8dc', { roughness: 0.95 });
  build.box(1, 0.012, 2.2, linen, X + 0.02, low + 1.02, 0);
  build.box(0.012, 0.22, 2.2, linen, X - 0.54, low + 0.81, 0);
  const brass = house.paint('#a5843f', { metalness: 0.6, roughness: 0.35 });
  const stick = [
    [0.075, 0],
    [0.07, 0.02],
    [0.02, 0.05],
    [0.032, 0.11],
    [0.016, 0.15],
    [0.05, 0.2],
    [0.05, 0.215],
  ];
  const wax = house.paint('#f1ecdc');
  for (const Z of [-0.72, 0.72]) {
    build.add(turned(stick, 12), brass, X + 0.2, low + 1.03, Z);
    build.add(new THREE.CylinderGeometry(0.019, 0.02, 0.26, 8), wax, X + 0.2, low + 1.37, Z);
  }
  const paper = house.paint('#efe7d0');
  build.box(0.3, 0.05, 0.44, house.paint('#5a2420'), X - 0.14, low + 1.04, 0, 0, 0, 0.35);
  for (const e of [-1, 1]) build.box(0.28, 0.02, 0.2, paper, X - 0.145, low + 1.085, e * 0.105, 0, 0, 0.35);
  house.block(X + 0.1, 0, 0.62, 1.55, 0, 2);
  hangCarvedCrucifix(house, [STONE_WALLS.within.length - 0.06, low + 1.75, 0]);
}

/**
 * The pulpit of scorched pine boards in the north-east corner, and the font of soapstone in the south-east corner.
 *
 * @param {Object} house - from createOpenHouse
 */
function setPulpitAndFont(house) {
  const build = house.inner;
  const low = ALTAR_STEP.high;
  const pine = house.paint('#8a5c34', { kind: 1, side: 2, roughness: 0.75 });
  const dark = house.paint('#4b301b', { roughness: 0.75 });
  const [X, Z] = [5.35, -2.55];
  build.box(1.1, 0.18, 1.1, dark, X, low, Z);
  const corners = [
    [X + 0.4, Z + 0.5],
    [X - 0.3, Z + 0.5],
    [X - 0.5, Z + 0.25],
    [X - 0.5, Z - 0.25],
    [X - 0.3, Z - 0.5],
  ];
  for (let i = 1; i < corners.length; i++) {
    const [[x0, z0], [x1, z1]] = [corners[i - 1], corners[i]];
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    const turn = -Math.atan2(z1 - z0, x1 - x0);
    const long = Math.hypot(x1 - x0, z1 - z0);
    build.box(long, 1.02, 0.035, pine, mx, low + 0.18, mz, 0, turn);
    build.box(long + 0.04, 0.05, 0.1, dark, mx, low + 1.2, mz, 0, turn);
    build.box(long + 0.02, 0.06, 0.06, dark, mx, low + 0.18, mz, 0, turn);
  }
  // the cut pattern of crossing laths in front
  for (let i = -3; i <= 3; i++)
    for (const q of [-1, 1])
      build.box(0.014, 0.36, 0.022, dark, X - 0.525, low + 0.62, Z + i * 0.075, q * 0.62);
  build.box(0.34, 0.025, 0.46, dark, X - 0.36, low + 1.28, Z, 0, 0, 0.35);
  house.block(X - 0.05, Z, 0.5, 0.55, 0, 2);

  const [fx, fz] = [5.15, 2.45];
  const soapstone = house.paint('#7f857f', { kind: 11, side: 2 });
  const put = (foot, y0, head, y1) => build.add(tapered(foot, low + y0, head, low + y1), soapstone, 0, 0, 0);
  const square = (half) => ringOf(fx, fz, half * Math.SQRT2, 4, Math.PI / 4);
  const round = (radius) => ringOf(fx, fz, radius, 16);
  build.box(0.5, 0.1, 0.5, soapstone, fx, low, fz);
  put(round(0.17), 0.1, round(0.14), 0.52);
  put(square(0.14), 0.44, square(0.36), 0.56);
  put(square(0.38), 0.56, square(0.3825), 0.84);
  for (const [dx, dz] of [
    [0.2, 0.2],
    [-0.2, 0.2],
    [0.2, -0.2],
    [-0.2, -0.2],
  ])
    build.box(0.09, 0.44, 0.09, soapstone, fx + dx, low + 0.1, fz + dz);
  for (const e of [-1, 1]) {
    build.box(0.765, 0.02, 0.15, soapstone, fx, low + 0.83, fz + e * 0.307);
    build.box(0.15, 0.02, 0.765, soapstone, fx + e * 0.307, low + 0.83, fz);
    // a relief on every side
    build.box(0.3, 0.16, 0.02, soapstone, fx, low + 0.62, fz + e * 0.385);
    build.box(0.02, 0.16, 0.3, soapstone, fx + e * 0.385, low + 0.62, fz);
  }
  build.add(levelFloor([-0.24, 0.24, -0.24, 0.24], 0), house.paint('#9fb0b2'), fx, low + 0.8, fz);
  house.block(fx, fz, 0.4, 0.4, 0, 1.3);
}

/**
 * The chairs with red wool by the walls, the board with the numbers of the hymns, and the lamps.
 *
 * @param {Object} house - from createOpenHouse
 */
function addChapelThings(house) {
  const build = house.inner;
  const low = ALTAR_STEP.high;
  const [pine, wool] = [house.paint('#b58a55', { roughness: 0.6 }), house.paint('#8f2b26', { roughness: 1 })];
  for (const [i, e] of [-1, -1, 1, 1].entries()) {
    const [X, Z] = [4.42 + (i % 2) * 0.52 - (e < 0 ? 0.1 : 0), e * 3.12];
    if (e > 0 && i % 2) continue;
    build.box(0.42, 0.04, 0.42, pine, X, low + 0.41, Z);
    build.box(0.38, 0.03, 0.38, wool, X, low + 0.45, Z);
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      build.box(0.04, b == e ? 0.88 : 0.42, 0.04, pine, X + a * 0.18, low, Z + b * 0.18);
    build.box(0.34, 0.16, 0.025, wool, X, low + 0.68, Z + e * 0.18);
  }
  const north = -STONE_WALLS.within.width;
  build.box(0.5, 0.78, 0.03, house.paint('#35565f'), 3.2, 1.75, north + 0.03);
  build.box(0.42, 0.7, 0.035, house.paint('#20201e'), 3.2, 1.79, north + 0.03);
  for (const [i, wide] of [0.16, 0.24, 0.24].entries())
    build.box(wide, 0.1, 0.04, house.paint('#e9e4d4'), 3.2, 2.28 - i * 0.2, north + 0.03);
  // lamps like cones on thin wires: nobody has found when they came
  const globe = lampGlobe(CHAPEL_ROOM);
  const metal = house.paint('#2b2926', { side: 2, roughness: 0.5 });
  for (const X of [-4.2, -0.4, 3.4])
    for (const e of [-1, 1]) {
      build.add(new THREE.CylinderGeometry(0.03, 0.13, 0.24, 14, 1, true), metal, X, 4.5, e * 1.9);
      build.add(new THREE.SphereGeometry(0.06, 10, 8), globe, X, 4.42, e * 1.9);
      build.box(0.012, 2.1, 0.012, metal, X, 4.6, e * 1.9);
    }
}

/**
 * Furnishes the chapel.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishChapel(house) {
  layChapelFloor(house);
  setChapelPews(house);
  buildStoneAltar(house);
  raiseKneelingRail(house, ALTAR_STEP);
  setPulpitAndFont(house);
  addChapelThings(house);
}
