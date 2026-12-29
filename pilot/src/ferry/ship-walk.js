/**
 * @file Where one can walk on the ferry: the car deck, the saloons, the open decks and the stairs between them.
 *
 * Places are given as on Bastø I, in metres along the ship and to the right.
 */
import {
  BRIDGE,
  BULWARK,
  CASING,
  DECKS,
  FUNNELS,
  HULL_HALF,
  LIFEBOATS,
  SHIP_ROOMS,
  COUNTER,
  TABLES,
  TABLE_GROUP,
  STAIRS,
  halfBeamAt,
} from './ship-plan.js';

/** How near one can come to a wall, in metres. */
const SHOULDER = 0.24;

/** The highest step up or down, in metres. */
const SHIP_STEP = 0.6;

/** A wall or a thing: from and to along the ship and across it, and from which height to which it is in the way. */
const block = (from, to, left, right, low = DECKS.passengers, high = DECKS.upper - 0.5) => ({
  from,
  to,
  left,
  right,
  low,
  high,
});

/** A block on each side of the ship. */
const both = (from, to, near, far, low, high) => [
  block(from, to, near, far, low, high),
  block(from, to, -far, -near, low, high),
];

/** A block at each end of the ship. */
const ends = (from, to, near, far) => [...both(from, to, near, far), ...both(-to, -from, near, far)];

/** Everything that is in the way. */
const SHIP_BLOCKS = [
  // lockers in the hall, and walls across the ship, with a door in the middle
  block(SHIP_ROOMS.fore[0] - 0.55, SHIP_ROOMS.fore[0], -5.3, -2.8),
  ...both(SHIP_ROOMS.aft[0], SHIP_ROOMS.aft[0], 0.8, 7),
  ...both(SHIP_ROOMS.fore[1], SHIP_ROOMS.fore[1], 0.8, 7),
  ...both(SHIP_ROOMS.fore[0], SHIP_ROOMS.fore[0], 1, 7),
  block(SHIP_ROOMS.aft[1], SHIP_ROOMS.aft[1], 1, 4.5),
  block(SHIP_ROOMS.aft[1], SHIP_ROOMS.aft[1], -7, -1),
  // the stairs from the car deck, seen from below and from the saloon
  block(CASING.from + 0.5, CASING.to, CASING.inner, CASING.inner, DECKS.car, DECKS.upper),
  block(CASING.from + 0.5, CASING.to, CASING.outer, CASING.outer, DECKS.car, DECKS.upper),
  block(CASING.to, CASING.to, CASING.inner, CASING.outer, DECKS.car, DECKS.passengers - 0.9),
  block(CASING.from, CASING.from, CASING.inner, 7),
  // tables, the counter, and what stands on the open ends
  ...TABLES.left.map((X) => block(X - TABLE_GROUP.half, X + TABLE_GROUP.half, -7, -TABLE_GROUP.inner)),
  ...TABLES.right.map((X) => block(X - TABLE_GROUP.half, X + TABLE_GROUP.half, TABLE_GROUP.inner, 7)),
  block(COUNTER.from, COUNTER.to, COUNTER.front, 4.6),
  ...ends(LIFEBOATS.along - 3.2, LIFEBOATS.along + 3.2, LIFEBOATS.across - 0.85, 7),
  ...ends(27.6, 29.2, 0.8, 2.8),
  // the stairs to the open deck
  ...STAIRS.slice(1).flatMap(({ from, to, middle, half }) => [
    block(from + 0.3, to, middle - half - 0.05, middle - half - 0.05, DECKS.passengers, DECKS.upper + 1),
    block(from + 0.3, to, middle + half + 0.05, middle + half + 0.05, DECKS.passengers, DECKS.upper + 1),
    block(to, to, middle - half, middle + half, DECKS.passengers, DECKS.upper - 0.7),
  ]),
  // on top: the bridge, the funnels and the benches
  block(BRIDGE.from, BRIDGE.to, -BRIDGE.half, BRIDGE.half, DECKS.upper, DECKS.bridge),
  ...[...FUNNELS.places, FUNNELS.places[0] - 2.6].map((X, i) => ({
    ...block(X - 1.9, X + 1.9, -1.3, 1.3, DECKS.upper, DECKS.bridge),
    funnels: i < 2 ? 2 : 1,
  })),
  ...[-16.5, -12.8, 17.6].flatMap((X) => both(X - 1.2, X + 1.2, 3, 3.65, DECKS.upper, DECKS.bridge)),
  ...[14.6, -17].map((X) => block(X - 0.2, X + 0.2, -0.2, 0.2, DECKS.upper, DECKS.bridge)),
];

/** The floors: height at a place, or null where there is none. */
const SHIP_FLOORS = [
  (along, across) => {
    const isInside = Math.abs(across) < halfBeamAt(along, 3) - 0.65;
    const isAtEnd = Math.abs(along) > HULL_HALF.length - 1.6;
    if (isAtEnd) return Math.abs(across) < 2.5 ? DECKS.car : null;
    return isInside ? DECKS.car : null;
  },
  (along, across) => {
    if (Math.abs(along) > HULL_HALF.length - 0.7 || Math.abs(across) > halfBeamAt(along, BULWARK) - 0.4)
      return null;
    const [stair] = STAIRS;
    const isStair =
      along > stair.from && along < stair.to && across > CASING.inner - 0.1 && across < CASING.outer + 0.1;
    return isStair ? null : DECKS.passengers;
  },
  (along, across) => {
    const isOnTop = along > STAIRS[1].to && along < SHIP_ROOMS.fore[1] + 0.1;
    return isOnTop && Math.abs(across) < HULL_HALF.beam - 0.5 ? DECKS.upper : null;
  },
  ...STAIRS.map(({ from, to, low, high, middle, half }) => (along, across) => {
    if (along < from - 0.05 || along > to + 0.05 || Math.abs(across - middle) > half - 0.1) return null;
    return low + (high - low) * Math.max(0, Math.min(1, (along - from) / (to - from)));
  }),
];

/**
 * The floor under the feet.
 *
 * @param {number} along - metres from the middle of the ship
 * @param {number} across - metres to the right
 * @param {number} feet - height of the feet before the step
 * @returns {?number} metres above the water, or null when one cannot step there
 */
export function shipFooting(along, across, feet) {
  let best = null;
  for (const floor of SHIP_FLOORS) {
    const height = floor(along, across);
    if (height === null || Math.abs(height - feet) > SHIP_STEP) continue;
    if (best === null || height > best) best = height;
  }
  return best;
}

/**
 * Can one stand here?
 *
 * @param {number} along - metres from the middle of the ship
 * @param {number} across - metres to the right
 * @param {number} feet - height of the feet
 * @param {number} funnels - how many funnels the ship has
 */
export function isFreeOnShip(along, across, feet, funnels) {
  if (shipFooting(along, across, feet) === null) return false;
  return !SHIP_BLOCKS.some(
    ({ from, to, left, right, low, high, funnels: only }) =>
      (!only || only == funnels) &&
      feet < high &&
      feet + 1.6 > low &&
      along > from - SHOULDER &&
      along < to + SHOULDER &&
      across > left - SHOULDER &&
      across < right + SHOULDER,
  );
}
