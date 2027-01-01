/**
 * @file The measures and the looks of Ekserserhuset, the drill hall of the navy from 1862.
 *
 * X runs to the east along the house, with its middle at 0, and Z is positive towards the south.
 */
import { paint } from '../../core/materials.js';

/** The middle of the hall, and its direction in radians. */
export const DRILL_HALL = { at: [2236, 4968.6], angle: (-2.2 * Math.PI) / 180 };

/** Half the length and width outside, how thick the walls are, and the heights of the eaves and the ridge. */
export const HALL_SHELL = { long: 28, wide: 9, thick: 0.42, eaves: 5.1, ridge: 10.1 };

/** The inside of the outer walls. */
export const HALL_WITHIN = { x: HALL_SHELL.long - HALL_SHELL.thick, z: HALL_SHELL.wide - HALL_SHELL.thick };

/** Where the hall itself begins. West of it is the porch, with the gallery above. */
export const PORCH_WALL = -23.4;

/** The height of the gallery, and of its rail. */
export const HALL_GALLERY = { floor: 3.15, rail: 4.1 };

/** The door in the west gable: half its width, where its arch starts, and its top. */
export const DRILL_DOOR = { half: 0.95, spring: 2.85, top: 3.8 };

/** The stairs up to the gallery: from and to along X and Z. */
export const GALLERY_STAIRS = { x: [-27.5, -26.3], z: [-2.4, -7.1] };

/** How many bays the long sides have. */
export const HALL_BAYS = 14;

/** The bays on the north side where the addition of 1955 stands. */
export const CLOSED_BAYS = [7, 8, 9, 10, 11];

/** The middle of each bay along the house. */
export const bayMiddles = () =>
  Array.from(
    { length: HALL_BAYS },
    (_, i) => -HALL_SHELL.long + (HALL_SHELL.long * 2 * (i + 0.5)) / HALL_BAYS,
  );

/** A window in the long sides. */
export const HALL_WINDOW = { half: 0.55, low: 1.35, spring: 2.75, top: 3.3 };

/** The materials outside. */
export const drillHallLooks = () => ({
  brick: paint('#8a6251', { kind: 6, side: 2 }),
  edge: paint('#7d5746', { kind: 6, side: 2 }),
  ring: paint('#7b4f40', { side: 2, roughness: 0.9 }),
  frame: paint('#eeeee8', { side: 2 }),
  sill: paint('#8f877d'),
  cap: paint('#6d5b58', { roughness: 0.7 }),
  plinth: paint('#77665f', { kind: 11 }),
  tile: paint('#a05a42', { kind: 3, side: 2, roughness: 0.9 }),
  iron: paint('#2a2c2c', { roughness: 0.7 }),
});
