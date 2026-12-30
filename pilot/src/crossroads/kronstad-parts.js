/**
 * @file Measures and materials that all parts of Kronstad, Raveien 10, share.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** Half the length and half the width of the ground floor. */
export const KRONSTAD_HALF = { long: 6.99, wide: 3.472 };

/** The display windows between the doors: from, to, and where the glass is divided. */
export const DISPLAYS = [
  [0.9, 4.39, 2.58],
  [-4.23, -0.94, -2.61],
];

/** White plaster. */
export const KRONSTAD_PLASTER = paint('#e6e2d5', { kind: 5, side: 2 });

/** Grey concrete below it. */
export const KRONSTAD_CONCRETE = paint('#8d8a83', { kind: STONE.concrete });
