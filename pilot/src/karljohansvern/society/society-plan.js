/**
 * @file Measures and rooms of Sjømilitære Samfund, the officers' club at Karljohansvern (KARLJOHANSVERN-082).  X
 * runs north along the house and Z runs east, from the crossing of the two roofs. Heights are above the ground
 * floor. The plan is from the map and the aerial photo, and the heights from the laser scan. The side towards the
 * lawn is from a photo from about 1965. Where the walls inside stood is assumed: the sources only name the rooms.
 */

/** Metres east and north, height of the ground floor, and direction of the house. */
export const SOCIETY_PLACE = [2195, 4334.5, 10.85, 1.7576];

/** The height of each floor, and from there to the ceiling. */
export const SOCIETY_STOREYS = [
  { floor: 0, room: 3.95 },
  { floor: 4.3, room: 3.05 },
];

/** Where the outer walls are, to their middle: the long part, and the part across it with the gables. */
export const SOCIETY_BODY = { south: -15.55, north: 16.25, west: -8.05, east: 8.75, top: 8.05 };

/** The part across the house, to the middle of its walls. */
export const SOCIETY_CROSS = { south: -5.85, north: 6.65, west: -9.35, east: 9.35 };

/** The stairs: the two flights, the landing by the east wall, where they start, and the number of steps in each. */
export const SOCIETY_STAIRS = {
  ...{ x0: -5.75, x1: -1.2, wide: 1.4 },
  ...{ foot: 3.94, landing: 7.3, wall: 9.24, steps: 12 },
};

/** The colour of the walls inside, which is assumed. */
export const SOCIETY_WALL_PAINT = '#c9cdb8';

/** Thickness of the outer walls. */
export const SOCIETY_WALL = 0.3;

/** Lower and upper edge of the windows of each storey. */
const SOCIETY_SILLS = [
  [0.72, 2.92],
  [5.22, 6.86],
];

/**
 * A window of two casements.
 *
 * @param {number} storey - 0 or 1
 * @param {number} at - its middle along the wall
 * @param {Object} [more] - other settings
 */
const pane = (storey, at, more = {}) => ({
  ...{ at, width: storey ? 1 : 1.5, kind: 'window', rows: storey ? 2 : 4, columns: storey ? 2 : 4 },
  ...{ y0: SOCIETY_SILLS[storey][0], y1: SOCIETY_SILLS[storey][1] },
  ...more,
});

/**
 * A door inside the house.
 *
 * @param {number} storey - 0 or 1
 * @param {number} at - its middle along the wall
 * @param {number} [width] - metres
 * @param {string} [kind] - `door`, or `shut` for a room that is not built
 */
const leafDoor = (storey, at, width = 0.95, kind = 'door') => ({
  ...{ at, width, kind },
  ...{ y0: SOCIETY_STOREYS[storey].floor, y1: SOCIETY_STOREYS[storey].floor + (storey ? 2.15 : 2.45) },
});

/**
 * The outer walls of a storey.
 *
 * @param {Object} openings - of each wall
 */
function societyShell({ west, west2, west3, east, east2, east3, south, north }) {
  const body = SOCIETY_BODY;
  const cross = SOCIETY_CROSS;
  const along = (at, out, from, to, openings = []) => ({ side: 'l', at, out, from, to, openings });
  const across = (at, out, from, to, openings = []) => ({ side: 'g', at, out, from, to, openings });
  return [
    along(body.west, -1, body.south, cross.south, west),
    along(cross.west, -1, cross.south, cross.north, west2),
    along(body.west, -1, cross.north, body.north, west3),
    along(body.east, 1, body.south, cross.south, east),
    along(cross.east, 1, cross.south, cross.north, east2),
    along(body.east, 1, cross.north, body.north, east3),
    across(body.south, -1, body.west, body.east, south),
    across(body.north, 1, body.west, body.east, north),
    across(cross.south, -1, cross.west, body.west),
    across(cross.north, 1, cross.west, body.west),
    across(cross.south, -1, body.east, cross.east),
    across(cross.north, 1, body.east, cross.east),
  ].map((wall) => ({ ...wall, thickness: SOCIETY_WALL }));
}

/** A window that one cannot look in through, since the room behind it is not built. */
const SHUT_OFF = { isClosed: true };

/** The walls of the two storeys, as open-house.js takes them. */
export const SOCIETY_WALLS = [
  [
    ...societyShell({
      west: [pane(0, -10.9)],
      west2: [
        pane(0, 3.4, { width: 1.7, y0: 0.35 }),
        { at: 0.35, width: 1.5, y0: 0, y1: 2.92, kind: 'door', isGlazed: true, colour: '#e9e6da' },
        pane(0, -2.9, { width: 1.7, y0: 0.35 }),
      ],
      west3: [pane(0, 11.4)],
      east: [pane(0, -14.1)],
      east2: [
        { at: 1.9, width: 1.6, y0: 0, y1: 2.6, kind: 'door', isGlazed: true, colour: '#6a4a34' },
        pane(0, 5, { width: 1.1 }),
      ],
      east3: [pane(0, 9.6, SHUT_OFF), pane(0, 13.2, SHUT_OFF)],
      south: [-5.4, -1.8, 1.8, 5.6].map((at) => pane(0, at)),
      north: [pane(0, -5.6), pane(0, -2.2), pane(0, 3, SHUT_OFF), pane(0, 6.4, SHUT_OFF)],
    }),
    {
      ...{ side: 'g', at: -5.85, from: -9.35, to: 9.35 },
      openings: [leafDoor(0, -4.4, 1.6), leafDoor(0, 1.7, 1.6)],
    },
    {
      ...{ side: 'g', at: 6.65, from: -9.35, to: 9.35 },
      openings: [leafDoor(0, -1.9), leafDoor(0, 5.6, 0.95, 'shut')],
    },
    { side: 'l', at: -0.3, from: -5.85, to: 6.65, openings: [leafDoor(0, 1.9, 1.6)] },
    { side: 'l', at: 0.4, from: 6.65, to: 16.25, openings: [leafDoor(0, 12.6, 0.95, 'shut')] },
  ],
  [
    ...societyShell({
      west: [-13.6, -11, -8.3].map((at) => pane(1, at)),
      west2: [
        pane(1, 5, { width: 1.1 }),
        { at: 0.35, width: 1.5, y0: 4.3, y1: 6.86, kind: 'door', isGlazed: true, colour: '#e9e6da' },
        pane(1, -4.3, { width: 1.1 }),
      ],
      west3: [8.6, 11.3, 14].map((at) => pane(1, at, SHUT_OFF)),
      east: [-13.6, -11, -8.3].map((at) => pane(1, at, SHUT_OFF)),
      // the three windows behind the statue are lower, since they give light to the landing
      east2: [
        ...[-4.9, -3.48, -2.06].map((at) =>
          pane(1, at, { width: 1.25, y0: 4.35, y1: 6.5, rows: 3, columns: 4 }),
        ),
        pane(1, 1.9, { width: 1.1 }),
        pane(1, 5, { width: 1.1 }),
      ],
      east3: [8.6, 11.3, 14].map((at) => pane(1, at, SHUT_OFF)),
      south: [pane(1, -5.4), pane(1, -1), pane(1, 4, SHUT_OFF), pane(1, 6.8, SHUT_OFF)],
      north: [-5.6, -1.6, 3, 6.4].map((at) => pane(1, at, SHUT_OFF)),
    }),
    {
      ...{ side: 'g', at: -5.85, from: -9.35, to: 9.35 },
      openings: [leafDoor(1, 1), leafDoor(1, 3.4, 0.9, 'shut')],
    },
    {
      ...{ side: 'g', at: 6.65, from: -9.35, to: 9.35 },
      openings: [leafDoor(1, 1.4, 0.9, 'shut'), leafDoor(1, 6.2, 0.9, 'shut')],
    },
    { side: 'l', at: -0.3, from: -5.85, to: 6.65, openings: [leafDoor(1, 1.9, 1.6)] },
    { side: 'l', at: 2, from: -15.55, to: -5.85 },
  ],
];
