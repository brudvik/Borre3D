/**
 * @file The two rooms in Norske Løve that one can enter: the canteen in the barracks, and a cabin in one of the old gun
 * rooms.
 *
 * Lokalhistoriewiki tells that the workers on the island had a large canteen in the fort after the war, and that the
 * gun rooms had been made into 22 cabins. How they were furnished is assumed.
 */
import { paint } from '../../core/materials.js';
import { FORT_BARRACKS, FORT_CABIN, LOVE_LEVELS, FORT_PAINT, FORT_RING } from './fort-plan.js';

/** Furniture, cloth, crockery and lamps. */
const FORT_THINGS = {
  wood: paint('#a5824f', { kind: 1 }),
  top: paint('#b9c0a8', { roughness: 0.5 }),
  steel: paint('#6c7376', { roughness: 0.5, metalness: 0.3 }),
  china: paint('#ecebe3', { roughness: 0.3 }),
  blanket: paint('#5d6a78', { roughness: 1 }),
  sheet: paint('#e5e2d6', { roughness: 1 }),
  lamp: paint('#f4edd6', { roughness: 0.3 }),
  lino: paint('#7a5b46', { roughness: 0.55 }),
  board: paint('#2f3a35', { roughness: 0.9 }),
  daylight: paint('#c4d6de', { roughness: 0.2, emissive: '#7f929c' }),
};

/** The canteen: the bays of its vault, how high it springs, and how high it is. */
const CANTEEN = { bays: 4, spring: 9.3, crown: 10.9, counter: 11.4 };

/**
 * The vaults over the canteen, which carried the guns on the roof, and the pillars between them.
 *
 * @param {Object} build - builder in the middle of the fort
 */
function vaultCanteen(build) {
  const { x, z } = FORT_BARRACKS;
  const { plaster, brickInside } = FORT_PAINT;
  const { yard } = LOVE_LEVELS;
  const { bays, spring, crown } = CANTEEN;
  const [from, to] = [x[0] + 0.5, x[1] - 0.5];
  const [north, south] = [z[0] + 0.5, z[1] - 0.5];
  const wide = (to - from) / bays;
  const arch = (u) => spring + (crown - spring) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
  const steps = 12;
  for (let b = 0; b < bays; b++)
    for (let i = 0; i < steps; i++) {
      const [u, v] = [i / steps, (i + 1) / steps];
      const [X, Y] = [from + (b + u) * wide, from + (b + v) * wide];
      build.face(plaster, [X, arch(u), north], [Y, arch(v), north], [Y, arch(v), south], [X, arch(u), south]);
      for (const Z of [north + 0.02, south - 0.02])
        build.face(
          plaster,
          ...[
            [X, spring, Z],
            [Y, spring, Z],
            [Y, crown + 0.1, Z],
            [X, crown + 0.1, Z],
          ],
        );
    }
  for (let b = 1; b < bays; b++)
    for (const Z of [north + 0.35, (north + south) / 2, south - 0.35]) {
      build.box(0.7, spring - yard + 0.06, 0.7, brickInside, from + b * wide, yard, Z);
      build.obstruct(from + b * wide, Z, 0.35, 0.35, yard, spring);
    }
  for (let b = 1; b < bays; b++)
    build.box(0.5, 0.3, south - north, plaster, from + b * wide, spring - 0.05, (north + south) / 2);
  build.box(to - from, 0.04, south - north, FORT_THINGS.lino, (from + to) / 2, yard, (north + south) / 2);
  for (const X of [from, to])
    build.box(0.03, crown - yard, south - north, plaster, X, yard, (north + south) / 2);
  // the windows, seen from within
  for (const [X, Z] of [
    [x[0] + 1.7, south - 0.05],
    ...[0, 1, 2, 4, 5, 6, 8].map((i) => [x[0] + 1.7 + i * 2.95, north + 0.05]),
  ]) {
    build.box(1.36, 1.56, 0.05, FORT_PAINT.white, X, 8.42, Z);
    build.box(1.2, 1.4, 0.08, FORT_THINGS.daylight, X, 8.5, Z);
    for (const u of [-0.2, 0.2]) build.box(0.05, 1.4, 0.11, FORT_PAINT.white, X + u, 8.5, Z);
    for (const y of [0.45, 0.92]) build.box(1.2, 0.05, 0.11, FORT_PAINT.white, X, 8.5 + y, Z);
  }
  // the walls are plastered between the doors
  for (const [a, b, Z] of [
    [from, -11.4, south],
    [-9.8, 3.2, south],
    [4.6, to, south],
    [from, 9.6, north],
    [11.2, to, north],
  ])
    build.box(b - a, spring - yard, 0.04, plaster, (a + b) / 2, yard, Z);
}

/**
 * A long table with benches, plates and cups.
 *
 * @param {Object} build - builder in the middle of the fort
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} seed - which plates are left on it
 */
function setMessTable(build, X, Z, seed) {
  const { wood, top, china, steel } = FORT_THINGS;
  const floor = LOVE_LEVELS.yard + 0.04;
  build.box(0.8, 0.05, 2.9, top, X, floor + 0.72, Z);
  for (const e of [-1.2, 1.2]) {
    build.box(0.62, 0.72, 0.07, wood, X, floor, Z + e);
    for (const u of [-0.72, 0.72]) build.box(0.26, 0.42, 0.06, wood, X + u, floor, Z + e);
  }
  for (const u of [-0.72, 0.72]) build.box(0.3, 0.05, 2.8, wood, X + u, floor + 0.42, Z);
  for (let i = 0; i < 4; i++) {
    if ((i + seed) % 3 == 0) continue;
    const [px, pz] = [X + (i % 2 ? 0.2 : -0.2), Z - 1 + i * 0.66];
    build.add(new THREE.CylinderGeometry(0.12, 0.08, 0.025, 16), china, px, floor + 0.785, pz);
    build.add(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 12), china, px * 1, floor + 0.815, pz + 0.22);
  }
  build.add(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 14), steel, X, floor + 0.87, Z + 1.15);
  build.obstruct(X, Z, 0.85, 1.45, floor - 0.5, floor + 1);
}

/**
 * The counter with its urns, the shelf behind it, and the board with the menu.
 *
 * @param {Object} build - builder in the middle of the fort
 */
function setCanteenCounter(build) {
  const { wood, top, steel, china, board } = FORT_THINGS;
  const floor = LOVE_LEVELS.yard + 0.04;
  const X = CANTEEN.counter;
  const middle = -0.6;
  build.box(0.75, 0.92, 6.4, wood, X, floor, middle);
  build.box(0.95, 0.05, 6.6, top, X, floor + 0.92, middle);
  build.obstruct(X, middle, 0.5, 3.3, floor - 0.5, floor + 2);
  for (const Z of [-2.6, -1.9]) {
    build.add(new THREE.CylinderGeometry(0.21, 0.21, 0.55, 18), steel, X, floor + 1.25, Z);
    build.add(new THREE.SphereGeometry(0.2, 16, 8, 0, 6.3, 0, 1.57), steel, X, floor + 1.52, Z);
    build.box(0.16, 0.04, 0.04, steel, X - 0.26, floor + 1.08, Z);
  }
  for (let i = 0; i < 10; i++)
    build.add(
      new THREE.CylinderGeometry(0.045, 0.035, 0.09, 12),
      china,
      X - 0.15 + (i % 2) * 0.16,
      floor + 1.02,
      -0.9 + Math.floor(i / 2) * 0.16,
    );
  for (let i = 0; i < 6; i++)
    build.add(new THREE.CylinderGeometry(0.13, 0.09, 0.02, 16), china, X, floor + 0.98 + i * 0.022, 0.6);
  const back = FORT_BARRACKS.x[1] - 0.75;
  for (const up of [0.9, 1.5, 2]) build.box(0.4, 0.04, 4.6, wood, back, floor + up, middle - 1);
  for (let i = 0; i < 16; i++)
    build.box(
      0.14,
      0.2 + (i % 3) * 0.05,
      0.14,
      i % 2 ? steel : china,
      back,
      floor + 1.54,
      middle - 3.1 + i * 0.28,
    );
  build.box(0.5, 0.9, 4.6, steel, back, floor, middle - 1);
  build.box(0.05, 0.9, 1.5, board, back + 0.2, floor + 1.3, middle + 2.7);
  for (let i = 0; i < 4; i++)
    build.box(0.06, 0.03, 0.9 - (i % 2) * 0.3, china, back + 0.18, floor + 2 - i * 0.16, middle + 2.7);
}

/**
 * The cabin: four bunks, lockers, a table under the gun port and a radiator.
 *
 * @param {Object} build - builder in the middle of the fort
 */
function furnishCabin(build) {
  const { wood, steel, blanket, sheet, lamp, lino, top } = FORT_THINGS;
  const { plaster, white } = FORT_PAINT;
  const [from, to] = FORT_CABIN.x;
  const north = -FORT_RING.outer + 1.45;
  const south = -FORT_RING.inner - 0.5;
  const [middle, deep] = [(north + south) / 2, south - north];
  const floor = LOVE_LEVELS.yard + 0.04;
  const high = 3.1;
  build.box(to - from, 0.04, deep, lino, (from + to) / 2, floor - 0.04, middle);
  build.box(to - from, 0.1, deep, plaster, (from + to) / 2, floor + high, middle);
  for (const X of [from, to]) {
    build.box(0.2, high, deep, plaster, X, floor, middle);
    build.obstruct(X, middle, 0.18, deep / 2, 0, 12);
  }
  build.box(to - from, high, 0.05, plaster, (from + to) / 2, floor, north + 0.02);
  for (const [a, b] of [
    [from, FORT_CABIN.door - 0.5],
    [FORT_CABIN.door + 0.5, to],
  ])
    build.box(b - a, high, 0.04, plaster, (a + b) / 2, floor, south - 0.02);
  // the gun port seen from within: it is at the same place outside
  build.box(1.5, 1.2, 0.06, white, -10.5, 9.45, north + 0.06);
  build.box(1.34, 1.04, 0.06, FORT_THINGS.daylight, -10.5, 9.53, north + 0.09);
  for (const u of [-0.22, 0.22]) build.box(0.05, 1.04, 0.07, white, -10.5 + u, 9.53, north + 0.1);
  for (const [X, Z] of [
    [from + 0.6, north + 1.2],
    [from + 0.6, south - 1.15],
    [to - 0.6, north + 1.2],
  ]) {
    for (const up of [0.38, 1.38]) {
      build.box(0.86, 0.06, 2, steel, X, floor + up, Z);
      build.box(0.8, 0.14, 1.94, sheet, X, floor + up + 0.06, Z);
      build.box(0.84, 0.05, 1.3, blanket, X, floor + up + 0.18, Z + 0.3);
      build.box(0.55, 0.1, 0.36, sheet, X, floor + up + 0.2, Z - 0.72);
    }
    for (const u of [-0.41, 0.41])
      for (const v of [-0.98, 0.98]) build.box(0.05, 1.85, 0.05, steel, X + u, floor, Z + v);
    build.obstruct(X, Z, 0.45, 1.02, floor - 0.5, floor + 2);
  }
  for (let i = 0; i < 4; i++) {
    build.box(0.5, 1.85, 0.42, steel, to - 0.38, floor, south - 2.9 + i * 0.44);
    build.box(0.03, 1.7, 0.36, top, to - 0.64, floor + 0.08, south - 2.9 + i * 0.44);
  }
  build.obstruct(to - 0.38, south - 2.2, 0.3, 0.9, floor - 0.5, floor + 2);
  build.box(1.5, 0.05, 0.75, wood, -10.3, floor + 0.73, north + 1.2);
  for (const u of [-0.68, 0.68])
    for (const v of [-0.3, 0.3]) build.box(0.06, 0.73, 0.06, wood, -10.3 + u, floor, north + 1.2 + v);
  build.obstruct(-10.3, north + 1.2, 0.75, 0.4, floor - 0.5, floor + 1);
  for (const [u, v] of [
    [-0.4, 0.75],
    [0.45, 0.8],
  ]) {
    build.box(0.4, 0.04, 0.4, wood, -10.3 + u, floor + 0.44, north + 1.2 + v);
    for (const a of [-0.17, 0.17])
      for (const b of [-0.17, 0.17])
        build.box(0.04, 0.44, 0.04, wood, -10.3 + u + a, floor, north + 1.2 + v + b);
    build.box(0.4, 0.42, 0.04, wood, -10.3 + u, floor + 0.5, north + 1.39 + v);
  }
  for (let i = 0; i < 9; i++) build.box(0.07, 0.6, 0.14, white, -10.9 + i * 0.1, floor + 0.12, north + 0.2);
  build.add(new THREE.SphereGeometry(0.16, 14, 10), lamp, -10.2, floor + high - 0.25, middle);
}

/**
 * Furnishes the rooms.
 *
 * @param {Object} build - builder in the middle of the fort
 */
export function furnishFortRooms(build) {
  vaultCanteen(build);
  [-14, -7.5, -4.6, -1, 1.6, 6.6].forEach((X, i) => {
    for (const Z of [-5.5, -0.1]) {
      // the way from the southern door and to the tower stays open
      if (Z > -1 && (X == -14 || X == 1.6)) continue;
      setMessTable(build, X, Z, i);
    }
  });
  setCanteenCounter(build);
  for (let b = 0; b < CANTEEN.bays; b++)
    for (const Z of [-5, 1]) {
      const X =
        FORT_BARRACKS.x[0] + 0.5 + ((b + 0.5) * (FORT_BARRACKS.x[1] - FORT_BARRACKS.x[0] - 1)) / CANTEEN.bays;
      build.box(0.025, 0.6, 0.025, FORT_THINGS.steel, X, CANTEEN.crown - 0.6, Z);
      build.add(new THREE.SphereGeometry(0.17, 14, 10), FORT_THINGS.lamp, X, CANTEEN.crown - 0.7, Z);
    }
  furnishCabin(build);
}
