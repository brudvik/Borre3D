/**
 * @file The battery at Tivoli: two gun places of brick and concrete in the low rampart, a sunken place on the top, and
 * the front of the powder magazine in the cutting between the two mounds.
 *
 * The places are from the aerial photo of 18 May 1964 and the laser heights, and the front of the magazine is from a
 * drawing of 1887 in the collection of the navy museum.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { STONE } from '../../shading/masonry.js';
import { archRing } from '../brick-walls.js';
import { buildGunPlace, gunPlaceLooks } from './gun-place.js';

/** The gun places. The first two had the guns of 23 cm. */
const TIVOLI_GUNS = [
  { at: [2315.6, 4566.7], floor: 10.35, radius: 3.05, high: 2.05, from: -62, to: 150, hasStore: true },
  { at: [2324.5, 4538.4], floor: 10.35, radius: 3.05, high: 2.05, from: -75, to: 132, hasStore: true },
  { at: [2326.8, 4506.6], floor: 13.35, radius: 2.7, high: 1.5, from: -55, to: 235, hasStore: false },
];

/** The front of the magazine: the middle of its foot, the height of the floor, and the way it faces, in radians. */
const MAGAZINE_FRONT = { at: [2312.6, 4503.4], floor: 9.75, angle: Math.PI / 2 };

/** Sizes on the drawing, in metres. */
const MAGAZINE_SIZES = { inside: 4.5, pier: 1.28, high: 3.3, door: 0.53, doorTop: 1.95, rise: 0.22 };

/**
 * Builds the front of the magazine: two strong piers of granite, a wall with a door under a brick arch, and two small
 * openings for air.
 *
 * @param {Object} looks - materials
 * @param {Map} parts - what the builders share
 */
function buildMagazineFront(looks, parts) {
  const { at, floor, angle } = MAGAZINE_FRONT;
  const { inside, pier, high, door, doorTop, rise } = MAGAZINE_SIZES;
  const build = createBuilder(...at, floor, angle, parts);
  for (const side of [-1, 1]) {
    const Z = side * (inside / 2 + pier / 2);
    build.box(1.5, high + 1, pier, looks.granite, -0.45, -1, Z);
    build.box(0.5, 0.45, pier + 0.3, looks.granite, 0.5, -0.15, Z);
    build.obstruct(-0.45, Z, 0.75, pier / 2, floor - 1, floor + high);
    // the wall on each side of the door
    const wide = inside / 2 - door;
    build.box(0.6, high + 1, wide, looks.rubble, -0.35, -1, side * (door + wide / 2));
    build.obstruct(-0.35, side * (door + wide / 2), 0.3, wide / 2, floor - 1, floor + high);
    const hatch = side * 1.37;
    build.box(0.04, 0.46, 0.46, looks.frame, -0.04, 1.42, hatch);
    build.box(0.05, 0.36, 0.36, looks.dark, -0.03, 1.47, hatch);
    build.box(0.06, 0.36, 0.035, looks.frame, -0.02, 1.47, hatch);
    build.box(0.06, 0.035, 0.36, looks.frame, -0.02, 1.63, hatch);
  }
  build.box(0.6, high - doorTop - rise, 2 * door, looks.rubble, -0.35, doorTop + rise, 0);
  const arch = { at: 0, half: door, low: 0, spring: doorTop, top: doorTop + rise };
  archRing(
    build,
    [
      [-0.05, door * 3],
      [-0.05, -door * 3],
    ],
    { ...arch, at: door * 3 },
    0.26,
    0.05,
    looks.brick,
  );
  build.box(0.12, doorTop + rise, 2 * door, looks.door, -0.4, 0, 0);
  for (const level of [0.35, 1.5]) build.box(0.03, 0.08, 1.9 * door, looks.iron, -0.33, level, 0);
  build.box(0.05, 0.16, 0.05, looks.iron, -0.31, 1, door * 0.7);
  build.obstruct(-0.4, 0, 0.1, door, floor - 1, floor + high);
  // the cornice, and earth and turf on top of it
  const long = inside + 2 * pier + 0.3;
  build.box(1.75, 0.16, long, looks.concrete, -0.4, high, 0);
  build.box(2.2, 0.12, 2.6, looks.gravel, 1, -0.1, 0);
}

/** Builds the battery. */
export function buildTivoliBattery() {
  const parts = new Map();
  const looks = {
    ...gunPlaceLooks(),
    granite: paint('#8d857b', { kind: STONE.hewn }),
    rubble: paint('#807a72', { kind: STONE.rubble }),
    frame: paint('#8d8a82'),
    door: paint('#4a4f4a', { kind: 1 }),
    gravel: paint('#8a8276', { kind: STONE.concrete }),
  };
  for (const place of TIVOLI_GUNS) buildGunPlace(place, looks, parts);
  buildMagazineFront(looks, parts);
  createBuilder(0, 0, 0, 0, parts).finish();
}
