/**
 * @file The yard of the car breaker at Ra: stacks of tyres, heaps of scrap, the cab of a lorry, a heap of gravel, a
 * ladder against the hall and wheels along its wall. The buildings and the wrecks that still have their shape are in
 * `data/aasgaardstrand/397.json`.
 *
 * The places are from Widerøe's colour photos of 20 July 1963. What each heap was made of is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';

/** Rows of tyre stacks: metres east and north of the first and the last, and how many. */
const TYRE_ROWS = [
  [-1286.4, -2809.2, -1281.4, -2810.6, 6],
  [-1285.6, -2807.6, -1281.8, -2808.8, 5],
];

/** Heaps of scrap: metres east and north, half the length and half the width, and how high. */
const SCRAP_HEAPS = [
  [-1276.4, -2808, 4.2, 2.6, 1.3],
  [-1286, -2802.4, 2.6, 1.8, 1.1],
  [-1291.6, -2799.2, 2, 1.4, 0.9],
  [-1266.6, -2806.6, 2.8, 1.8, 1],
];

/** Rust, faded paint, and bare metal. */
const SCRAP_COLOURS = [
  '#6d3d28',
  '#7f4a30',
  '#54382c',
  '#8a8f91',
  '#4c5a66',
  '#9aa6a8',
  '#7c2f2a',
  '#3a3b3d',
  '#b9b4a4',
];

/** The hall: the middle of its southern gable, the direction along it, and half its width. */
const BREAKER_HALL = { south: [-1280.93, -2797.46], angle: 1.332, half: 4.2 };

/** The rubber of old tyres. */
const RUBBER = paint('#232326', { roughness: 0.95 });

/**
 * A tyre that lies down, or stands when it is turned.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, Y and Z of its middle
 * @param {number} [lean] - how far it is raised, in radians
 */
export function layTyre(build, [X, Y, Z], lean = 0) {
  build.add(new THREE.TorusGeometry(0.24, 0.095, 6, 12), RUBBER, X, Y, Z, Math.PI / 2 - lean);
}

/** The rows of stacked tyres. */
function stackOldTyres() {
  const random = createRandom(397);
  for (const [x0, y0, x1, y1, count] of TYRE_ROWS)
    for (let i = 0; i < count; i++) {
      const [x, y] = [x0 + ((x1 - x0) * i) / (count - 1), y0 + ((y1 - y0) * i) / (count - 1)];
      const build = createBuilder(x, y, groundHeight(x, y), random() * 3, sharedTile(x, y));
      const high = 5 + Math.floor(random() * 4);
      for (let k = 0; k < high; k++)
        layTyre(build, [(random() - 0.5) * 0.09, 0.09 + k * 0.17, (random() - 0.5) * 0.09]);
      obstacles.push([x, y, 0, 0.4, 0.4]);
    }
}

/**
 * A heap of plates, pipes and boxes, with a few tyres on top.
 *
 * @param {number[]} heap - from SCRAP_HEAPS
 * @param {function(): number} random - gives numbers in 0..1
 */
export function pileScrap([x, y, long, wide, high], random) {
  const build = createBuilder(x, y, groundHeight(x, y), 1.27, sharedTile(x, y));
  const count = Math.round(long * wide * 7);
  for (let i = 0; i < count; i++) {
    const [turn, reach] = [random() * Math.PI * 2, Math.sqrt(random())];
    const [X, Z] = [Math.cos(turn) * reach * long, Math.sin(turn) * reach * wide];
    const Y = high * (1 - reach * reach) * (0.35 + random() * 0.6);
    const mat = paint(SCRAP_COLOURS[Math.floor(random() * SCRAP_COLOURS.length)], { roughness: 0.8 });
    const tilt = [(random() - 0.5) * 1.3, random() * 3, (random() - 0.5) * 1.3];
    const kind = random();
    if (kind < 0.12) layTyre(build, [X, Y + 0.12, Z], tilt[0]);
    else if (kind < 0.3) {
      // pipes, axles and springs
      build.add(
        new THREE.CylinderGeometry(0.035, 0.045, 0.9 + random() * 1.1, 6),
        mat,
        X,
        Y + 0.1,
        Z,
        1.4,
        tilt[1],
      );
    } else if (kind < 0.7) build.box(0.6 + random() * 0.7, 0.04, 0.5 + random() * 0.4, mat, X, Y, Z, ...tilt);
    else
      build.box(
        0.25 + random() * 0.4,
        0.2 + random() * 0.3,
        0.25 + random() * 0.3,
        mat,
        X,
        Y - 0.1,
        Z,
        ...tilt,
      );
  }
  obstacles.push([x, y, 1.27, long * 0.85, wide * 0.85]);
}

/** The cream cab of a lorry, without its wheels, at the south-western corner of the hall. */
function setDownCab() {
  const [x, y] = [-1285.6, -2797.6];
  const build = createBuilder(x, y, groundHeight(x, y), 1.1, sharedTile(x, y));
  const [cream, glass] = [paint('#d8d2bd', { roughness: 0.5 }), paint('#2b3236', { roughness: 0.2 })];
  build.box(1.5, 0.95, 1.9, cream, 0, 0.05, 0);
  build.box(1.25, 0.72, 1.7, cream, -0.08, 1, 0);
  build.box(1.3, 0.09, 1.78, cream, -0.08, 1.7, 0);
  build.box(1.05, 0.8, 1.15, cream, 1.2, 0.05, 0);
  build.box(0.06, 0.45, 1.4, glass, 0.55, 1.14, 0);
  for (const side of [-1, 1]) build.box(0.75, 0.45, 0.05, glass, -0.1, 1.14, side * 0.85);
  build.obstruct(0.3, 0, 1.4, 1);
}

/**
 * Heaps of sand or gravel, as lorries tip them.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} material - what is in the heaps
 * @param {number[][]} loads - for each load, metres along and across, how far it reaches out, and how high it is
 * @param {function(): number} random - gives numbers from 0 to 1
 */
export function tipLoads(build, material, loads, random) {
  for (const [X, Z, reach, high] of loads) {
    const load = new THREE.ConeGeometry(reach, high, 13, 4);
    const at = load.attributes.position;
    for (let i = 0; i < at.count; i++) {
      // the first and the last point of a ring are the same point, and must not come apart
      const [px, pz] = [at.getX(i), at.getZ(i)];
      const swell = 1 + 0.12 * Math.sin(px * 3.1 + pz * 4.3 + X);
      at.setXYZ(i, px * swell, at.getY(i) * (at.getY(i) > high * 0.4 ? 0.82 : 1), pz * swell * 0.85);
    }
    load.computeVertexNormals();
    build.add(load, material, X, high / 2 - 0.08, Z + (random() - 0.5) * 0.5, 0, random() * 3);
  }
}

/** The heap of gravel between the shed and the garages: three loads tipped beside each other. */
function heapGravel() {
  const [x, y] = [-1300.8, -2799];
  const build = createBuilder(x, y, groundHeight(x, y), 2.87, sharedTile(x, y));
  const loads = [
    [-1.9, 0, 1.7, 0.85],
    [0.1, 0, 2.1, 1.15],
    [2, 0, 1.6, 0.75],
  ];
  tipLoads(build, paint('#6d665b', { kind: 5, roughness: 1 }), loads, createRandom(1964));
  build.obstruct(0, 0, 3, 1.5);
}

/** The ladder that leaned on the eastern wall of the hall, the rail of its sliding door, and wheels along the wall. */
function furnishHallWall() {
  const { south, angle, half } = BREAKER_HALL;
  const build = createBuilder(...south, groundHeight(...south), angle, sharedTile(...south));
  const wood = paint('#9b8a6c');
  for (const side of [-0.22, 0.22]) build.box(0.05, 3.7, 0.07, wood, 1.2 + side, -0.1, half + 0.6, -0.3);
  for (let i = 0; i < 10; i++)
    build.box(0.42, 0.035, 0.035, wood, 1.2, 0.3 + i * 0.32, half + 1.08 - i * 0.1);
  build.box(4.6, 0.08, 0.1, paint('#50565a'), 6.3, 2.5, half + 0.12);
  const random = createRandom(1963);
  for (let i = 0; i < 9; i++)
    layTyre(build, [7 + i * 0.52 + random() * 0.2, 0.3, half + 0.3 + random() * 0.9], random());
}

/** Builds the yard of the car breaker. */
export function buildRaBreaker() {
  const random = createRandom(1953);
  stackOldTyres();
  for (const heap of SCRAP_HEAPS) pileScrap(heap, random);
  setDownCab();
  heapGravel();
  furnishHallWall();
}
