/**
 * @file The walls of the school of the navy: where they stand, and the windows in them.
 *
 * X runs to the east and Z to the south, in metres from a point inside the house. The places are from the aerial photo
 * of 1964 and the heights from the laser model. The windows are from two photos: Widerøe 1967 and Jensens 2008.
 */
import { paint } from '../../core/materials.js';

/** The point that everything is measured from. */
export const SCHOOL_AT = [2155, 4985];

/** The tall windows in the south part: lower edge, where the arch starts, top, and rows of panes. */
const TALL_PANES = [
  [1.35, 3.45, 3.7, 3],
  [5.35, 7.45, 7.7, 3],
];

/** The windows in the lower part to the west. */
const WESTERN = [
  [1.2, 3, 3.2, 3],
  [4.75, 6.25, 6.45, 3],
];

/** The windows in the northern wing. */
const NORTHERN = [
  [1.3, 3.2, 3.4, 4],
  [5.2, 7.2, 7.4, 4],
];

/** The windows in the part between the wings, which was raised about 1950. */
const BETWEEN = [
  [1.3, 3.3, 3.42, 4],
  [5, 7.1, 7.22, 4],
];

/** Some windows side by side on every floor. */
const windowRow = (places, floors, half = 0.62, columns = 2) =>
  floors.flatMap(([low, spring, top, rows]) =>
    places.map((at) => ({ at, half, low, spring, top, rows, columns, deep: 0.16, isPlain: true })),
  );

/** Places with the same distance between them. */
const evenly = (from, to, count) =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));

/**
 * The walls. `from` and `to` are corners, with the outside on the right. `high` is the eaves, and `gable` the height of
 * a point in the middle. `bands` are the heights of the courses of brick that stand out.
 */
export const NAVY_SCHOOL_WALLS = [
  // the front to the south, from the west
  {
    from: [-25, 20.7],
    to: [-10.7, 20.7],
    high: 7.6,
    windows: windowRow([2, 5.2, 8.6, 11.9], WESTERN),
    bands: [4.1, 7.1],
  },
  {
    ...{ from: [-10.7, 22.7], to: [0.1, 22.7], high: 8.6, gable: 11.7, bands: [4.5, 8.3] },
    windows: windowRow(evenly(1.7, 9.1, 4), TALL_PANES, 0.55),
  },
  { from: [0.1, 22.7], to: [0.1, 20.7], high: 8.6, windows: [], bands: [4.5] },
  { from: [-10.7, 20.7], to: [-10.7, 22.7], high: 8.6, windows: [], bands: [4.5] },
  {
    from: [0.1, 20.7],
    to: [5.9, 20.7],
    high: 9,
    windows: windowRow([1.5, 4.1], TALL_PANES),
    bands: [4.5, 8.4],
  },
  {
    ...{ from: [5.9, 21.1], to: [14.4, 21.1], high: 9, gable: 11.9, bands: [4.5, 8.5] },
    windows: windowRow([1.7, 4.25, 6.8], TALL_PANES),
  },
  {
    from: [14.4, 20.7],
    to: [23, 20.7],
    high: 9,
    windows: windowRow([2, 5.3], TALL_PANES),
    bands: [4.5, 8.4],
  },
  // the end to the east, with the door and the relief
  {
    ...{ from: [23, 20.7], to: [23, 9], high: 9, bands: [4.5, 8.4] },
    windows: [
      ...windowRow([2.5, 9.2], TALL_PANES, 0.66),
      { at: 5.85, half: 0.6, low: 0.9, spring: 3.1, top: 3.1, kind: 'bare', deep: 0.3 },
      { at: 5.85, half: 0.72, low: 5.35, spring: 7.5, top: 7.8, kind: 'niche', deep: 0.08, isRelief: true },
    ],
  },
  { from: [23, 9], to: [19.5, 9], high: 9, windows: [], bands: [4.5] },
  // the part between, and the northern wing
  {
    ...{ from: [19.5, 9], to: [19.5, -8.5], high: 8.7, bands: [4.3] },
    windows: windowRow([2.2, 3.6, 8, 9.4, 13.8, 15.2], BETWEEN, 0.58),
  },
  {
    from: [19.5, -8.5],
    to: [23.5, -8.5],
    high: 9.2,
    windows: windowRow([2], [NORTHERN[1]], 0.62),
    bands: [4.4],
  },
  {
    from: [23.5, -8.5],
    to: [23.5, -24.5],
    high: 9.2,
    windows: windowRow(evenly(1.6, 14.4, 6), NORTHERN),
    bands: [4.4, 8.4],
  },
  {
    from: [23.5, -24.5],
    to: [-3.5, -24.5],
    high: 9.2,
    windows: windowRow(evenly(1.8, 25.2, 9), NORTHERN),
    bands: [4.4, 8.4],
  },
  {
    from: [-3.5, -24.5],
    to: [-3.5, -8.5],
    high: 9.2,
    windows: windowRow([2, 5, 8, 11], NORTHERN),
    bands: [4.4, 8.4],
  },
  // the yard to the west
  { from: [-3.5, -8.5], to: [-1.5, -8.5], high: 9.2, windows: [], bands: [] },
  {
    from: [-1.5, -8.5],
    to: [-1.5, 9],
    high: 9,
    windows: windowRow(evenly(6, 15.5, 4), TALL_PANES),
    bands: [4.5],
  },
  { from: [-1.5, 9], to: [-10.7, 9], high: 9, windows: windowRow([2.2, 5, 7.6], TALL_PANES), bands: [4.5] },
  {
    from: [-10.7, 11.5],
    to: [-25, 11.5],
    high: 7.6,
    windows: windowRow([2.4, 5.6, 8.8, 12], WESTERN),
    bands: [4.1],
  },
  {
    from: [-25, 11.5],
    to: [-25, 20.7],
    high: 7.6,
    gable: 10.4,
    windows: windowRow([2.5, 6.7], WESTERN),
    bands: [4.1],
  },
  // the low house in the yard, where the supervisor lived
  {
    from: [-19.5, -3.5],
    to: [-3.5, -3.5],
    high: 4.9,
    windows: windowRow([2.5, 6, 9.5, 13], [[1.1, 2.7, 2.85, 3]]),
    bands: [],
  },
  {
    from: [-3.5, -11.5],
    to: [-19.5, -11.5],
    high: 4.9,
    windows: windowRow([3, 8, 13], [[1.1, 2.7, 2.85, 3]]),
    bands: [],
  },
  {
    from: [-19.5, -11.5],
    to: [-19.5, -3.5],
    high: 4.9,
    gable: 7.5,
    windows: windowRow([2.4, 5.6], [[1.1, 2.7, 2.85, 3]]),
    bands: [],
  },
];

/**
 * The roofs. `x` and `z` are the edges of the walls, `high` the eaves and `ridge` the top. `along` is the direction of
 * the ridge. `hips` are metres from the ends to where the ridge starts: nothing is a gable.
 */
export const NAVY_SCHOOL_ROOFS = [
  { x: [-25, -10.7], z: [11.5, 20.7], high: 7.6, ridge: 10.4, along: 'x', hips: [0, 0] },
  { x: [-10.7, 23], z: [9, 20.7], high: 9, ridge: 12.6, along: 'x', hips: [0, 6.2] },
  { x: [-10.7, 0.1], z: [14, 22.7], high: 8.6, ridge: 11.7, along: 'z', hips: [0, 0] },
  { x: [5.9, 14.4], z: [14, 21.1], high: 9, ridge: 11.9, along: 'z', hips: [0, 0] },
  { x: [-1.5, 10.5], z: [-10, 14], high: 9, ridge: 12.5, along: 'z', hips: [0, 0] },
  { x: [-3.5, 23.5], z: [-24.5, -8.5], high: 9.2, ridge: 13.5, along: 'x', hips: [8, 8] },
  { x: [-19.5, -3.5], z: [-11.5, -3.5], high: 4.9, ridge: 7.5, along: 'x', hips: [0, 0] },
];

/** The blocks that nobody can walk through: X0, X1, Z0, Z1 and how high. */
export const NAVY_SCHOOL_BLOCKS = [
  [-25, -10.7, 11.5, 20.7, 9],
  [-10.7, 0.1, 9, 22.7, 10],
  [0.1, 23, 9, 20.9, 11],
  [-1.5, 19.5, -8.5, 9, 10],
  [-3.5, 23.5, -24.5, -8.5, 11],
  [-19.5, -3.5, -11.5, -3.5, 6],
];

/** The chimneys: X, Z, top, and half the width. */
export const SCHOOL_CHIMNEYS = [
  [4.5, 15.6, 14.1, 0.5],
  [15.6, 14.6, 14.2, 0.5],
  [-17, 16.1, 11.7, 0.4],
  [4.5, -3, 13.9, 0.45],
  [10, -16.5, 15, 0.55],
  [-11, -7.5, 8.6, 0.35],
];

/** The materials of the school. */
export const schoolLooks = () => ({
  brick: paint('#8d5d4a', { kind: 6, side: 2 }),
  edge: paint('#7d5040', { kind: 6, side: 2 }),
  ring: paint('#794c3d', { side: 2, roughness: 0.9 }),
  frame: paint('#eeeee8', { side: 2 }),
  sill: paint('#8b8780'),
  plinth: paint('#847a74', { kind: 11 }),
  slate: paint('#757a78', { kind: 4, side: 2 }),
  eaves: paint('#3b3d3c'),
  iron: paint('#26292a', { roughness: 0.7 }),
  relief: paint('#7c3f37', { roughness: 0.8 }),
});
