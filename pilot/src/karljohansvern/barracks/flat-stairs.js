/**
 * @file The stairs of the flat in barracks C: from the door in the wing to the hall, and two turns up to the loft.
 */
import { indoorPaint } from '../../core/indoor-light.js';
import { layBar } from '../ships/ship-hull.js';
import { FLAT_FLIGHTS, FLAT_HALL, FLAT_LEVELS, FLAT_STAIRS } from './flat-plan.js';

/** Where the steps from the door to the hall begin and end, and how many they are. */
const DOOR_STEPS = { from: -5.7, to: -4.5, count: 5 };

/** Half the width of a rail as an obstacle. */
const RAIL_HALF = 0.05;

/**
 * A rail on turned banisters.
 *
 * @param {Object} house - the storey
 * @param {Object} woods - `white` and `oak`
 * @param {number[]} from - X, height and Z of the foot of the first banister
 * @param {number[]} to - of the last one
 */
export function raiseRail({ inner }, { white, oak }, from, to) {
  const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[2] - from[2]) / 0.14));
  for (let i = 0; i <= count; i++) {
    const [X, y, Z] = from.map((value, k) => value + ((to[k] - value) * i) / count);
    const isPost = i == 0 || i == count;
    inner.box(
      isPost ? 0.09 : 0.028,
      isPost ? 0.98 : 0.86,
      isPost ? 0.09 : 0.028,
      isPost ? oak : white,
      X,
      y,
      Z,
    );
  }
  layBar(inner, oak, [from[0], from[1] + 0.88, from[2]], [to[0], to[1] + 0.88, to[2]], 0.06);
}

/**
 * One flight, with the boards under it.
 *
 * @param {Object} house - the storey
 * @param {Object} woods - `white`, `tread` and `oak`
 * @param {Object} flight - X0 and X1, Z where it starts and ends, the heights, and the number of steps
 */
export function layHomeFlight(house, woods, { X0, X1, from, to, low, high, steps, isClosed }) {
  const { inner } = house;
  const [rise, deep] = [(high - low) / steps, (to - from) / steps];
  const [X, wide] = [(X0 + X1) / 2, X1 - X0];
  for (let i = 0; i < steps; i++) {
    const [y, Z] = [low + (i + 1) * rise, from + (i + 0.5) * deep];
    inner.box(wide, 0.035, Math.abs(deep) + 0.03, woods.tread, X, y - 0.035, Z - Math.sign(deep) * 0.012);
    inner.box(wide, rise, 0.02, woods.white, X, y - rise, Z - deep / 2);
    const foot = isClosed ? low - y + 0.03 : -0.26;
    for (const side of [X0, X1])
      inner.box(0.04, -foot, Math.abs(deep) + 0.002, woods.white, side, y + foot, Z);
  }
  const under = [
    [X0, low - 0.1, from],
    [X1, low - 0.1, from],
    [X1, high - 0.1, to],
    [X0, high - 0.1, to],
  ];
  if (!isClosed) inner.face(woods.white, ...under);
  const isUp = to > from;
  house.floor(X0, X1, Math.min(from, to), Math.max(from, to), isUp ? low : high, isUp ? high : low, 'z');
}

/**
 * Builds the stairs, and keeps the visitor from falling.
 *
 * @param {Object[]} storeys - the open houses, from below
 */
export function buildFlatStairs(storeys) {
  const [ground, upper, loft] = storeys;
  const woods = {
    white: indoorPaint(ground.name, '#d9d5c4', { roughness: 0.6, side: 2 }),
    tread: indoorPaint(ground.name, '#7a5f43', { roughness: 0.7 }),
    oak: indoorPaint(ground.name, '#5f4330', { roughness: 0.5 }),
  };
  const [[a0, a1], [b0, b1]] = FLAT_FLIGHTS;
  FLAT_STAIRS.forEach(({ foot, landing, steps, low, high }, i) => {
    const house = storeys[i];
    const half = (low + high) / 2;
    const isClosed = i == 0;
    layHomeFlight(house, woods, {
      X0: a0,
      X1: a1,
      from: foot,
      to: landing,
      low,
      high: half,
      steps,
      isClosed,
    });
    layHomeFlight(house, woods, { X0: b0, X1: b1, from: landing, to: foot, low: half, high, steps });
    const rise = (half - low) / steps;
    raiseRail(house, woods, [a1, low + rise, foot + 0.06], [a1, half, landing]);
    raiseRail(house, woods, [b0, half, landing], [b0, high, foot + 0.06]);
    raiseRail(house, woods, [a1, half, landing], [b0, half, landing]);
    const [Z, reach] = [(foot + landing) / 2, (landing - foot) / 2];
    house.block(a1, Z, RAIL_HALF, reach, low - 0.1, half - low + 1);
    house.block(b0, Z, RAIL_HALF, reach, half - 0.1, half - low + 1);
    house.block((a1 + b0) / 2, landing, (b0 - a1) / 2, RAIL_HALF, half - 0.3, 1.2);
    const back = FLAT_HALL.back - 0.07;
    const [X, long] = [(a0 + b1) / 2, b1 - a0];
    house.inner.box(long, 0.12, back - landing, woods.tread, X, half - 0.12, (landing + back) / 2);
    house.floor(a0, b1, landing, back, half);
  });
  // the rails around the holes in the two floors above
  const [lower, top] = FLAT_STAIRS;
  raiseRail(upper, woods, [a1, lower.high, lower.foot], [b0, lower.high, lower.foot]);
  upper.block((a1 + b0) / 2, lower.foot, (b0 - a1) / 2, RAIL_HALF, lower.high - 0.1, 1);
  const edge = FLAT_HALL.back - 0.04;
  for (const [from, to] of [
    [
      [FLAT_HALL.west, top.foot],
      [b0, top.foot],
    ],
    [
      [FLAT_HALL.west, edge],
      [FLAT_HALL.east, edge],
    ],
    [
      [FLAT_HALL.west, top.foot],
      [FLAT_HALL.west, edge],
    ],
    [
      [FLAT_HALL.east, top.foot],
      [FLAT_HALL.east, edge],
    ],
  ]) {
    raiseRail(loft, woods, [from[0], top.high, from[1]], [to[0], top.high, to[1]]);
    loft.block(
      (from[0] + to[0]) / 2,
      (from[1] + to[1]) / 2,
      Math.max(RAIL_HALF, (to[0] - from[0]) / 2),
      Math.max(RAIL_HALF, (to[1] - from[1]) / 2),
      top.high - 0.1,
      1,
    );
  }
  layDoorSteps(ground);
}

/**
 * The floor inside the door to the yard, and the steps of concrete from there to the hall.
 *
 * @param {Object} house - the ground floor
 */
function layDoorSteps(house) {
  const { from, to, count } = DOOR_STEPS;
  const { door, ground } = FLAT_LEVELS;
  const concrete = indoorPaint(house.name, '#8f8b82', { roughness: 0.95 });
  const [rise, deep] = [(ground - door) / count, (to - from) / count];
  house.inner.box(2, 0.1, from + 6.7, concrete, 20, door - 0.1, (from - 6.7) / 2);
  for (let i = 0; i < count; i++)
    house.inner.box(2, (i + 1) * rise + 0.1, deep, concrete, 20, door - 0.1, from + (i + 0.5) * deep);
  house.floor(19, 21, -7.1, from, door);
  house.floor(19, 21, from, to, door, ground, 'z');
}
