/**
 * @file Where one can walk on the ferry: the car deck, the saloons, the open decks and the stairs between them.
 *
 * Places are given as on Bastø I, in metres along the ship and to the right.
 */
import {
  AFT_HOUSE,
  BRIDGE,
  BULWARK,
  CASING,
  DECKS,
  FUNNELS,
  FUNNEL_SHAFT,
  HALL_BENCH,
  HULL_HALF,
  LIFEBOATS,
  SHIP_ROOMS,
  COUNTER,
  KIOSK,
  PILLARS,
  RAFTS,
  SOFAS,
  SOFA_TABLES,
  WINDOW_TABLES,
  STAIRS,
  SUN_BENCHES,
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

/** Something on the open deck: its middle along the ship and across it, and half its length and width. */
const onTop = (X, Z, long, wide) => block(X - long, X + long, Z - wide, Z + wide, DECKS.upper, DECKS.bridge);

/** Everything that is in the way. */
const SHIP_BLOCKS = [
  // lockers in the hall, and walls across the ship, with a door in the middle
  block(SHIP_ROOMS.fore[0] - 0.55, SHIP_ROOMS.fore[0], -5.3, -2.8),
  ...both(SHIP_ROOMS.aft[0], SHIP_ROOMS.aft[0], 0.8, 7),
  ...both(SHIP_ROOMS.fore[1], SHIP_ROOMS.fore[1], 0.8, 7),
  ...both(SHIP_ROOMS.fore[0], SHIP_ROOMS.fore[0], 1, 7),
  block(SHIP_ROOMS.aft[1], SHIP_ROOMS.aft[1], 1, 7),
  block(SHIP_ROOMS.aft[1], SHIP_ROOMS.aft[1], -4.5, -1),
  // the stairs from the car deck, seen from below and from the saloon
  block(CASING.from + 0.5, CASING.to, CASING.inner, CASING.inner, DECKS.car, DECKS.upper),
  block(CASING.from + 0.5, CASING.to, CASING.outer, CASING.outer, DECKS.car, DECKS.upper),
  block(CASING.to, CASING.to, CASING.outer, CASING.inner, DECKS.car, DECKS.passengers - 0.9),
  block(CASING.from, CASING.from, -7, CASING.inner),
  // tables, sofas, pillars, the cafeteria and the kiosk, and what stands on the open ends
  ...WINDOW_TABLES.left.map((X) => block(X - 0.95, X + 0.95, -7, -4.95)),
  ...WINDOW_TABLES.right.map((X) => block(X - 0.95, X + 0.95, 4.95, 7)),
  ...SOFAS.left.map((run) => block(...run, -SOFAS.middle - SOFAS.half, -SOFAS.middle + SOFAS.half)),
  ...SOFAS.right.map((run) => block(...run, SOFAS.middle - SOFAS.half, SOFAS.middle + SOFAS.half)),
  ...SOFA_TABLES.left.map((X) => block(X - 0.29, X + 0.29, -2.01, -1.43)),
  ...SOFA_TABLES.right.map((X) => block(X - 0.29, X + 0.29, 0.85, 2.01)),
  ...PILLARS.places.map(([X, Z]) =>
    block(X - PILLARS.half, X + PILLARS.half, Z - PILLARS.half, Z + PILLARS.half),
  ),
  block(COUNTER.from, COUNTER.to, CASING.inner, COUNTER.front + 0.25),
  block(SHIP_ROOMS.fore[0], KIOSK.front, KIOSK.inner, 7),
  ...ends(LIFEBOATS.along - 3.2, LIFEBOATS.along + 3.2, LIFEBOATS.across - 0.85, 7),
  ...ends(27.6, 29.2, 0.8, 2.8),
  // the stairs to the open deck
  ...STAIRS.slice(1).flatMap(({ from, to, middle, half }) => [
    block(from + 0.3, to, middle - half - 0.05, middle - half - 0.05, DECKS.passengers, DECKS.upper + 1),
    block(from + 0.3, to, middle + half + 0.05, middle + half + 0.05, DECKS.passengers, DECKS.upper + 1),
    block(to, to, middle - half, middle + half, DECKS.passengers, DECKS.upper - 0.7),
  ]),
  block(HALL_BENCH[0] - 1.2, HALL_BENCH[0] + 1.2, HALL_BENCH[1] - 0.5, HALL_BENCH[1] + 0.5),
  // the shaft to the right funnel
  block(FUNNEL_SHAFT.from, FUNNEL_SHAFT.to, FUNNEL_SHAFT.inner, 7, DECKS.car, DECKS.upper - 0.5),
  // on top: the bridge, the house aft, the funnels, the benches and the rafts
  block(BRIDGE.from, BRIDGE.to, -BRIDGE.half, BRIDGE.half, DECKS.upper, DECKS.bridge),
  block(AFT_HOUSE.from, AFT_HOUSE.to, -AFT_HOUSE.half, AFT_HOUSE.half, DECKS.upper, DECKS.bridge),
  ...['single', 'pair'].flatMap((name, i) =>
    FUNNELS[name].map(([X, Z]) => ({ ...onTop(X, Z, ...FUNNELS.half), funnels: i + 1 })),
  ),
  ...SUN_BENCHES.map((X) => onTop(X, 0, 1.2, 0.5)),
  ...RAFTS.map(([X, Z]) => onTop(X, Z, 0.95, 0.7)),
];

/** The floors: height at a place, or null where there is none. */
const SHIP_FLOORS = [
  (along, across) => {
    const isInside = Math.abs(across) < halfBeamAt(along, 3) - 0.65;
    const isAtEnd = Math.abs(along) > HULL_HALF.length - 1.6;
    // nobody walks below the steps, between the walls around them
    if (along > CASING.from + 1 && along < CASING.to && across > CASING.outer && across < CASING.inner)
      return null;
    if (isAtEnd) return Math.abs(across) < 2.5 ? DECKS.car : null;
    return isInside ? DECKS.car : null;
  },
  (along, across) => {
    if (Math.abs(along) > HULL_HALF.length - 0.7 || Math.abs(across) > halfBeamAt(along, BULWARK) - 0.4)
      return null;
    const [stair] = STAIRS;
    const isStair =
      along > stair.from && along < stair.to && across > CASING.outer - 0.1 && across < CASING.inner + 0.1;
    return isStair ? null : DECKS.passengers;
  },
  (along, across) => {
    const isOnTop = along > STAIRS[1].to && along < SHIP_ROOMS.fore[1] + 0.1;
    return isOnTop && Math.abs(across) < HULL_HALF.beam - 0.5 ? DECKS.upper : null;
  },
  ...STAIRS.map(({ from, to, low, high, middle, half }) => (along, across) => {
    if (along < from - 0.05 || along > to + 0.05 || Math.abs(across - middle) > half) return null;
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
 * The deck below someone in the air above the ship, or inside her.
 *
 * @param {number} along - metres from the middle of the ship
 * @param {number} across - metres to the right
 * @param {number} feet - height of the feet above the water
 * @returns {?number} metres above the water, or null beside the ship and below the lowest deck
 */
export function deckBelow(along, across, feet) {
  const heights = SHIP_FLOORS.map((floor) => floor(along, across));
  const below = heights.filter((height) => height !== null && height < feet + SHIP_STEP);
  return below.length ? Math.max(...below) : null;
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
