/**
 * @file What stood in the open on Vealøs on the day of the aerial photo: a row of vehicles below the fort, low stands
 * in straight lines by the breakwater, and stacks north of the fort.
 *
 * The places and the directions are from the photo of 18 May 1964. What was in the stacks and what the stands were
 * for is unknown. They are drawn as plain crates, drums and timber.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { obstacles } from '../../core/meshes.js';
import { groundHeight } from '../../core/terrain.js';
import { sharedTile } from '../../houses/house-types.js';
import { layBar } from '../../karljohansvern/ships/ship-hull.js';
import { buildCar } from '../../outdoors/car-model.js';

/**
 * The vehicles: metres east and north, degrees from east towards north, kind and colour. Kinds and colours are
 * assumed.
 */
const PARKED_ON_VEALOS = [
  [2154.2, 6613.8, 44, 'car', '#3c4a55'],
  [2158.6, 6612, 222, 'van', '#5d6a5a'],
  [2160.4, 6609.4, 43, 'car', '#d6d2c4'],
  [2162.2, 6606.8, 225, 'car', '#6f7f86'],
  [2164, 6604.4, 42, 'car', '#e0dccf'],
  [2166, 6602.4, 44, 'van', '#55625a'],
  [2167.9, 6600.4, 223, 'car', '#7b3b33'],
  [2169.8, 6598.2, 41, 'car', '#2f3638'],
  [2178.3, 6592.7, 43, 'car', '#dcd8ca'],
];

/**
 * The stands: the south-west corner, the direction in radians, and for each half its start, its length and its rows.
 */
const TIMBER_STANDS = {
  at: [2088.4, 6731.6],
  angle: -0.06,
  halves: [
    [0, 13.4, 7],
    [14.6, 14.2, 6],
  ],
  apart: 1.95,
};

/** The stacks: the ends of each line, how many stand along it, and how many rows. */
const OPEN_STACKS = [
  [[2232, 6725.5], [2250.5, 6735.6], 11, 2],
  [[2233.5, 6712.6], [2249.6, 6720.4], 9, 2],
  [[2210.5, 6746.6], [2226, 6742.8], 9, 2],
];

/** Weathered wood, grey steel and green paint. */
const YARD_LOOKS = {
  timber: paint('#8d8271', { kind: 1 }),
  crate: paint('#857659', { kind: 1 }),
  green: paint('#57634f', { kind: 1 }),
  steel: paint('#7c8284', { roughness: 0.6, metalness: 0.2 }),
  rust: paint('#84583f', { roughness: 0.9 }),
};

/** Puts the vehicles in their row. */
function parkOnVealos() {
  for (const [x, y, degrees, kind, colour] of PARKED_ON_VEALOS) {
    const angle = (degrees * Math.PI) / 180;
    buildCar(kind, colour, null, createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y)));
    obstacles.push([x, y, angle, 2.4, 1]);
  }
}

/** Sets up the low stands by the breakwater: posts with a beam along and short bars across. */
function setTimberStands() {
  const { at, angle, halves, apart } = TIMBER_STANDS;
  const build = createBuilder(at[0], at[1], 0, angle, sharedTile(...at));
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  for (const [start, long, rows] of halves)
    for (let row = 0; row < rows; row++) {
      const Z = -row * apart;
      const count = Math.round(long / 1.7);
      let last = null;
      for (let i = 0; i <= count; i++) {
        const X = start + (i * long) / count;
        const foot = groundHeight(at[0] + cos * X + sin * Z, at[1] + sin * X - cos * Z);
        build.box(0.12, 1.15, 0.12, YARD_LOOKS.timber, X, foot - 0.2, Z);
        build.box(0.1, 0.1, 0.8, YARD_LOOKS.timber, X, foot + 0.9, Z);
        if (last)
          for (const e of [-0.3, 0.3])
            layBar(build, YARD_LOOKS.timber, [last[0], last[1] + 1.04, Z + e], [X, foot + 1.04, Z + e], 0.09);
        last = [X, foot];
      }
      build.obstruct(start + long / 2, Z, long / 2, 0.4);
    }
}

/**
 * Lays one line of stacks: crates, with drums among them.
 *
 * @param {Array} stack - from OPEN_STACKS
 * @param {number} seed - makes the lines differ
 */
function layOpenStack([[x0, y0], [x1, y1], count, rows], seed) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const build = createBuilder(x0, y0, 0, angle, sharedTile(x0, y0));
  const { crate, green, steel, rust, timber } = YARD_LOOKS;
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < count; i++) {
      const pick = (i * 7 + row * 5 + seed * 3) % 9;
      if (pick == 4) continue;
      const X = ((i + 0.5) * long) / count;
      const Z = (row - (rows - 1) / 2) * 1.9;
      const foot = groundHeight(x0 + cos * X + sin * Z, y0 + sin * X - cos * Z);
      const turn = ((pick - 4) * Math.PI) / 90;
      if (pick % 3 == 1) {
        for (const [u, v] of [
          [-0.32, -0.32],
          [0.32, -0.32],
          [-0.32, 0.32],
          [0.32, 0.32],
        ])
          build.add(
            new THREE.CylinderGeometry(0.29, 0.29, 0.88, 14),
            (i + row) % 2 ? steel : rust,
            X + u,
            foot + 0.42,
            Z + v,
          );
        continue;
      }
      build.box(1.35, 0.12, 1.2, timber, X, foot - 0.03, Z, 0, turn);
      build.box(1.25, 0.62, 1.1, pick % 2 ? green : crate, X, foot + 0.1, Z, 0, turn);
      if (pick > 2) build.box(1.2, 0.58, 1.05, pick % 2 ? crate : green, X, foot + 0.74, Z, 0, -turn);
    }
  build.obstruct(long / 2, 0, long / 2, 1.6);
}

/** Puts out what stood in the open on the island. */
export function buildYardStores() {
  parkOnVealos();
  setTimberStands();
  OPEN_STACKS.forEach(layOpenStack);
}
