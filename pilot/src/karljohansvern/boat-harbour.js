/**
 * @file The small boat harbour south of the magazines at Karljohansvern: two jetties, the brick wall with pilasters
 * and two cannons on the lawn by the sea. Measured in the aerial photo of 18 May 1964. The colours of the wall are
 * from Widerøe 176046 of June 1967, and how the cannons looked is assumed.
 */
import { driveQuayPiles, layQuayDeck } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { lineBetween } from '../horten/canal-moorings.js';

/** The jetties: both ends in metres east and north, and the width. */
const NAVY_JETTIES = [
  [[1915, 4614.7], [1915, 4635], 1.8],
  [[1922.9, 4618.6], [1922.9, 4643], 2.2],
];

/** Height of their decks above the sea level of the map. */
const NAVY_JETTY_TOP = 1.75;

/** The walls of brick: points in metres, and the height. */
const PILASTER_WALLS = [
  [
    [
      [1935, 4607.9],
      [1973.5, 4606.7],
      [1994, 4606],
    ],
    2.5,
  ],
  [
    [
      [1994, 4613],
      [1994.6, 4641],
      [1995.2, 4672],
    ],
    2.5,
  ],
];

/** The cannons: metres east and north, and the direction of the muzzle in degrees. */
const LAWN_CANNONS = [
  [1934.5, 4586.5, 205],
  [1940.5, 4583, 205],
];

/** Brick and the light plaster on the pilasters and the coping. */
const [WALL_BRICK, WALL_PLASTER] = [paint('#a0705c', { kind: 6 }), paint('#cbc3b1', { kind: 5 })];

/** Iron of the cannons, and the paint of their carriages. */
const [CANNON_IRON, CANNON_WOOD] = [
  paint('#26282a', { metalness: 0.4, roughness: 0.5 }),
  paint('#7c5b33', { kind: 1 }),
];

/**
 * Builds a wall of brick with pilasters and a coping of light plaster. Every length stands level in the slope.
 *
 * @param {number[][]} line - metres east and north
 * @param {number} high - metres above the ground
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildPilasterWall(line, high, parts) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, groundHeight(x, y), angle, parts);
      build.box(long + 0.02, high + 0.4, 0.26, WALL_BRICK, 0, -0.4, 0);
      build.box(long + 0.02, 0.45, 0.34, WALL_PLASTER, 0, -0.25, 0);
      build.box(long + 0.06, 0.14, 0.46, WALL_PLASTER, 0, high, 0);
      build.box(0.72, high + 0.3, 0.38, WALL_PLASTER, -long / 2, -0.3, 0);
      build.obstruct(0, 0, long / 2 + 0.1, 0.25);
    },
    3.1,
  );
}

/**
 * Stands a small cannon on a wooden carriage with four low wheels.
 *
 * @param {number[]} place - metres east and north, and degrees
 * @param {Map} parts - materials and geometries of the naval base
 */
export function standCannon([x, y, degrees], parts) {
  const build = createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, parts);
  const barrel = [
    [0.02, -0.98],
    [0.07, -0.94],
    [0.07, -0.86],
    [0.17, -0.8],
    [0.18, -0.45],
    [0.15, -0.42],
    [0.14, 0.1],
    [0.12, 0.14],
    [0.1, 0.82],
    [0.14, 0.9],
    [0.13, 0.98],
    [0.055, 0.98],
    [0.055, 0.7],
  ].map(([r, along]) => new THREE.Vector2(r, along));
  build.add(new THREE.LatheGeometry(barrel, 20), CANNON_IRON, 0.25, 0.72, 0, 0, 0, -Math.PI / 2 + 0.05);
  for (const side of [-1, 1]) {
    build.box(1.25, 0.24, 0.09, CANNON_WOOD, -0.05, 0.2, side * 0.24);
    build.box(0.8, 0.2, 0.09, CANNON_WOOD, 0.15, 0.44, side * 0.24);
    for (const X of [-0.5, 0.4])
      build.add(
        new THREE.CylinderGeometry(0.17, 0.17, 0.09, 16),
        CANNON_WOOD,
        X,
        0.17,
        side * 0.36,
        Math.PI / 2,
      );
  }
  for (const X of [-0.5, 0.4]) build.box(0.12, 0.12, 0.76, CANNON_WOOD, X, 0.11, 0);
  build.box(1.1, 0.06, 0.42, CANNON_WOOD, -0.05, 0.3, 0);
  build.obstruct(0, 0, 0.9, 0.45);
}

/**
 * Builds the jetties, the walls and the cannons.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildBoatHarbour(parts) {
  for (const [from, to, wide] of NAVY_JETTIES) {
    const { x, y, angle, long } = lineBetween([from, to]);
    const build = createBuilder(x, y, 0, angle, parts);
    const area = [-long / 2, long / 2, -wide / 2, wide / 2];
    layQuayDeck(build, [x, y, angle], area, NAVY_JETTY_TOP);
    driveQuayPiles(build, area, NAVY_JETTY_TOP, 2);
  }
  for (const [line, high] of PILASTER_WALLS) buildPilasterWall(line, high, parts);
  for (const place of LAWN_CANNONS) standCannon(place, parts);
}
