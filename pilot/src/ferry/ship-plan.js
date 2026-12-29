/**
 * @file The measurements of MF Bastø I, built in 1956: 64.2 metres long and 13.3 metres wide, and of her older sister.
 *
 * X runs from the middle of the ship towards the end with the bridge, Z to the right, and heights are above the water.
 * Length and width are from the register of ships. Heights, funnels and masts were measured in photos from 1964 and
 * 1965 (Normann). The rooms inside are assumed.
 */

/** Heights of the floors in metres above the water: for cars, for passengers, and the open deck on top. */
export const DECKS = { car: 2.1, passengers: 8.2, upper: 11, bridge: 13.4 };

/** Half the length and half the width of the hull in metres. */
export const HULL_HALF = { length: 32.1, beam: 6.65 };

/** The top of the hull at both ends, where people stand behind it. */
export const BULWARK = 9.25;

/** Heights of the windows of the saloons above the passenger deck. */
export const SALOON_PANE = { low: 0.95, high: 1.95 };

/**
 * The parts of a wall with a row of windows: below them, above them and between them.
 *
 * @param {number} from - start along the ship
 * @param {number} to - end along the ship
 * @param {number} high - height of the wall
 * @returns {Array<{long: number, high: number, middle: number, low: number}>} low is above the passenger deck
 */
export function windowWallParts(from, to, high) {
  const [long, middle] = [to - from, (from + to) / 2];
  const pane = SALOON_PANE.high - SALOON_PANE.low;
  const count = Math.round(long / 1.55);
  const parts = [
    { long, high: SALOON_PANE.low, middle, low: 0 },
    { long, high: high - SALOON_PANE.high, middle, low: SALOON_PANE.high },
  ];
  for (let i = 0; i <= count; i++) {
    const inwards = i == 0 ? 0.16 : i == count ? -0.16 : 0;
    const place = from + (i * long) / count + inwards;
    parts.push({ long: inwards ? 0.32 : 0.62, high: pane, middle: place, low: SALOON_PANE.low });
  }
  return parts;
}

/** Half the width of the openings in both ends, and their height above the car deck. */
export const PORT = { half: 2.75, high: 4.9 };

/** The closed parts of the passenger deck, and the part in the middle that is open to the sides. */
export const SHIP_ROOMS = { aft: [-20.5, -4], hall: [-4, 4], fore: [4, 20.5] };

/** The gates in the bulwark on the left side of the hall, where people go on land: from and to along the ship. */
export const SHIP_GATES = [
  [-3.86, -1.2],
  [1.2, 3.86],
];

/** The walls around the stairs from the car deck. */
export const CASING = { from: -12.4, to: -3.2, inner: 4.6, outer: 6.2 };

/** The stairs. They rise from `from` to `to` along the ship. */
export const STAIRS = [
  { from: -12, to: -3.2, low: DECKS.car, high: DECKS.passengers, middle: 5.4, half: 0.62 },
  { from: -25.6, to: -21.4, low: DECKS.passengers, high: DECKS.upper, middle: -3.3, half: 0.55 },
  { from: -25.6, to: -21.4, low: DECKS.passengers, high: DECKS.upper, middle: 3.3, half: 0.55 },
];

/** The house under the bridge, and the wheelhouse on top of it. */
export const BRIDGE = { from: 6.6, to: 14, half: 3.4, wheelhouse: [7.4, 13.2] };

/** Places of the tables along the ship, on the left side and on the right. */
export const TABLES = {
  left: [-18.2, -14.9, -11.6, -8.3, 6.6, 9.9, 13.2, 16.5],
  right: [-18.2, -14.9, 6.6, 9.9, 13.2, 16.5],
};

/** Half the length of a table with its two benches, and how near the middle of the ship they reach. */
export const TABLE_GROUP = { half: 1.35, inner: 3.1 };

/** The counter where coffee is sold, in the aft saloon: along and across the ship. */
export const COUNTER = { from: -11.4, to: -5.6, front: 3, back: 4.5 };

/** Middles of the funnels along the ship, and half their length and width. */
export const FUNNELS = { places: [0.4, -7.9], half: [1.75, 1.15] };

/** Middle and half the length and width of the lifeboats. */
export const LIFEBOATS = { along: 23.9, across: 5, half: [3.2, 0.95] };

/**
 * The two ships that sailed. `scale` is the size of the ship along and across, compared with Bastø I.
 */
export const SHIPS = [
  { name: 'BASTØ I', label: 'Bastø I', scale: [1, 1], funnels: 2, varnished: false },
  { name: 'BASTØ II', label: 'Bastø II', scale: [54.82 / 64.22, 0.8], funnels: 1, varnished: true },
];

/**
 * Half the width of the hull at a place.
 *
 * @param {number} along - metres from the middle of the ship
 * @param {number} height - metres above the water
 */
export function halfBeamAt(along, height) {
  // sharp at the water, and blunt above it
  const u = Math.max(0, Math.min(1, (height + 0.6) / 3.2));
  const above = u * u * (3 - 2 * u);
  const [start, end, share] = [11 + 7 * above, 30.7 + 1.4 * above, 1 - 0.084 * above];
  const t = Math.min(1, (Math.max(0, Math.abs(along) - start) / (end - start)) * share);
  return HULL_HALF.beam * Math.sqrt(Math.max(0, 1 - t ** 2.4));
}

/**
 * The lower edge of the white paint: level along the middle, and curved up at both ends.
 *
 * @param {number} along - metres from the middle of the ship
 */
export function whiteEdge(along) {
  const u = Math.max(0, Math.min(1, (Math.abs(along) - 19) / 7.4));
  return 5.2 + (BULWARK - 5.2) * (1 - Math.sqrt(1 - u * u));
}
