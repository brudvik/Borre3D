/**
 * @file The measures and the looks of Verftsporten, the gate to the naval yard from 1859.
 *
 * X runs to the north along the house, with the gate at 0, and Z is positive towards the barracks.
 */
import { paint } from '../../core/materials.js';

/** The middle of the gate, and the direction of the house in radians. */
export const YARD_GATE = { at: [2085.82, 4873.9], angle: (88.1 * Math.PI) / 180 };

/** Where the walls are: half the length, half the middle part, and the walls across, from the yard to the street. */
export const GATE_WALLS = { half: 14.9, middle: 6, yard: -7.4, front: 5.6, street: 8.1 };

/** Heights above the ground: the eaves and the ridge of the wings, and the deck over the arcades. */
export const GATE_HEIGHTS = { eaves: 9.9, ridge: 13.05, deck: 4.25, parapet: 5.15, porch: 0.34 };

/** The gateway: half its width, where the arch starts, and its top. */
export const YARD_ARCH = { half: 1.45, spring: 2.1, top: 3.55 };

/** The steps of the high gables: distance from the middle, and height. */
export const HIGH_STEPS = [
  [6, 10.8],
  [4.72, 11.6],
  [3.44, 12.35],
  [2.16, 13.1],
  [0.88, 13.9],
];

/** The steps of the gables at the ends. */
export const END_STEPS = [
  [6.5, 11.05],
  [5.15, 11.8],
  [3.8, 12.55],
  [2.45, 13.3],
  [1, 14.1],
];

/** The guardroom and the cell beside the gateway: from and to along X and Z. */
export const GUARD_ROOMS = { guard: [-5.6, -1.9, 3, 7.7], cell: [-5.6, -1.9, -0.1, 2.85], height: 3.3 };

/** The materials outside. */
export const gateLooks = () => ({
  brick: paint('#9e7159', { kind: 6, side: 2 }),
  edge: paint('#8f624d', { kind: 6, side: 2 }),
  ring: paint('#8f6653', { side: 2, roughness: 0.9 }),
  frame: paint('#eeeee8', { side: 2 }),
  sill: paint('#9a938a'),
  cap: paint('#97a8b4', { roughness: 0.6, metalness: 0.2 }),
  stone: paint('#8a8580', { kind: 11 }),
  plinth: paint('#6f625a', { kind: 11 }),
  tile: paint('#2e3236', { kind: 3, side: 2, roughness: 0.55 }),
  redTile: paint('#94553f', { kind: 3, side: 2, roughness: 0.9 }),
  lead: paint('#4f5356', { side: 2, roughness: 0.7 }),
  gate: paint('#a3a794', { kind: 1, side: 2, roughness: 0.7 }),
  trim: paint('#8f9382', { side: 2 }),
  dark: paint('#2a2c2c', { roughness: 0.7 }),
});
