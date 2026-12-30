/**
 * @file The breakwater outside the boat harbour in Horten, HORTEN-346: a quay with a wall towards the sea, tipped stone
 * outside it, lamp posts, and a small light at the end. The house on it is drawn from its file.
 *
 * Measured in the aerial photo of 18 May 1964. The looks are from Mittet's photo 2069 of 1955, and Widerøe's colour
 * photos 162183 of 30 August 1965 and 191468 of 6 June 1969 (National Library of Norway, public domain).
 */
import { tipStones } from '../bastoy/quay-decks.js';
import { lightShoreLamp } from '../bastoy/shore-lamps.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { timber } from '../landmarks/timber.js';
import { STONE } from '../shading/masonry.js';
import { lineBetween } from './canal-moorings.js';

/** The edge of the quay, from the landing in the west to the end, and its height. */
const QUAY_EDGE = {
  line: [
    [2434.85, 3582.8],
    [2470.2, 3577.5],
    [2522, 3644.4],
    [2530.1, 3648.5],
  ],
  top: 2.02,
};

/** The wall towards the sea, and its height. */
const STORM_WALL = {
  line: [
    [2473, 3556],
    [2484, 3571.6],
    [2518.8, 3621],
    [2532, 3638],
  ],
  top: 3.15,
};

/** The low landing in the west: a light slab beside the road. */
const LOW_LANDING = {
  ends: [
    [2398.4, 3587.2],
    [2434.6, 3581.4],
  ],
  wide: 4.4,
  top: 1.35,
};

/** The light, in metres east and north. */
const MOLE_LIGHT = [2533.4, 3646.4];

/** Lamp posts along the quay. */
const MOLE_LAMPS = [
  [2441, 3580],
  [2470.6, 3574],
  [2485, 3594.6],
  [2499.6, 3613.4],
  [2512.4, 3630],
];

/** Concrete, masonry, white paint, dark roof, iron and the wood of the posts. */
const MOLE_LOOK = {
  concrete: paint('#a9a497', { kind: STONE.concrete }),
  masonry: paint('#7f7970', { kind: STONE.blocks }),
  white: paint('#e9e7de'),
  iron: paint('#33373a', { metalness: 0.3, roughness: 0.6 }),
  post: timber('#6d6353', true),
  bollard: paint('#4c4a45', { metalness: 0.2, roughness: 0.7 }),
};

/**
 * Walls of concrete along a line.
 *
 * @param {Object} wall - its `line` and `top`
 * @param {THREE.Material} material - of the wall
 * @param {number} thick - metres
 * @param {number} foot - height of the underside
 */
function castWall({ line, top }, material, thick, foot) {
  for (let i = 1; i < line.length; i++) {
    const { x, y, angle, long } = lineBetween([line[i - 1], line[i]]);
    const build = createBuilder(x, y, 0, angle);
    build.box(long + thick * 0.5, top - foot, thick, material, 0, foot, 0);
    if (top > 2.5) build.obstruct(0, 0, long / 2, thick / 2);
    build.finish();
    addFloor({ at: [x, y], angle, half: [long / 2 + 0.2, thick / 2], heights: [top, top], along: 'x' });
  }
}

/**
 * The light at the end: a round, white tower with a pointed roof on a base of stone, with a railing.
 */
function buildMoleLight() {
  const [x, y] = MOLE_LIGHT;
  const build = createBuilder(x, y, 2, 0.85);
  const { masonry, white, iron, concrete } = MOLE_LOOK;
  build.add(new THREE.CylinderGeometry(3.1, 3.9, 3.4, 18), masonry, 0, -1, 0);
  build.add(new THREE.CylinderGeometry(3.15, 3.15, 0.14, 18), concrete, 0, 0.74, 0);
  build.add(new THREE.CylinderGeometry(1.05, 1.1, 0.7, 20), masonry, 0, 1.15, 0);
  build.add(new THREE.CylinderGeometry(0.74, 0.82, 1.35, 20), white, 0, 2.17, 0);
  build.add(
    new THREE.CylinderGeometry(0.68, 0.68, 0.42, 20),
    paint('#37444a', { roughness: 0.15 }),
    0,
    3.05,
    0,
  );
  for (let i = 0; i < 8; i++) {
    const turn = (i * Math.PI) / 4;
    build.box(0.05, 0.44, 0.05, white, Math.cos(turn) * 0.69, 2.83, Math.sin(turn) * 0.69, 0, -turn);
  }
  build.add(new THREE.ConeGeometry(0.98, 0.62, 20), white, 0, 3.57, 0);
  build.add(new THREE.SphereGeometry(0.1, 10, 8), white, 0, 3.92, 0);
  for (let i = 0; i < 12; i++) {
    const turn = ((i + 0.5) * Math.PI) / 6;
    build.box(0.045, 1, 0.045, iron, Math.cos(turn) * 2.9, 0.8, Math.sin(turn) * 2.9);
  }
  for (const high of [1.28, 1.78])
    build.add(new THREE.TorusGeometry(2.9, 0.022, 6, 40).rotateX(Math.PI / 2), iron, 0, high, 0);
  build.obstruct(0, 0, 2.6, 2.6);
  build.finish();
}

/**
 * Posts of wood with a lamp on an arm over the quay, and bollards at the edge.
 */
function furnishBreakwater() {
  for (const [x, y] of MOLE_LAMPS) {
    const build = createBuilder(x, y, groundHeight(x, y), 0.9);
    build.add(new THREE.CylinderGeometry(0.08, 0.12, 6.6, 9), MOLE_LOOK.post, 0, 3.3, 0);
    build.box(0.9, 0.04, 0.04, MOLE_LOOK.iron, 0.4, 6.3, 0, 0, 0, 0.25);
    build.add(new THREE.ConeGeometry(0.2, 0.2, 14, 1, true), MOLE_LOOK.white, 0.82, 6.36, 0);
    build.obstruct(0, 0, 0.15, 0.15);
    build.finish();
  }
  const { line, top } = QUAY_EDGE;
  for (let i = 1; i < 3; i++) {
    const { x, y, angle, long } = lineBetween([line[i - 1], line[i]]);
    const build = createBuilder(x, y, top, angle);
    for (let X = -long / 2 + 4; X < long / 2 - 2; X += 9.5) {
      build.add(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 12), MOLE_LOOK.bollard, X, 0.21, -0.65);
      build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 12), MOLE_LOOK.bollard, X, 0.44, -0.65);
    }
    build.finish();
  }
}

/**
 * Builds the breakwater.
 */
export function buildBreakwater() {
  castWall(QUAY_EDGE, MOLE_LOOK.concrete, 3.4, -3.4);
  castWall(STORM_WALL, MOLE_LOOK.masonry, 0.9, -1.5);
  const { ends, wide, top } = LOW_LANDING;
  const { x, y, angle, long } = lineBetween(ends);
  const build = createBuilder(x, y, 0, angle);
  build.box(long, top + 2.6, wide, MOLE_LOOK.concrete, 0, -2.6, 0);
  build.finish();
  addFloor({ at: [x, y], angle, half: [long / 2, wide / 2], heights: [top, top], along: 'x' });
  buildMoleLight();
  furnishBreakwater();
  // the stones reach up to the wall, and out into the sea
  const [south, , , north] = STORM_WALL.line;
  for (const [out, height, each] of [
    [1.6, 2.5, 3.4],
    [3.6, 1.7, 4],
    [5.8, 0.8, 4],
  ]) {
    const line = STORM_WALL.line.map(([a, b]) => [a + out * 0.8, b - out * 0.6]);
    tipStones([...line, [north[0] + 3 + out * 0.4, north[1] + 7]], each, 1.1, height);
  }
  tipStones(
    [
      [south[0] - 14, south[1] - 26],
      [south[0] + 4, south[1] - 2],
    ],
    6,
    2.4,
    1.6,
  );
  tipStones(
    [
      [2536.6, 3643],
      [2536, 3650],
      [2531, 3652],
    ],
    5,
    1.2,
    1,
  );
  // how it blinked in those years is not known
  lightShoreLamp({ at: [...MOLE_LIGHT, 5.05], round: 6, dark: [[4, 2]] });
}
