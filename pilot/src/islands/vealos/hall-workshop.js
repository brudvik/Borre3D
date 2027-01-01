/**
 * @file What stands in the hall for torpedo boats: a boat on a cradle, staging, benches, drums and lamps. All of it is
 * assumed, after what such a yard needs.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { layBar } from '../../karljohansvern/ships/ship-hull.js';
import { BOAT_HALL, HALL_BEAMS, BOAT_HALL_PLACE, hallPoint, vaultAt } from './hangar-frame.js';
import { buildTorpedoBoat } from './torpedo-boats.js';

/** Timber, steel, drums, lamps and cloth. */
const HALL_THINGS = {
  timber: paint('#a08a63', { kind: 1 }),
  steel: paint('#5b6164', { roughness: 0.6, metalness: 0.3 }),
  rail: paint('#6f5a4a', { roughness: 0.7 }),
  drum: paint('#39556b', { roughness: 0.6 }),
  lead: paint('#a5492f', { roughness: 0.8 }),
  lamp: paint('#e9e6d8', { roughness: 0.4 }),
  bench: paint('#7d6a4d', { kind: 1 }),
};

/** The boats on land: where along the front, and how far in the middle is. */
const BOATS_ON_LAND = [
  [23.75, 19],
  [63.75, 19.5],
];

/** How high the boats stand above the water line they float at. */
const KEEL_UP = BOAT_HALL.floor + 1.35;

/**
 * A cradle on rails with the boat on it, staging along both sides, and ladders.
 *
 * @param {Object} build - builder of the hall
 * @param {number[]} place - from BOATS_ON_LAND
 */
function standBoatOnCradle(build, [X, deep]) {
  const { timber, steel, rail } = HALL_THINGS;
  const { floor } = BOAT_HALL;
  for (const e of [-1, 1]) {
    build.box(0.12, 0.07, BOAT_HALL.deep - 4, rail, X + e * 1.5, floor, -BOAT_HALL.deep / 2 + 1);
    build.box(0.35, 0.4, 17, steel, X + e * 1.5, floor + 0.3, -deep);
    for (const d of [-7.5, -2.5, 2.5, 7.5])
      build.add(
        new THREE.CylinderGeometry(0.24, 0.24, 0.16, 14),
        steel,
        X + e * 1.5,
        floor + 0.3,
        -deep + d,
        0,
        0,
        1.5708,
      );
  }
  for (const d of [-8, -3, 2, 7]) {
    build.box(4.6, 0.34, 0.34, timber, X, floor + 0.65, -deep + d);
    for (const e of [-1, 1])
      layBar(
        build,
        timber,
        [X + e * 2.1, floor + 0.9, -deep + d],
        [X + e * 2.9, floor + 2.3, -deep + d],
        0.22,
      );
  }
  // staging of planks on trestles along both sides
  for (const e of [-1, 1])
    for (let d = -9; d <= 7; d += 4) {
      const Z = -deep + d;
      for (const u of [3.95, 4.75])
        layBar(build, timber, [X + e * u, floor, Z], [X + e * u, floor + 1.9, Z], 0.09);
      build.box(0.95, 0.07, 0.09, timber, X + e * 4.35, floor + 1.75, Z);
      if (d < 7) build.box(0.75, 0.05, 4.2, timber, X + e * 4.35, floor + 1.83, Z + 2);
    }
  for (const d of [-4, 4])
    layBar(build, timber, [X + 5.6, floor, -deep + d], [X + 4.8, floor + 2.7, -deep + d], 0.08);
  build.obstruct(X, -deep, 2.4, 12.6, 0, 9);
  for (const e of [-1, 1]) build.obstruct(X + e * 4.35, -deep - 1, 0.5, 8.3, 0, 4);
}

/**
 * Benches along the back wall, racks with timber, and drums by the gables.
 *
 * @param {Object} build - builder of the hall
 */
function fitHallBenches(build) {
  const { bench, steel, drum, lead, timber } = HALL_THINGS;
  const { floor, deep, long } = BOAT_HALL;
  for (const [from, to] of [
    [2, 15],
    [33, 38.5],
    [42, 54],
    [73, 78.5],
  ]) {
    const [middle, wide] = [(from + to) / 2, to - from];
    build.box(wide, 0.09, 0.85, bench, middle, floor + 0.85, -deep + 0.75);
    for (let X = from + 0.3; X <= to; X += 2.1) build.box(0.1, 0.85, 0.75, bench, X, floor, -deep + 0.75);
    build.box(wide - 0.4, 0.05, 0.6, bench, middle, floor + 0.25, -deep + 0.75);
    build.box(wide - 1, 1.1, 0.05, timber, middle, floor + 1.35, -deep + 0.27);
    for (let X = from + 1; X < to - 0.6; X += 0.45)
      build.box(0.05, 0.25 + ((X * 7) % 3) * 0.1, 0.04, steel, X, floor + 1.6, -deep + 0.32);
    for (let X = from + 1.2; X < to; X += 3.4) build.box(0.18, 0.24, 0.34, steel, X, floor + 0.94, -deep + 1);
    build.obstruct(middle, -deep + 0.7, wide / 2, 0.55, 0, 3);
  }
  for (const [X, d, material] of [
    [1.2, 12, drum],
    [1.2, 12.8, lead],
    [1.9, 12.4, drum],
    [long - 1.2, 13, drum],
    [long - 1.2, 13.8, drum],
    [long - 1.9, 13.4, lead],
    [38.8, 8, drum],
    [41.4, 8.4, lead],
  ]) {
    build.add(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16), material, X, floor + 0.44, -d);
    for (const up of [0.3, 0.58])
      build.add(new THREE.CylinderGeometry(0.305, 0.305, 0.03, 16), material, X, floor + up, -d);
    build.obstruct(X, -d, 0.3, 0.3, 0, 2.7);
  }
  // planks in a rack by the wall between the halves
  for (const up of [0.4, 1.2, 2]) {
    for (let d = 20; d <= 30; d += 2.5) build.box(0.9, 0.08, 0.08, steel, 39.3, floor + up, -d);
    for (let i = 0; i < 5; i++)
      build.box(0.14, 0.06, 9.5 - i * 0.5, timber, 38.95 + i * 0.16, floor + up + 0.08, -25);
  }
  for (let d = 20; d <= 30; d += 2.5) build.box(0.09, 2.3, 0.09, steel, 39.7, floor, -d);
  build.obstruct(39.3, -25, 0.55, 5.2, 0, 4);
}

/**
 * Hangs lamps below the ribs.
 *
 * @param {Object} build - builder of the hall
 */
function hangVaultLamps(build) {
  for (const X of HALL_BEAMS.slice(1, -1))
    for (const d of [15, 23, 31]) {
      const top = vaultAt(d) - 0.55;
      build.box(0.03, 1.6, 0.03, HALL_THINGS.steel, X + 2, top - 1.6, -d);
      build.add(new THREE.CylinderGeometry(0.1, 0.34, 0.26, 16), HALL_THINGS.lamp, X + 2, top - 1.72, -d);
    }
}

/**
 * Puts the boats and the gear in the hall.
 *
 * @param {Object} build - builder of the hall
 */
export function furnishTorpedoBoatHall(build) {
  const parts = new Map();
  for (const place of BOATS_ON_LAND) {
    standBoatOnCradle(build, place);
    const [x, y] = hallPoint(place[0], -place[1]);
    // the bow points at the back wall, for they were drawn up with it first
    buildTorpedoBoat(createBuilder(x, y, 0, BOAT_HALL_PLACE.angle + Math.PI / 2, parts), KEEL_UP);
  }
  createBuilder(0, 0, 0, 0, parts).finish();
  fitHallBenches(build);
  hangVaultLamps(build);
}
