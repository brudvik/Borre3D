/**
 * @file The two sunken yards in front of «Den underjordiske» (HORTEN-056), with steps down to the doors. On
 * the postcard someone stands at the top of the steps on the left, and a handrail slants down on the right.
 */
import { paint } from '../core/materials.js';
import { TOWN } from '../houses/town-records.js';

/** Grey plaster on concrete. */
export const TOILET_PLASTER = paint('#b4b1a6', { kind: 5 });

/** Concrete in the steps, and on top of the walls. */
export const TOILET_CONCRETE = paint('#a5a298', { kind: 5 });

/** Painted iron. */
export const TOILET_IRON = paint('#2c2f2e', { roughness: 0.6 });

/** Doors, and what is dark behind the windows. */
export const TOILET_DARK = paint('#1f2221', { roughness: 0.5 });

/** How far the block in the middle and the low walls stand out from the front, in metres. */
export const TOILET_OUT = 1.7;

/** Height of the floor below the square, in metres. The doors on the postcard reach that far down. */
export const TOILET_FLOOR = -0.9;

/** The yards: from and to along the front from the left, and at which end the steps are. */
const TOILET_YARDS = [
  { from: 1.5, to: 5.3, steps: 'from' },
  { from: 7.8, to: 9.9, steps: 'to' },
];

/** Width of the two stairs, how far one goes in for each step, and how deep the concrete in front is, in metres. */
export const TOILET_STAIR = { wide: 1.4, tread: 0.32, apron: 1.7 };

/** Steps down to the yards: how many, and how far one goes in for each, in metres. */
const TOILET_STEPS = { count: 5, tread: 0.25 };

/**
 * A railing of upright bars.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, height and Z of the foot at one end
 * @param {number[]} to - the same at the other end
 * @param {number} high - metres
 */
export function raiseRailing(build, from, to, high = 0.9) {
  const long = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const turn = Math.atan2(from[2] - to[2], to[0] - from[0]);
  const rise = Math.atan2(to[1] - from[1], long);
  const at = (u) => from.map((value, i) => value + (to[i] - value) * u);
  const [X, Y, Z] = at(0.5);
  for (const up of [0.1, high])
    build.box(Math.hypot(long, to[1] - from[1]), 0.035, 0.035, TOILET_IRON, X, Y + up, Z, 0, turn, rise);
  const count = Math.max(2, Math.round(long / 0.13));
  for (let i = 0; i <= count; i++) {
    const [a, low, b] = at(i / count);
    build.box(0.016, high, 0.016, TOILET_IRON, a, low, b);
  }
}

/**
 * Where the ground is cut away for the rooms and the yards: metres east and north, angle, half length and half width.
 */
export function toiletPits() {
  const [x, y, angle, length, width] = TOWN.find(({ id }) => id == 'HORTEN-056').buildings[0].box;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const pit = (X, Z, halfLength, halfWidth) => [
    x + cos * X + sin * Z,
    y + sin * X - cos * Z,
    angle,
    halfLength,
    halfWidth,
  ];
  return [
    pit(0, 0.02, length / 2, width / 2),
    ...TOILET_YARDS.map(({ from, to }) =>
      pit(length / 2 - (from + to) / 2, (-width - TOILET_OUT) / 2, (to - from) / 2, TOILET_OUT / 2),
    ),
    // below the flowers along the foot of the low walls
    pit(-0.75, -width / 2 - TOILET_OUT - 0.28, length / 2 - 0.8, 0.29),
    // below the stairs up to the street
    ...[-1, 1].flatMap((side) => {
      const outer = length / 2 + TOILET_STAIR.wide + 0.12;
      const inner = length / 2 - (side > 0 ? 1.5 : 0.1);
      return [
        pit(side * (length / 2 + TOILET_STAIR.wide / 2 + 0.07), 0, TOILET_STAIR.wide / 2 + 0.1, width / 2),
        pit(
          (side * (outer + inner)) / 2,
          (-width - TOILET_STAIR.apron) / 2,
          (outer - inner) / 2,
          TOILET_STAIR.apron / 2 + 0.04,
        ),
      ];
    }),
  ];
}

/**
 * Digs the yards: a floor, steps at one end, and a low wall with a railing towards the square.
 *
 * @param {Object} house - from startHouse
 * @param {Object} rooms - from createOpenHouse, with the floor of the yards at 0
 */
export function digToiletYards({ build, length, width }, rooms) {
  const front = -width / 2;
  const { count, tread } = TOILET_STEPS;
  for (const { from, to, steps } of TOILET_YARDS) {
    const [X0, X1] = [length / 2 - to, length / 2 - from];
    const [middle, half, outer] = [(X0 + X1) / 2, (X1 - X0) / 2, front - TOILET_OUT];
    build.box(X1 - X0, 0.3, TOILET_OUT, TOILET_CONCRETE, middle, TOILET_FLOOR - 0.3, front - TOILET_OUT / 2);
    // the low wall, and the sides of the pit
    const plaster = (long, high, thick, X, Z) =>
      build.box(long, high - TOILET_FLOOR, thick, TOILET_PLASTER, X, TOILET_FLOOR, Z);
    plaster(X1 - X0, 0.48, 0.2, middle, outer + 0.1);
    raiseRailing(build, [X0, 0.46, outer + 0.1], [X1, 0.46, outer + 0.1], 0.75);
    // the steps, highest at the end where one comes in
    const end = steps == 'from' ? 1 : -1;
    const top = end > 0 ? X1 : X0;
    const rise = -TOILET_FLOOR / count;
    for (let i = 0; i < count - 1; i++)
      build.box(
        tread + 0.02,
        rise * (count - 1 - i),
        TOILET_OUT - 0.2,
        TOILET_CONCRETE,
        top - end * (i + 0.5) * tread,
        TOILET_FLOOR,
        front - (TOILET_OUT - 0.2) / 2,
      );
    build.box(0.1, 0.9, TOILET_OUT, TOILET_CONCRETE, top + end * 0.04, TOILET_FLOOR, front - TOILET_OUT / 2);
    // a handrail on the wall above the steps
    const long = (count - 1) * tread;
    const slope = Math.atan2(-TOILET_FLOOR, long);
    const rail = Math.hypot(long + 0.3, 0.95);
    build.box(rail, 0.045, 0.045, TOILET_IRON, top - end * (long / 2), 0.42, front - 0.1, 0, 0, end * slope);
    for (const u of [0.15, 0.85])
      build.box(0.03, 0.03, 0.1, TOILET_IRON, top - end * long * u, 0.42 + (0.5 - u) * 0.95, front - 0.05);
    // what one stands on, and what stops a step
    const [Z0, Z1] = [outer + 0.2, front + 0.3];
    const foot = top - end * long;
    rooms.floor(Math.min(foot, end > 0 ? X0 : X1), Math.max(foot, end > 0 ? X0 : X1), Z0, Z1);
    if (end > 0) rooms.floor(foot, top, Z0, Z1, 0, -TOILET_FLOOR, 'x');
    else rooms.floor(top, foot, Z0, Z1, -TOILET_FLOOR, 0, 'x');
    build.obstruct(middle, outer + 0.1, half, 0.14);
    build.obstruct(end > 0 ? X0 + 0.05 : X1 - 0.05, front - TOILET_OUT / 2, 0.1, TOILET_OUT / 2);
  }
}
