/**
 * @file The places where roads cross the Horten line on the level.
 */

/** Roads across the line without barriers, metres east and north: farm tracks and streets on the way to Horten. */
export const OPEN_CROSSINGS = [
  [578.4, 482.3],
  [761.0, 968.0],
  [1036.2, 1668.4],
  [1208.3, 1937.9],
  [1359.2, 2208.1],
  [1452.4, 2396.7],
  [1608.2, 2782.3],
];

/** Every level crossing, with the width of the road in metres. The first one is Raveien. */
export const LEVEL_CROSSINGS = [
  { at: [334, 219.3], width: 8 },
  ...OPEN_CROSSINGS.map((at) => ({ at, width: 5.2 })),
];
