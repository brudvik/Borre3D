/**
 * @file The yard around the new hall of the bus factory: rows of chassis that wait for a body, finished buses, a body
 * with its ribs bare, and stacks of profiles and blocks.
 *
 * Chassis, buses and stacks stand where they stood in the aerial photo of 18 May 1964. What they looked like is from
 * Widerøe's colour photo 136525 of 14 July 1964 (National Library of Norway, public domain).
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { isStanding } from '../core/period.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { standCars } from '../outdoors/cars.js';
import { wireNetting } from '../outdoors/wire-netting.js';
import { COACH } from './coach-chassis.js';
import { addCoachRibs } from './coach-frame.js';
import { sheetRoof } from './coach-skin.js';
import { finishParts, placeCoach } from './coach-stages.js';

/** The two rows of chassis: the first one, metres to the next one, how many, and their direction in degrees. */
const CHASSIS_ROWS = [
  { at: [543.4, 1892.6], step: [2.05, -0.92], count: 8, turn: 68 },
  { at: [563.2, 1882.6], step: [2, -0.95], count: 5, turn: 66 },
];

/** Buses by the halls: metres east and north, direction in degrees, and livery. */
const BUSES_OUTSIDE = [
  [559.9, 1871.5, 148.5, 'pale'],
  [521.4, 1893.3, 71, 'railway'],
  [468.4, 1893.9, -20.5, 'brown'],
];

/** Cars and vans, as standCars takes them. The kinds are assumed, and the colours are those of July. */
const FACTORY_CARS = [
  [515.2, 1843.4, 'van', '#e3e0d4', 68],
  [524.2, 1873.4, 'van', '#4f86a8', 70],
];

/** The wire fence behind the chassis, higher than a man. */
const YARD_FENCE = [
  [538.6, 1899.6],
  [556, 1896.6],
  [574.6, 1887.4],
  [571, 1875.4],
];

/** Where the hall stands, for what lies along its walls. */
const HALL_PLACE = { at: [533.4, 1833.1], angle: 1.1825 };

/** Radians in a degree. */
const DEGREE = Math.PI / 180;

/**
 * Chassis in rows, with their fronts to the yard, and the buses that stood outside.
 */
function standRows() {
  const parts = new Map();
  for (const { at, step, count, turn } of CHASSIS_ROWS)
    for (let i = 0; i < count; i++) {
      const [x, y] = [at[0] + i * step[0], at[1] + i * step[1]];
      const angle = (turn + 180 + ((i * 7) % 5) - 2) * DEGREE;
      placeCoach(parts, paint, [x, y, groundHeight(x, y), angle], i % 3 ? 'chassis' : 'driven');
      obstacles.push([x, y, angle, COACH.half - 0.3, 1.1]);
    }
  for (const [x, y, degrees, livery] of BUSES_OUTSIDE) {
    const angle = degrees * DEGREE;
    placeCoach(parts, paint, [x, y, groundHeight(x, y), angle], 'finished', livery);
    obstacles.push([x, y, angle, COACH.half + 0.1, COACH.side + 0.1]);
  }
  finishParts(parts);
}

/**
 * What lay by the striped gable: profiles, grey blocks, and a body that had got its roof but not its sides.
 *
 * @param {Object} build - builder in the coordinates of the hall
 */
function stackByGable(build) {
  const random = createRandom(1964);
  const metal = paint('#a9b0b2', { metalness: 0.4, roughness: 0.5, side: 2 });
  const wood = paint('#8d7752', { kind: 1 });
  for (const [X, from, to, high] of [
    [-37.6, -9.5, 3.5, 0.75],
    [-38.7, -7, 7.5, 0.5],
  ]) {
    const [middle, long] = [(from + to) / 2, to - from];
    for (let Z = from + 1; Z < to; Z += 2.6) build.box(1, 0.14, 0.12, wood, X, 0, Z);
    for (let y = 0.14; y < high; y += 0.09)
      for (let u = -0.42; u < 0.45; u += 0.14)
        build.box(
          0.11,
          0.07,
          long * (0.75 + random() * 0.22),
          metal,
          X + u,
          y,
          middle + (random() - 0.5) * 1.6,
        );
    build.obstruct(X, middle, 0.6, long / 2);
  }
  const block = paint('#8f8f89', { kind: 5 });
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 4 - (i % 2); k++)
      for (const u of [-0.42, 0, 0.42])
        build.box(0.4, 0.22, 0.82, block, -37.3 + u, k * 0.235, -14.6 + i * 0.92, 0, (random() - 0.5) * 0.05);
  build.obstruct(-37.3, -12.8, 0.8, 2.5);
}

/**
 * A body with its ribs bare, on blocks behind the hall, and boards along the wall in the north.
 */
function leaveBody() {
  const parts = new Map();
  const [x, y] = [541.5, 1794];
  const angle = 24 * DEGREE;
  const build = createBuilder(x, y, groundHeight(x, y) - 0.1, angle, parts);
  const metal = paint('#b4b9ba', { metalness: 0.55, roughness: 0.4, side: 2 });
  addCoachRibs({ build, paint }, { hasEnds: false });
  sheetRoof(build, metal, [-4.72, 4.5], 0.02);
  build.box(9.2, 0.1, 2.4, metal, -0.1, 0.5, 0);
  for (const X of [-4, 0, 4])
    for (const e of [-1, 1]) build.box(0.3, 0.5, 0.3, paint('#8d7752', { kind: 1 }), X, 0, e);
  build.obstruct(0, 0, COACH.half, COACH.side + 0.1);
  finishParts(parts);
}

/**
 * The fence of wire on posts of steel.
 */
function fenceChassis() {
  const post = paint('#5f7367');
  const netting = wireNetting();
  for (const [i, [bx, by]] of YARD_FENCE.slice(1).entries()) {
    const [ax, ay] = YARD_FENCE[i];
    const long = Math.hypot(bx - ax, by - ay);
    const [x, y, angle] = [(ax + bx) / 2, (ay + by) / 2, Math.atan2(by - ay, bx - ax)];
    const build = createBuilder(x, y, Math.min(groundHeight(ax, ay), groundHeight(bx, by)), angle);
    const count = Math.round(long / 3);
    for (let k = 0; k <= count; k++)
      build.box(0.06, 2.5, 0.06, post, -long / 2 + (long * k) / count, -0.3, 0);
    for (const high of [0.1, 2.14]) build.box(long, 0.025, 0.025, post, 0, high, 0);
    build.face(netting, [-long / 2, 0, 0], [long / 2, 0, 0], [long / 2, 2.15, 0], [-long / 2, 2.15, 0]);
    build.obstruct(0, 0, long / 2, 0.25);
    build.finish();
  }
}

/**
 * Fills the yard, if the new hall stood on the day that the model shows.
 */
export function fillBusYard() {
  if (!isStanding('HORTEN-375')) return;
  standRows();
  leaveBody();
  fenceChassis();
  const { at, angle } = HALL_PLACE;
  const build = createBuilder(...at, groundHeight(505, 1802), angle, sharedTile(...at));
  stackByGable(build);
  standCars(FACTORY_CARS, sharedTile(...at));
}
