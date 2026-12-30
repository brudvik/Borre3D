/**
 * @file The tanks on Fyllinga, HORTEN-347 and 348: the wide one and the three yellow ones of the plant that cleaned
 * oil tankers, the three silver ones on the coal yard, the pipe to the pier, and two basins.
 *
 * Places and widths are measured in the aerial photo of 18 May 1964, and the heights from the shadows there. Colours
 * are from Widerøe's colour photo 162183 of 30 August 1965 (National Library of Norway, public domain).
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { lineBetween } from './canal-moorings.js';

/**
 * The tanks: metres east and north, radius, height of the steel, height of the legs under it, and colour.
 */
const OIL_TANKS = [
  [2332.6, 3579.4, 11.1, 14.2, 0, '#b9cbc9'],
  [2302.8, 3602.4, 3.9, 12, 0, '#d8bd6e'],
  [2318.4, 3599.6, 4.9, 6.4, 5.2, '#c79a3b'],
  [2307.6, 3588, 4.8, 6.4, 5.2, '#c79a3b'],
  [2189.6, 3587.8, 5.2, 9.2, 0, '#b4b8b6'],
  [2209.8, 3582, 5.2, 9.2, 0, '#b4b8b6'],
  [2197, 3574.6, 5.2, 9.2, 0, '#b4b8b6'],
];

/** The pipe from the tanks to the pier, along the shore, in metres east and north. */
const SHORE_PIPE = [
  [2313, 3571],
  [2302, 3562.4],
  [2309, 3557.2],
  [2345, 3521.4],
  [2379.6, 3486.2],
  [2391.8, 3491],
  [2404.4, 3481.6],
];

/** The pit for sludge on the point: middle, direction, and half its length and width. */
const SLUDGE_PIT = { at: [2376, 3528], angle: -0.82, half: [11, 3] };

/** The basin of concrete at the shore: middle, direction, and half its length and width. */
const SHORE_BASIN = { at: [2280.4, 3541.6], angle: 0.4, half: [3.6, 3.4] };

/** Steel of the pipes, of rails and stairs, concrete, and oily water. */
const TANK_LOOK = {
  pipe: paint('#c9c8c0', { roughness: 0.6, metalness: 0.2 }),
  rail: paint('#83888a', { roughness: 0.5, metalness: 0.4 }),
  concrete: paint('#a8a397', { kind: STONE.concrete }),
  oily: paint('#14181a', { roughness: 0.12 }),
};

/**
 * One tank: rings of plates, a low cone on top, a railing and a stair. On legs it has a pointed bottom.
 *
 * @param {Array} tank - one of `OIL_TANKS`
 */
function raiseTank([x, y, radius, high, legs, colour]) {
  const steel = paint(colour, { roughness: 0.48, metalness: 0.18 });
  const build = createBuilder(x, y, groundHeight(x, y), 0.4);
  const { rail, concrete } = TANK_LOOK;
  const ring = (at, thick, material) =>
    build.add(new THREE.TorusGeometry(radius, thick, 5, 48).rotateX(Math.PI / 2), material, 0, at, 0);
  build.add(new THREE.CylinderGeometry(radius, radius, high, 48, 1, true), steel, 0, legs + high / 2, 0);
  build.add(
    new THREE.ConeGeometry(radius + 0.06, radius * 0.09, 48),
    steel,
    0,
    legs + high + radius * 0.045,
    0,
  );
  const courses = Math.round(high / 1.8);
  for (let i = 1; i <= courses; i++) ring(legs + (high * i) / courses, i == courses ? 0.06 : 0.018, steel);
  const top = legs + high;
  for (const up of [0.5, 1]) ring(top + up, 0.02, rail);
  for (let i = 0; i < radius * 5; i++) {
    const turn = (i / Math.floor(radius * 5)) * Math.PI * 2;
    build.box(0.04, 1, 0.04, rail, Math.cos(turn) * radius, top, Math.sin(turn) * radius);
  }
  if (legs) {
    build.add(new THREE.CylinderGeometry(radius, 0.5, legs * 0.62, 40, 1, true), steel, 0, legs * 0.69, 0);
    for (let i = 0; i < 8; i++) {
      const turn = (i * Math.PI) / 4;
      const [X, Z] = [Math.cos(turn) * (radius - 0.12), Math.sin(turn) * (radius - 0.12)];
      build.box(0.32, legs + 1, 0.32, steel, X, 0, Z, 0, -turn);
      build.box(0.9, 0.3, 0.9, concrete, X, -0.12, Z, 0, -turn);
      build.obstruct(X, Z, 0.3, 0.3);
    }
    build.add(new THREE.CylinderGeometry(0.2, 0.2, legs * 0.4, 10), TANK_LOOK.pipe, 0, legs * 0.2, 0);
  } else {
    build.add(new THREE.CylinderGeometry(radius + 0.5, radius + 0.7, 0.5, 48), concrete, 0, 0.1, 0);
    build.obstruct(0, 0, radius * 0.92, radius * 0.72);
    build.obstruct(0, 0, radius * 0.72, radius * 0.92);
  }
  addTankStair(build, radius, top, high);
  build.finish();
}

/**
 * A stair that winds up along the side of a wide tank, or a ladder on a narrow one.
 *
 * @param {Object} build - builder of the tank
 * @param {number} radius - of the tank
 * @param {number} top - height of its edge
 * @param {number} high - height of the steel
 */
function addTankStair(build, radius, top, high) {
  const { rail } = TANK_LOOK;
  if (radius < 8) {
    for (const side of [-0.22, 0.22]) build.box(0.05, high + 0.9, 0.05, rail, radius + 0.2, top - high, side);
    for (let up = 0.3; up < high + 0.6; up += 0.3)
      build.box(0.03, 0.03, 0.44, rail, radius + 0.2, top - high + up, 0);
    return;
  }
  const steps = Math.round(high / 0.21);
  for (let i = 0; i < steps; i++) {
    const turn = 1.1 - (i * 0.27) / (radius + 0.4);
    const [X, Z] = [Math.cos(turn), Math.sin(turn)].map((part) => part * (radius + 0.42));
    build.box(0.74, 0.04, 0.3, rail, X, (i + 1) * 0.21, Z, 0, -turn);
    if (i % 4 == 0) build.box(0.04, 1, 0.04, rail, X * 1.03, (i + 1) * 0.21, Z * 1.03);
    if (i % 4 == 0) build.box(0.05, 0.05, 1.12, rail, X * 1.03, (i + 1) * 0.21 + 1, Z * 1.03, 0.66, -turn);
  }
}

/**
 * A basin: four walls of concrete, with dark water in it.
 *
 * @param {Object} basin - `at`, `angle` and `half`
 * @param {number} low - height of the foot of the walls above the sea
 * @param {number} rim - height of the walls above the sea
 */
function castBasin({ at: [x, y], angle, half: [long, wide] }, low, rim) {
  const build = createBuilder(x, y, 0, angle);
  const { concrete, oily } = TANK_LOOK;
  for (const side of [-1, 1]) {
    build.box(long * 2 + 0.5, rim - low, 0.5, concrete, 0, low, side * wide);
    build.box(0.5, rim - low, wide * 2 - 0.5, concrete, side * long, low, 0);
  }
  build.box(long * 2 - 0.4, 0.05, wide * 2 - 0.4, oily, 0, rim - 0.35, 0);
  build.obstruct(0, 0, long + 0.3, wide + 0.3);
  build.finish();
}

/**
 * Lays a pipe on low blocks along a line.
 *
 * @param {number[][]} line - metres east and north
 */
function layPipe(line) {
  const { pipe, concrete } = TANK_LOOK;
  for (let i = 1; i < line.length; i++) {
    const { x, y, angle, long } = lineBetween([line[i - 1], line[i]]);
    const level = Math.max(1.6, groundHeight(x, y)) + 0.55;
    const build = createBuilder(x, y, level, angle);
    for (const Z of [-0.22, 0.24])
      build.add(new THREE.CylinderGeometry(0.17, 0.17, long + 0.3, 12).rotateZ(Math.PI / 2), pipe, 0, 0, Z);
    for (let X = -long / 2 + 1; X < long / 2; X += 5.5) build.box(0.35, 1.4, 1, concrete, X, -1.58, 0);
    build.obstruct(0, 0, long / 2, 0.4);
    build.finish();
  }
}

/**
 * Builds the tanks with their pipe and basins.
 */
export function buildOilTanks() {
  OIL_TANKS.forEach(raiseTank);
  layPipe(SHORE_PIPE);
  const [x, y] = SLUDGE_PIT.at;
  castBasin(SLUDGE_PIT, 0.5, groundHeight(x, y) + 0.5);
  castBasin(SHORE_BASIN, -1.5, 2);
}
