/**
 * @file Where the planks and the logs lay at Sande sag (SKOPPUM-095) on 18 May 1964, read from the aerial photo.
 */

/**
 * Stacks of planks: metres east and north of the middle, the direction of the long side in radians, length, width and
 * height. The heights are from the shadows. `old` stacks are grey and have a cover of boards, `fresh` ones are light.
 */
export const PLANK_STACKS = {
  old: [
    // along the road through the yard
    [-2238.9, 409.8, -0.03, 8.4, 6, 3.6],
    [-2239.4, 402.3, -0.03, 8.4, 5.8, 3.8],
    [-2239.9, 395, -0.03, 8.8, 5.6, 3.4],
    // the tall ones in the middle
    [-2218.6, 400, -0.07, 16.6, 7.2, 4.2],
    [-2218.9, 393.6, -0.07, 16.4, 4.4, 4],
    [-2219.9, 385.6, -0.07, 15.6, 7.6, 4.2],
    [-2219.6, 377.2, -0.07, 16.6, 6.8, 4.2],
    [-2221, 369.4, -0.07, 16, 6.8, 4],
    // east of them
    [-2190.8, 440, 1.53, 6.2, 3.6, 3.8],
    [-2188.6, 433.3, 1.53, 6.2, 4.4, 3.8],
    [-2192.3, 418.8, -0.04, 10.8, 6.6, 3.9],
    [-2170.8, 440, -0.04, 7.4, 6.4, 4.2],
    [-2171.5, 432.9, -0.04, 9.4, 6.6, 4.4],
    [-2171.1, 425, -0.04, 8.2, 6.2, 4.2],
    [-2171.3, 416.7, 1.53, 7.2, 5, 4],
  ],
  fresh: [
    // two double rows north of the yard
    [-2247.8, 432.7, -0.26, 5.6, 3, 1.5],
    [-2241.9, 430.9, -0.26, 5.4, 3, 1.5],
    [-2233.8, 428.6, -0.26, 5.4, 3, 1.5],
    [-2225.6, 426.8, -0.26, 5.6, 2.8, 1.4],
    [-2217.6, 424.5, -0.26, 5.4, 2.4, 1.2],
    [-2212.1, 422.3, -0.26, 5, 2.2, 1.1],
    [-2242.5, 426.4, -0.26, 5.2, 2.2, 1.2],
    [-2234.2, 424.8, -0.26, 5.4, 1.8, 1.1],
    [-2226, 423.4, -0.26, 5.2, 1.8, 1.1],
    [-2244.2, 424.1, -0.26, 5.6, 2.8, 1.4],
    [-2236.2, 422, -0.26, 5.4, 2.8, 1.4],
    [-2228, 420.2, -0.26, 5.6, 2.8, 1.4],
    [-2221, 418.4, -0.26, 5.4, 2.8, 1.3],
    [-2214.7, 418.4, -0.26, 5.4, 3, 1.4],
    // by the trees along the railway
    [-2246.2, 444.5, -0.32, 4.4, 1.6, 0.9],
    [-2240.9, 442.7, -0.72, 6.4, 2.2, 1.2],
    [-2234, 438.8, -0.26, 5.8, 2.8, 1.2],
    [-2227.6, 435.9, -0.26, 6, 1.2, 0.8],
    [-2215.9, 434.7, -0.03, 5.6, 2.2, 1],
    [-2208.4, 436.8, -0.03, 5.4, 2.2, 1.3],
    [-2208.4, 434.2, -0.03, 5.4, 2.2, 1.3],
    [-2208.4, 431.6, -0.03, 5.4, 2.2, 1.3],
    [-2200.1, 441.1, -0.03, 5.6, 2.4, 1.2],
    // new planks on top of the old rows, and beside them
    [-2220.5, 407.2, -0.06, 7.2, 4.4, 3],
    [-2212.6, 406.8, -0.06, 6, 4.4, 2.6],
    [-2208.5, 402.7, 1.5, 12.6, 2.8, 2.2],
    [-2191.1, 425.8, -0.04, 12.2, 5.6, 3.6],
    [-2192.7, 414.3, -0.06, 9, 1.6, 0.9],
    [-2242.1, 372.7, 1.5, 6.2, 2.6, 3],
    [-2239.7, 372.9, 1.5, 6, 1.6, 2],
    [-2196.9, 397.4, 1.5, 7.2, 2, 2.6],
    [-2196.7, 389.8, 1.5, 7, 2.4, 2.8],
    [-2198.4, 373.6, 1.5, 6.6, 3.6, 2.8],
    [-2228.6, 361.9, 1.45, 4.4, 1.4, 1.8],
    [-2223.4, 361.6, 1.45, 4.2, 1.4, 1.2],
    [-2280.8, 375, 1.48, 6, 1.4, 1.6],
    [-2218.9, 350, -0.05, 7.6, 4.6, 1.3],
  ],
};

/** Planks that lean on trestles to dry after the saw: middle, direction along the trestle, and its length. */
export const LEANING_PLANKS = [
  [-2260.4, 427.6, 1.22, 5.6],
  [-2254.6, 423.9, 1.22, 5.4],
  [-2255, 416.4, 1.22, 5],
  [-2254.6, 409.5, 1.22, 5.6],
  [-2257.2, 399.6, 1.22, 6],
];

/** Heaps of round logs that wait for the saw: middle, direction of the logs, their length, and how many. */
export const LOG_HEAPS = [
  [-2249.4, 387.9, 1.42, 6.4, 24],
  [-2239.9, 387.4, 1.5, 6, 24],
  [-2246, 380.4, 1.4, 5, 20],
  [-2240.2, 380.6, 1.5, 5, 16],
  [-2268.4, 393, 1.1, 6.4, 7],
];

/** The silo for wood shavings: metres east and north, its radius, and the heights of its foot, its wall and its top. */
export const SHAVINGS_SILO = { at: [-2255.6, 434.5], radius: 1.75, foot: 2.6, wall: 7.2, top: 8.3 };

/** The pipe that blew the shavings from the mill to the silo: metres east and north, and height above the ground. */
export const SHAVINGS_PIPE = [
  [-2264, 420.6, 6.4],
  [-2262.4, 425.2, 6.6],
  [-2256.8, 432.2, 7.3],
];

/** The heap of shavings and bark beside the silo: middle, half its length and width, and its height. */
export const SHAVINGS_HEAP = { at: [-2250.6, 436.6], half: [3, 4.6], high: 1.3 };
