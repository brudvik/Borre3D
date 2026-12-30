/**
 * @file The outside of Horten sykehus apart from the walls: roofs, terraces, the houses on the roof, and the
 * foundation.
 *
 * After Widerøe's colour photos of 19 July 1960 and 11 July 1964, the photo by Mittet of 1964, and the laser
 * scan. How the roofs look from the north is assumed.
 */
import { paint } from '../core/materials.js';
import {
  HOSPITAL_FLOORS,
  MAIN_BLOCK,
  NORTH_WING,
  SICK_TERRACE,
  STAFF_TERRACE,
  WEST_WING,
} from './hospital-plan.js';

/** The surfaces outside: rough plaster in pale yellow, roofing felt, brown wood, sheet metal and concrete. */
export const HOSPITAL_SKIN = {
  plaster: paint('#dcc890', { kind: 5, side: 2 }),
  felt: paint('#8b8d89', { roughness: 0.95 }),
  edge: paint('#6d716f', { roughness: 0.7 }),
  soffit: paint('#a9a28c'),
  brown: paint('#57443a'),
  concrete: paint('#a5a196', { kind: 5 }),
  steel: paint('#33383a', { metalness: 0.4, roughness: 0.5 }),
  zinc: paint('#8f979a', { metalness: 0.4, roughness: 0.5 }),
};

/** How far the roofs reach out over the walls. */
const ROOF_REACH = 0.62;

/** The house over the stairs and the lift, the chimney beside it, and the box over the stairs in the east. */
const ON_ROOF = {
  tower: { x0: -0.05, x1: 6.2, z0: -13, z1: -6.2, height: 2.95 },
  chimney: { x0: 6.3, x1: 8.1, z0: -9, z1: -7.4, height: 3.6 },
  eastBox: { x0: 25.7, x1: 28.6, z0: -14.6, z1: -9.3, height: 2.7 },
};

/**
 * A box between two corners.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its surface
 * @param {number[]} area - X0, X1, Z0 and Z1
 * @param {number} low - underside
 * @param {number} high - top
 */
export const blockBetween = (build, material, [X0, X1, Z0, Z1], low, high) =>
  build.box(X1 - X0, high - low, Z1 - Z0, material, (X0 + X1) / 2, low, (Z0 + Z1) / 2);

/**
 * A flat roof that reaches out over the walls, with a gutter around it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} area - X0, X1, Z0 and Z1 of the slab
 * @param {number} low - its underside
 */
export function flatSlab(build, [X0, X1, Z0, Z1], low) {
  const { felt, edge, soffit } = HOSPITAL_SKIN;
  blockBetween(build, soffit, [X0 + 0.03, X1 - 0.03, Z0 + 0.03, Z1 - 0.03], low, low + 0.1);
  blockBetween(build, edge, [X0, X1, Z0, Z1], low + 0.08, low + 0.21);
  blockBetween(build, felt, [X0 + 0.1, X1 - 0.1, Z0 + 0.1, Z1 - 0.1], low + 0.2, low + 0.26);
}

/**
 * A railing of thin steel bars.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` along X, and `g` along Z
 * @param {number} at - where it is, across that
 * @param {number[]} range - from and to
 * @param {number} floor - height of the floor
 */
export function steelRailing(build, side, at, [from, to], floor) {
  const { steel } = HOSPITAL_SKIN;
  const bar = (w, h, u, y) =>
    side == 'l' ? build.box(w, h, 0.03, steel, u, y, at) : build.box(0.03, h, w, steel, at, y, u);
  for (const y of [0.1, 0.95]) bar(to - from, 0.035, (from + to) / 2, floor + y);
  const count = Math.round((to - from) / 0.13);
  for (let i = 1; i < count; i++) bar(0.016, 0.86, from + ((to - from) * i) / count, floor + 0.1);
}

/**
 * The roofs of the three wings.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverHospital(build) {
  const { plaster, concrete, zinc } = HOSPITAL_SKIN;
  const [main, west, north, deck] = [MAIN_BLOCK, WEST_WING, NORTH_WING, STAFF_TERRACE];
  const o = ROOF_REACH;
  flatSlab(build, [main.x0 - 0.35, main.x1 + o, main.z0 - o, main.z1 + o], main.top);
  // the roof of the west wing leaves an opening for the terrace of the staff
  const band = west.top + 0.32;
  for (const area of [
    [west.x0 - o, deck.x0, west.z0 - o, west.z1 + o],
    [deck.x0 - 0.02, 0, west.z0 - o, deck.z0],
    [deck.x0 - 0.02, 0, deck.z1, west.z1 + o],
  ])
    flatSlab(build, area, band);
  for (const area of [
    [west.x0, 0, west.z1 - 0.3, west.z1],
    [west.x0, 0, west.z0, west.z0 + 0.3],
    [west.x0, west.x0 + 0.3, west.z0, west.z1],
    [deck.x0 - 0.2, deck.x0, deck.z0, deck.z1],
    [deck.x0 - 0.2, 0, deck.z0 - 0.2, deck.z0],
    [deck.x0 - 0.2, 0, deck.z1, deck.z1 + 0.2],
  ])
    blockBetween(build, plaster, area, west.top - 0.02, band + 0.02);
  blockBetween(build, concrete, [deck.x0, 0, deck.z0, deck.z1], west.top - 0.15, west.top);
  // the terrace on the north wing, with a low wall around it
  const { x0, x1, z0, z1 } = north;
  blockBetween(build, concrete, [x0 + 0.1, x1 - 0.1, z0 + 0.1, z1 - 0.02], north.top - 0.15, north.top);
  blockBetween(build, HOSPITAL_SKIN.felt, [x0, 0, z1 - 0.02, west.z0 - 0.1], north.top, north.top + 0.3);
  for (const area of [
    [x0, x1, z0, z0 + 0.25],
    [x0, x0 + 0.25, z0, west.z0 - o],
    [x1 - 0.25, x1, z0, z1],
  ]) {
    blockBetween(build, plaster, area, north.top - 0.02, north.top + 0.95);
    const [a, b, c, d] = area;
    blockBetween(build, zinc, [a - 0.05, b + 0.05, c - 0.05, d + 0.05], north.top + 0.95, north.top + 1);
  }
  // the ventilators on the west wing
  for (const [X, Z, wide, high] of [
    [-24.6, -7.5, 1, 0.7],
    [-23, -9.4, 0.5, 0.9],
    [-21, -8.6, 1.5, 0.75],
    [-7, -5.6, 1.2, 0.8],
  ]) {
    build.box(wide, high, 0.8, plaster, X, band + 0.2, Z);
    build.box(wide + 0.25, 0.07, 1.05, zinc, X, band + 0.2 + high, Z);
  }
}

/**
 * The houses on the roof, the chimney and the flagpole.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildOnRoof(build) {
  const { plaster, brown, zinc, felt } = HOSPITAL_SKIN;
  const top = MAIN_BLOCK.top + 0.2;
  for (const { x0, x1, z0, z1, height } of [ON_ROOF.tower, ON_ROOF.eastBox]) {
    blockBetween(build, plaster, [x0, x1, z0, z1], top, top + height);
    flatSlab(build, [x0 - 0.15, x1 + 0.15, z0 - 0.15, z1 + 0.15], top + height);
  }
  const { x0, x1, z0, z1, height } = ON_ROOF.chimney;
  blockBetween(build, plaster, [x0, x1, z0, z1], top, top + height);
  blockBetween(build, felt, [x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06], top + height, top + height + 0.12);
  // four narrow windows towards the south
  const glass = paint('#2d3a42', { roughness: 0.15 });
  for (const X of [1.6, 2.7, 3.8, 4.9]) {
    build.box(0.5, 0.95, 0.05, brown, X, top + 1.35, ON_ROOF.tower.z1);
    build.box(0.38, 0.83, 0.05, glass, X, top + 1.41, ON_ROOF.tower.z1 + 0.015);
  }
  // the flagpole reached eight metres above the roof. No flag is up on an ordinary day
  const pole = new THREE.CylinderGeometry(0.045, 0.08, 8.4, 10);
  build.add(pole, paint('#efece2'), -0.25, top + 4, ON_ROOF.tower.z1 + 0.35);
  build.add(
    new THREE.SphereGeometry(0.1, 12, 8),
    paint('#c9a64a', { metalness: 0.6 }),
    -0.25,
    top + 8.25,
    -5.85,
  );
  for (const [X, Z, wide, high] of [
    [11.4, -7.8, 1.4, 0.6],
    [15.6, -7, 0.7, 0.75],
    [20.6, -9.6, 0.5, 0.8],
    [26.8, -5.2, 0.5, 0.6],
  ]) {
    build.box(wide, high, 0.75, zinc, X, top, Z);
    build.box(wide + 0.2, 0.06, 0.95, HOSPITAL_SKIN.edge, X, top + high, Z);
  }
}

/**
 * The two open terraces for the patients, one above the other, where the beds were rolled out.
 *
 * @param {Object} house - the storey with the terrace, from createOpenHouse
 * @param {number} number - the floor
 */
function buildSickTerrace(house, number) {
  const { plaster, concrete } = HOSPITAL_SKIN;
  const { outer } = house;
  const floor = HOSPITAL_FLOORS[number];
  const next = HOSPITAL_FLOORS[number + 1];
  const { x1, z0, columns } = SICK_TERRACE;
  const x0 = WEST_WING.x0;
  blockBetween(outer, concrete, [x0 + 0.05, x1, z0, -0.05], floor - 0.25, floor);
  blockBetween(outer, plaster, [x0 + 0.05, x1, z0, -0.05], next - 0.3, next - 0.02);
  // the beam under the next floor, and the edge of the floor
  for (const [low, high] of [
    [floor - 0.3, floor + 0.02],
    [floor + 2.6, next],
  ]) {
    blockBetween(outer, plaster, [x0, x1 + 0.1, -0.25, 0], low, high);
    blockBetween(outer, plaster, [x0, x0 + 0.25, z0 - 0.1, 0], low, high);
  }
  outer.box(0.36, 2.7, 0.36, plaster, x0 + 0.18, floor, -0.18);
  for (let i = 1; i < columns; i++) {
    outer.box(0.2, 2.7, 0.22, plaster, x0 + ((x1 - x0) * i) / columns, floor, -0.13);
    outer.box(0.22, 2.7, 0.2, plaster, x0 + 0.13, floor, (z0 * i) / columns);
  }
  steelRailing(outer, 'l', -0.14, [x0 + 0.36, x1], floor);
  steelRailing(outer, 'g', x0 + 0.14, [z0, -0.36], floor);
  house.floor(x0, x1, z0 - 0.3, 0, floor);
  house.block((x0 + x1) / 2, -0.12, (x1 - x0) / 2, 0.3, floor);
  house.block(x0 + 0.12, z0 / 2, 0.3, -z0 / 2, floor);
}

/**
 * The parts of the walls below the lowest floor, and the pipes from the gutters.
 *
 * @param {Object} build - builder from createBuilder
 */
function layFoundation(build) {
  const { concrete, zinc } = HOSPITAL_SKIN;
  const [main, west, north] = [MAIN_BLOCK, WEST_WING, NORTH_WING];
  const deep = -1.4;
  blockBetween(build, concrete, [west.x0 - 0.03, 0, west.z1 - 0.3, west.z1 + 0.03], deep, 0.03);
  blockBetween(build, concrete, [0, main.x1 + 0.03, main.z1 - 0.3, main.z1 + 0.03], deep, 0.03);
  blockBetween(build, concrete, [main.x1 - 0.3, main.x1 + 0.03, main.z0, main.z1], deep, 0.03);
  blockBetween(build, concrete, [west.x0 - 0.03, west.x0 + 0.3, west.z0, west.z1], deep, 0.03);
  // the walls under the north wing, which has no basement
  for (const area of [
    [north.x0, north.x0 + 0.3, north.z0, west.z0],
    [north.x1 - 0.3, north.x1, north.z0, north.z1],
    [north.x0, north.x1, north.z0, north.z0 + 0.3],
  ])
    blockBetween(build, HOSPITAL_SKIN.plaster, area, 0.5, HOSPITAL_FLOORS[1] + 0.02);
  for (const [X, Z, top] of [
    [-0.32, 0.09, west.top + 0.3],
    [-28.6, 0.09, west.top + 0.3],
    [29.9, 0.09, main.top],
    [main.x1 + 0.09, -14.4, main.top],
  ])
    build.box(0.11, top, 0.11, zinc, X, 0, Z);
}

/**
 * Builds the outside, apart from the walls and what stands around the house.
 *
 * @param {Object[]} storeys - the open houses, from the basement up
 */
export function buildHospitalShell(storeys) {
  const build = storeys[0].outer;
  layFoundation(build);
  coverHospital(build);
  buildOnRoof(build);
  for (const number of [2, 3]) buildSickTerrace(storeys[number], number);
  // the two terraces on the top floor, with what keeps the visitor on them
  const top = storeys[4];
  const floor = HOSPITAL_FLOORS[4];
  const [deck, north] = [STAFF_TERRACE, NORTH_WING];
  top.floor(deck.x0, 0.3, deck.z0, deck.z1, floor);
  top.floor(north.x0, north.x1, north.z0, north.z1 + 0.4, floor);
  top.block(deck.x0, (deck.z0 + deck.z1) / 2, 0.3, 3.4, floor);
  for (const Z of [deck.z0, deck.z1]) top.block(deck.x0 / 2, Z, 2.65, 0.3, floor);
  top.block((north.x0 + north.x1) / 2, north.z0, 6.7, 0.5, floor);
  for (const X of [north.x0, north.x1]) top.block(X, (north.z0 + north.z1) / 2, 0.5, 5, floor);
  top.block(-1.4, north.z1 + 0.5, 1.4, 0.6, floor);
  steelRailing(build, 'g', deck.x0 - 0.1, [deck.z0, deck.z1], floor + 0.4);
  steelRailing(build, 'l', deck.z1 + 0.1, [deck.x0, 0], floor + 0.4);
}
