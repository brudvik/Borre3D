/**
 * @file Measures and rooms of the main house at Semb hovedgård, SEMB-001, drawn by the architect Herman Backer after
 * the fire in 1908.
 *
 * X runs north along the house and Z runs east, out of the front, from the middle of the house. Heights are above the
 * ground floor. The roof and the porch are measured in the laser scan, and the windows on the photos from Sam Eyde's
 * time at Nasjonalbiblioteket and on Widerøe's photos of 1950 and 1956.
 *
 * Where the walls inside stood is not known. The two chimneys tell where the fireplaces were, and the axis from the
 * front door through the house to the park is told of; the rest is worked out from the windows.
 */

/** Metres east and north, height of the ground floor, and direction of the house. */
export const MANOR_PLACE = [-454.5, 1888, 25.95, 1.423];

/** Heights of the two floors, and from there to the ceiling. */
export const MANOR_FLOORS = [0, 3.42];

/** From a floor to the ceiling. */
export const MANOR_ROOM_HEIGHT = 3.08;

/** The outside of the walls. */
export const MANOR_BODY = { x: 10.95, z: 7.9, top: 6.66 };

/** Where the way from the front door through the house lies. */
export const MANOR_AXIS = -0.8;

/** The porch towards the park: half its width, the front of it, and its floor. */
export const PARK_PORCH = { half: 4.1, front: -10.9, floor: -0.3, top: 3.28 };

/** The porch around the front door: half its width, and how far out it reaches. */
export const MANOR_PORTAL = { half: 2.3, front: 9.75, top: 3.3 };

/** The stairs: the open side and the wall, the foot, the top, and where the hole in the floor above ends. */
export const MANOR_STAIRS = { x0: 3, x1: 4.13, foot: 6.6, top: 1.5, hole: 5, steps: 20 };

/** Middle of the outer walls, and how thick they are. */
const [WALL_X, WALL_Z, WALL_THICK] = [10.8, 7.75, 0.3];

/** Lower and upper edge of the windows on the two floors. */
const [LOW_WINDOW, HIGH_WINDOW] = [
  [0.8, 2.8],
  [4.46, 6.38],
];

/**
 * A window.
 *
 * @param {number} at - its middle along the wall
 * @param {number} width - metres
 * @param {number[]} heights - lower and upper edge
 * @param {Object} [more] - other settings
 */
const manorWindow = (at, width, [y0, y1], more = {}) => ({ at, width, y0, y1, kind: 'window', ...more });

/**
 * A door inside the house.
 *
 * @param {number} at - its middle along the wall
 * @param {number} floor - the storey
 * @param {number} [width] - metres
 * @param {Object} [more] - other settings
 */
const manorDoor = (at, floor, width = 0.88, more = {}) => ({
  ...{ at, width, y0: MANOR_FLOORS[floor], y1: MANOR_FLOORS[floor] + 2.15, kind: 'door' },
  ...more,
});

/**
 * The outer walls of a storey.
 *
 * @param {Object[][]} openings - of the front, the side towards the park, the south and the north
 */
const outerWalls = ([front, park, south, north]) => [
  { side: 'l', at: WALL_Z, out: 1, from: -WALL_X, to: WALL_X, thickness: WALL_THICK, openings: front },
  { side: 'l', at: -WALL_Z, out: -1, from: -WALL_X, to: WALL_X, thickness: WALL_THICK, openings: park },
  { side: 'g', at: -WALL_X, out: -1, from: -WALL_Z, to: WALL_Z, thickness: WALL_THICK, openings: south },
  { side: 'g', at: WALL_X, out: 1, from: -WALL_Z, to: WALL_Z, thickness: WALL_THICK, openings: north },
];

/** The walls of the ground floor and of the first floor, as open-house.js takes them. */
export const MANOR_WALLS = [
  [
    ...outerWalls([
      [
        manorWindow(-10, 0.8, [1.9, 2.72], { isClosed: true, panes: [3, 2] }),
        manorWindow(-7.3, 1.66, LOW_WINDOW, { isTriple: true }),
        manorWindow(-4.6, 0.94, LOW_WINDOW),
        { at: MANOR_AXIS, width: 1.55, y0: 0, y1: 2.32, kind: 'door', isFront: true },
        manorWindow(2.96, 0.94, LOW_WINDOW),
        manorWindow(7.35, 1.6, LOW_WINDOW),
      ],
      [
        manorWindow(-9.2, 1.1, LOW_WINDOW),
        manorWindow(-6.5, 1.1, LOW_WINDOW),
        manorWindow(-3.1, 1.25, [0.3, 2.75]),
        { at: MANOR_AXIS, width: 1.5, y0: 0, y1: 2.75, kind: 'door', isGlazed: true, colour: '#d8d3c4' },
        manorWindow(1.5, 1.25, [0.3, 2.75]),
        manorWindow(5.2, 0.75, LOW_WINDOW),
        manorWindow(6.9, 1.5, LOW_WINDOW),
        manorWindow(8.6, 0.75, LOW_WINDOW),
      ],
      [
        manorWindow(-5, 1.4, LOW_WINDOW),
        manorWindow(-0.7, 0.95, LOW_WINDOW),
        manorWindow(2, 0.95, LOW_WINDOW),
      ],
      [manorWindow(-4.4, 1.1, LOW_WINDOW), { ...manorDoor(5.7, 0), kind: 'shut' }],
    ]),
    { side: 'g', at: -4.3, from: -WALL_Z, to: 0.3, openings: [manorDoor(-6.4, 0, 0.95)] },
    {
      ...{ side: 'l', at: 0.3, from: -WALL_X, to: 4.2 },
      openings: [manorDoor(-7.4, 0), manorDoor(MANOR_AXIS, 0, 1.5, { isGlazed: true })],
    },
    {
      ...{ side: 'g', at: 4.2, from: -WALL_Z, to: WALL_Z },
      openings: [manorDoor(-3.7, 0, 1.5), manorDoor(7.1, 0, 0.82)],
    },
    { side: 'l', at: 1.3, from: 4.2, to: WALL_X, openings: [manorDoor(8.6, 0)] },
    { side: 'g', at: -5.7, from: 0.3, to: WALL_Z, openings: [manorDoor(2.2, 0)] },
    { side: 'l', at: 4, from: -5.7, to: -3.1 },
    { side: 'g', at: -3.1, from: 4, to: WALL_Z, openings: [manorDoor(5.6, 0, 0.82)] },
    { side: 'l', at: 5.2, from: -WALL_X, to: -9.1 },
    { side: 'g', at: -9.1, from: 5.2, to: WALL_Z, openings: [manorDoor(6.4, 0, 0.75)] },
  ],
  [
    ...outerWalls([
      [
        manorWindow(-7.3, 1.55, HIGH_WINDOW),
        manorWindow(-4.6, 0.94, HIGH_WINDOW),
        manorWindow(-3.1, 0.94, HIGH_WINDOW),
        { at: MANOR_AXIS, width: 1.36, y0: 3.42, y1: 6.05, kind: 'door', isGlazed: true, colour: '#d8d3c4' },
        ...[1.5, 2.96, 5.9, 7.4, 8.85].map((at) => manorWindow(at, 0.94, HIGH_WINDOW)),
      ],
      [
        manorWindow(-7.8, 1.6, HIGH_WINDOW),
        manorWindow(-3.1, 1.2, HIGH_WINDOW),
        { at: MANOR_AXIS, width: 1.36, y0: 3.42, y1: 6.05, kind: 'door', isGlazed: true, colour: '#d8d3c4' },
        manorWindow(1.5, 1.2, HIGH_WINDOW),
        manorWindow(6.3, 1.6, HIGH_WINDOW),
      ],
      [
        manorWindow(-5, 1.1, HIGH_WINDOW),
        manorWindow(-0.7, 0.95, HIGH_WINDOW),
        manorWindow(4.1, 0.95, HIGH_WINDOW),
      ],
      [manorWindow(-4.8, 0.95, HIGH_WINDOW), manorWindow(4.6, 0.95, HIGH_WINDOW)],
    ]),
    {
      ...{ side: 'l', at: 0.3, from: -WALL_X, to: 4.2 },
      openings: [manorDoor(-7.4, 1), manorDoor(MANOR_AXIS, 1)],
    },
    { side: 'g', at: -3.85, from: 0.3, to: WALL_Z, openings: [manorDoor(2.6, 1)] },
    { side: 'g', at: -4.3, from: -WALL_Z, to: 0.3, openings: [manorDoor(-6.4, 1)] },
    {
      ...{ side: 'g', at: 4.2, from: -WALL_Z, to: WALL_Z },
      openings: [manorDoor(0.86, 1, 0.76), manorDoor(6.4, 1)],
    },
    { side: 'l', at: 1.3, from: 4.2, to: WALL_X },
    { side: 'g', at: 8, from: -WALL_Z, to: 1.3, openings: [manorDoor(-1.4, 1, 0.8)] },
  ],
];
