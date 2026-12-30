/**
 * @file Measures and materials that all parts of Harald Wivestad's shop (BORRE-066) share.
 *
 * X runs along the house, from the garden in the west to the crossroads in the east, and Z from the road to the yard.
 * Heights are above the floor of the shop.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** Half the length and half the width of the house. */
export const WIVESTAD_HALF = { long: 6.8, wide: 4.85 };

/** Heights of the house: the ceiling of the shop, the top of the walls, and the ridge. */
export const WIVESTAD_HEIGHTS = { ceiling: 2.9, eaves: 4, ridge: 7.15 };

/** The gable towards the road: its middle, half its width, its ridge, its fall, and how far the roof reaches out. */
export const ROAD_GABLE = { middle: 0.6, half: 1.85, ridge: 7.1, slope: 0.71, over: 1.05, out: 0.6 };

/** The two display windows: from, to, lower and upper edge of the glass. */
export const WIVESTAD_DISPLAYS = [
  [4.65, 5.79, 0.42, 2.41],
  [2.71, 3.63, 0.42, 2.38],
];

/** The door of the shop: from, to, and height. */
export const WIVESTAD_DOOR = [0.33, 1.21, 2.2];

/** White boards. */
export const WIVESTAD_BOARDS = paint('#e9e6db', { kind: 1, side: 2 });

/** White woodwork. */
export const WIVESTAD_TRIM = paint('#f3f1e8');

/** The foundation. */
export const WIVESTAD_STONE = paint('#8b8880', { kind: STONE.hewn });

/** The green of the doors and the gate in the yard. */
export const YARD_GREEN = paint('#7f9271', { kind: 1 });
