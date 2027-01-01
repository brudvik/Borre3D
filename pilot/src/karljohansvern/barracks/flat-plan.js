/**
 * @file The plan of the flat in barracks C that the visitor can enter, with its stairs and a part of the loft.
 *
 * Borreminne 2016, pp. 46–50 tells of it: the door from the yard, two flats on each floor, a living room, a kitchen
 * with windows to the yard, a bedroom of its own far in on the loft, and a closet off the stairs.
 * Where the walls stood, and how wide the rooms were, is assumed. X and Z are as in barracks-plan.js, and the heights
 * are above the ground.
 */

/** The heights of the door, the ground floor, the first floor and the loft. */
export const FLAT_LEVELS = { door: 0.05, ground: 0.9, upper: 4.45, loft: 7.65 };

/** The hall with the stairs: its walls along X, the wall behind the landing, and the wall to the yard. */
export const FLAT_HALL = { west: 18.9, east: 22.5, back: 1, yard: -4.64 };

/** The flat on the first floor: the wall between the kitchen and the living room, and the far end. */
export const FLAT_ROOMS = { middle: 24.6, end: 29.2 };

/** The bedroom on the loft. Its wall towards the yard is low, and above it the ceiling follows the roof. */
export const LOFT_ROOM = { west: 24.6, east: 28.4, low: -2.7, slope: -1.85, back: 0.98, ceiling: 2.2 };

/** The part of the loft that is open: between a fire wall and the end of the house. */
export const OPEN_LOFT = { west: 16.2, east: 31.5, yard: -4.5, street: 7.3 };

/** The two turns of the stairs: where the flights begin, the depth of a step, the floors, and the steps in a flight. */
export const FLAT_STAIRS = [
  { foot: -2.55, landing: -0.15, steps: 10, low: FLAT_LEVELS.ground, high: FLAT_LEVELS.upper },
  { foot: -2, landing: -0.15, steps: 9, low: FLAT_LEVELS.upper, high: FLAT_LEVELS.loft },
];

/** The flights: X of both sides of the one that goes up towards the landing, and of the one that goes on. */
export const FLAT_FLIGHTS = [
  [18.98, 20.28],
  [21.12, 22.42],
];

/** Dark green oil paint below, and light walls above. */
const WALLPAPER = { living: '#cdbf9a', kitchen: '#dfe0cf', hall: '#dcd8c6', bedroom: '#c9d2cf' };

/** Thickness of the outer wall, which is of brick. */
const BRICK_THICK = 0.4;

/** A door in a wall. */
const way = (at, floor, more = {}) => ({
  ...{ at, width: 0.88, y0: floor, y1: floor + 2.05, kind: 'door' },
  ...more,
});

/** The windows of the flat, as in the front. */
export const HOME_WINDOWS = [23.3, 25.63, 27.96].map((at) => ({
  ...{ at, width: 1.05, y0: 5.15, y1: 6.7, kind: 'window' },
  look: { columns: 4, crossBars: 4 },
}));

/** The holes in the front of the wing: the door, and the window of the closet. */
export const WING_OPENINGS = [
  { at: 20, width: 0.9, y0: FLAT_LEVELS.door, y1: 2.12, kind: 'door', colour: '#4a3527' },
  { at: 21.9, width: 0.6, y0: 5.05, y1: 5.75, kind: 'window', look: { columns: 2, crossBars: 0 } },
];

/** The way from the door to the hall, where the yard wall is open. */
export const WING_ARCH = { at: 20, width: 2, y0: FLAT_LEVELS.door, y1: 3.2, kind: 'gap' };

/** The door from the hall to the closet. */
const CLOSET_DOOR = way(21.72, FLAT_LEVELS.upper, { width: 0.75 });

/** What is cut out of the wall to the yard. */
export const YARD_HOLES = [WING_ARCH, CLOSET_DOOR, ...HOME_WINDOWS];

/** The walls of the three storeys. */
export const FLAT_WALLS = {
  ground: [
    {
      ...{ side: 'l', at: -6.59, from: 19, to: 21, out: -1, bottom: FLAT_LEVELS.door },
      openings: [WING_OPENINGS[0]],
    },
    ...[18.96, 21.04].map((at) => ({
      ...{ side: 'g', at, from: -6.5, to: -4.84, bottom: FLAT_LEVELS.door, thickness: 0.1 },
    })),
    {
      ...{ side: 'l', at: FLAT_HALL.yard, from: FLAT_HALL.west, to: FLAT_HALL.east, out: -1 },
      ...{ bottom: FLAT_LEVELS.door, thickness: BRICK_THICK, openings: [WING_ARCH] },
    },
    ...[FLAT_HALL.west, FLAT_HALL.east].map((at) => ({
      ...{ side: 'g', at, from: -4.45, to: FLAT_HALL.back },
      openings: [way(-3.6, FLAT_LEVELS.ground, { kind: 'shut' })],
    })),
    { side: 'l', at: FLAT_HALL.back, from: FLAT_HALL.west, to: FLAT_HALL.east },
  ],
  upper: [
    {
      ...{ side: 'l', at: FLAT_HALL.yard, from: FLAT_HALL.west, to: FLAT_HALL.east, out: -1 },
      ...{ thickness: BRICK_THICK, openings: [CLOSET_DOOR] },
    },
    {
      ...{ side: 'l', at: FLAT_HALL.yard, from: FLAT_HALL.east, to: FLAT_ROOMS.middle, out: -1 },
      ...{ thickness: BRICK_THICK, colour: WALLPAPER.kitchen, openings: [HOME_WINDOWS[0]] },
    },
    {
      ...{ side: 'l', at: FLAT_HALL.yard, from: FLAT_ROOMS.middle, to: FLAT_ROOMS.end, out: -1 },
      ...{ thickness: BRICK_THICK, dado: 0, colour: WALLPAPER.living, openings: HOME_WINDOWS.slice(1) },
    },
    {
      ...{ side: 'g', at: FLAT_HALL.west, from: -4.45, to: FLAT_HALL.back },
      openings: [way(-3.6, FLAT_LEVELS.upper, { kind: 'shut' })],
    },
    {
      ...{ side: 'g', at: FLAT_HALL.east, from: -4.45, to: FLAT_HALL.back },
      openings: [way(-3.6, FLAT_LEVELS.upper, { hinge: 1 })],
    },
    {
      ...{
        side: 'g',
        at: FLAT_ROOMS.middle,
        from: -4.45,
        to: FLAT_HALL.back,
        dado: 0,
        colour: WALLPAPER.living,
      },
      openings: [way(-3.6, FLAT_LEVELS.upper, { hinge: 1 })],
    },
    {
      ...{
        side: 'g',
        at: FLAT_ROOMS.end,
        from: -4.45,
        to: FLAT_HALL.back,
        dado: 0,
        colour: WALLPAPER.living,
      },
    },
    { side: 'l', at: FLAT_HALL.back, from: FLAT_HALL.west, to: FLAT_ROOMS.middle },
    {
      ...{ side: 'l', at: FLAT_HALL.back, from: FLAT_ROOMS.middle, to: FLAT_ROOMS.end, dado: 0 },
      colour: WALLPAPER.living,
    },
    // the closet in the wing. The roof is low over it, so its ceiling is made by itself
    {
      ...{ side: 'l', at: -6.59, from: 20.95, to: 22.8, out: -1, top: 6.05, dado: 0 },
      openings: [WING_OPENINGS[1]],
    },
    ...[20.95, 22.8].map((at) => ({
      ...{ side: 'g', at, from: -6.5, to: -4.84, top: 6.05, thickness: 0.1, dado: 0 },
    })),
  ],
  loft: [
    {
      side: 'l',
      at: LOFT_ROOM.back,
      from: LOFT_ROOM.west,
      to: LOFT_ROOM.east,
      dado: 0,
      colour: WALLPAPER.bedroom,
    },
    {
      ...{ side: 'l', at: LOFT_ROOM.low, from: LOFT_ROOM.west, to: LOFT_ROOM.east, dado: 0 },
      ...{ colour: WALLPAPER.bedroom, top: FLAT_LEVELS.loft + 1.45 },
    },
    {
      ...{ side: 'g', at: LOFT_ROOM.west, from: LOFT_ROOM.slope, to: LOFT_ROOM.back, dado: 0 },
      colour: WALLPAPER.bedroom,
      openings: [way(-0.9, FLAT_LEVELS.loft, { width: 0.8, y1: FLAT_LEVELS.loft + 1.95 })],
    },
    {
      ...{ side: 'g', at: LOFT_ROOM.east, from: LOFT_ROOM.slope, to: LOFT_ROOM.back, dado: 0 },
      colour: WALLPAPER.bedroom,
    },
  ],
};
