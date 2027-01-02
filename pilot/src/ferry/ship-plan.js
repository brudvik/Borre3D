/**
 * @file The measurements of MF Bastø I, built in 1956: 64.2 metres long and 13.3 metres wide, and of her sister.
 *
 * X runs from the middle of the ship towards the end with the bridge, Z to the right, and heights are above the water.
 * Length and width are from the register of ships. The heights of the decks are those of her sister in Moss Dagblad,
 * 3 June 1961. Windows, funnels, bridge and masts were measured from them in a photo in colour, taken at an angle, from
 * 1964 or 1965 (Normann). The rooms inside follow what the newspapers told and showed; see docs/SOURCES-FERRY.md.
 */

import { SHOWN_DAY, stoodOn } from '../core/period.js';

/** Heights of the floors in metres above the water: for cars, for passengers, and the open deck on top. */
export const DECKS = { car: 2.1, passengers: 6.5, upper: 9.3, bridge: 12 };

/** Half the length and half the width of the hull in metres. */
export const HULL_HALF = { length: 32.1, beam: 6.65 };

/** The top of the hull at both ends, where people stand behind it. */
export const BULWARK = 7.55;

/** The staff for the flag at the stern: metres along the ship, and the height of its middle. */
export const FLAGSTAFF = [0.5 - HULL_HALF.length, BULWARK + 2];

/** Heights of the windows of the saloons above the passenger deck. */
export const SALOON_PANE = { low: 0.92, high: 2 };

/** The windows sit two and two: metres from pair to pair, between the middles of the two, and the width of one. */
export const WINDOW_PAIR = { pitch: 2.6, apart: 1.02, wide: 0.58 };

/**
 * Middles of the pairs of windows in a wall.
 *
 * @param {number} from - start along the ship
 * @param {number} to - end along the ship
 * @returns {number[]} places along the ship
 */
export function windowPairs(from, to) {
  const count = Math.floor((to - from) / WINDOW_PAIR.pitch);
  return Array.from({ length: count }, (_, i) => (from + to) / 2 + (i - (count - 1) / 2) * WINDOW_PAIR.pitch);
}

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
  const parts = [
    { long, high: SALOON_PANE.low, middle, low: 0 },
    { long, high: high - SALOON_PANE.high, middle, low: SALOON_PANE.high },
  ];
  const { apart, wide } = WINDOW_PAIR;
  let start = from;
  const fill = (end) =>
    parts.push({ long: end - start, high: pane, middle: (start + end) / 2, low: SALOON_PANE.low });
  for (const X of windowPairs(from, to).flatMap((pair) => [pair - apart / 2, pair + apart / 2])) {
    fill(X - wide / 2);
    start = X + wide / 2;
  }
  fill(to);
  return parts;
}

/** Half the width of the openings in both ends, and their height above the car deck. */
export const PORT = { half: 2.75, high: 4.02 };

/** The closed parts of the passenger deck, and the part in the middle that is open to the sides. */
export const SHIP_ROOMS = { aft: [-20.5, -4], hall: [-4, 4], fore: [4, 20.5] };

/** The gates in the bulwark on the left side of the hall, where people go on land: from and to along the ship. */
export const SHIP_GATES = [
  [-3.86, -1.2],
  [1.2, 3.86],
];

/** The walls around the stairs from the car deck. A newspaper of 1956 says that they were on the left side. */
export const CASING = { from: -13.4, to: -4.2, inner: -4.6, outer: -6.2 };

/** The stairs. They rise from `from` to `to` along the ship. */
export const STAIRS = [
  { from: -13, to: -4.2, low: DECKS.car, high: DECKS.passengers, middle: -5.4, half: 0.62 },
  { from: -25.6, to: -21.4, low: DECKS.passengers, high: DECKS.upper, middle: -3.3, half: 0.55 },
  { from: -25.6, to: -21.4, low: DECKS.passengers, high: DECKS.upper, middle: 3.3, half: 0.55 },
];

/** The house on the open deck with the bridge in its fore end, from `wheelhouse` on. */
export const BRIDGE = { from: 6.2, to: 15, half: 2.9, wheelhouse: 11.9 };

/** The tables by the windows, on the left side and on the right: along the ship, and across it. */
export const WINDOW_TABLES = {
  left: [-18.75, -16.15, 5.75, 8.35, 10.95, 13.55, 16.15, 18.75],
  right: [-18.75, -16.15, -13.55, -10.95, -8.35, -5.75, 8.35, 10.95, 13.55, 16.15, 18.75],
  middle: 5.68,
  half: 0.66,
};

/** The sofas that stand back to back along the ship, on the left side and on the right. */
export const SOFAS = {
  left: [
    [-18.4, -14.7],
    [6.6, 11],
    [12.6, 17],
  ],
  right: [
    [-18.4, -13.8],
    [-12, -7.4],
    [6.6, 11],
    [12.6, 17],
  ],
  middle: 2.95,
  half: 0.7,
};

/** The small tables in front of the sofas in the middle, on the left side and on the right, which has chairs too. */
export const SOFA_TABLES = {
  left: [-17.3, -15.8, 7.7, 9.9, 13.7, 15.9],
  right: [-17.3, -14.9, -10.9, -8.5, 7.7, 9.9, 13.7, 15.9],
  middle: 1.72,
  half: 0.29,
};

/** The thick pillars with a mirror, along the ship and across it. */
export const PILLARS = {
  places: [
    [-12.9, 2.95],
    [11.8, -2.95],
    [11.8, 2.95],
  ],
  half: 0.34,
};

/** The cafeteria in the aft saloon: the counter, the wall behind it with a hatch, and the back of the kitchen. */
export const COUNTER = { from: -12.7, to: -5.7, front: -2.6, wall: -3.9, back: -4.56, hatch: [-11.2, -7.2] };

/** The kiosk in the corner of the fore saloon: from the wall to the counter, and its side towards the middle. */
export const KIOSK = { from: 4.06, front: 5.85, inner: 3.95 };

/**
 * The funnels, one on each side: middles along the ship and across it, and half their length and width. The older ship
 * had only one, in the middle.
 */
export const FUNNELS = {
  pair: [
    [-4.1, 4.9],
    [-4.1, -4.9],
  ],
  single: [[-2.2, 0]],
  half: [1.8, 1.1],
  high: 4.1,
};

/** The shaft from the engines up to the right funnel. */
export const FUNNEL_SHAFT = { from: -3.94, to: -1.7, inner: 4.6, outer: 6.2 };

/** The white house at the aft end of the open deck, with the other wheelhouse. */
export const AFT_HOUSE = { from: -20.2, to: -13, half: 2.2, high: 2.35 };

/** The benches on the open deck, two back to back: along the ship. */
export const SUN_BENCHES = [-10.8, -7.9, -5, -2.1, 0.8, 3.7, 17, 19.4];

/** The bench of the same kind in the hall, along the ship and across it. */
export const HALL_BENCH = [0.1, 2.4];

/** The stacks of rafts on the open deck, along the ship and across it. */
export const RAFTS = [
  [-9.6, -4.8],
  [-9.6, 4.8],
  [-12, 4.8],
  [3.4, -4.8],
  [3.4, 4.8],
];

/** Where both sides of the open deck are closed with plates: from and to along the ship. */
export const DECK_PLATES = [
  [-21.4, -16.8],
  [-7, 0.25],
  [10.9, 20.9],
];

/** Middle and half the length and width of the lifeboats. */
export const LIFEBOATS = { along: 23.9, across: 5, half: [3.2, 0.95] };

/**
 * All ships that sailed in the years of the model. `scale` is the size of the ship along and across, compared with
 * Bastø I. The new Bastø II of 1961 was built as her sister, and took over from the one of 1939.
 */
const BASTO_SHIPS = [
  { name: 'BASTØ I', label: 'Bastø I', from: '1956', scale: [1, 1], funnels: 2, varnished: false },
  {
    name: 'BASTØ II',
    label: 'Bastø II',
    to: '1961',
    scale: [54.82 / 64.22, 0.8],
    funnels: 1,
    varnished: true,
  },
  { name: 'BASTØ II', label: 'Bastø II', from: '1961', scale: [1, 1], funnels: 2, varnished: false },
];

/** The two ships that sail on the day the model shows. */
export const SHIPS = BASTO_SHIPS.filter((ship) => stoodOn(ship, SHOWN_DAY));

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
  return 4.3 + (BULWARK - 4.3) * (1 - Math.sqrt(1 - u * u));
}
