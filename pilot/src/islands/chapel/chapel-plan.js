/**
 * @file The measures of Løvøy kapell. X goes east from its middle, Z south, and heights are above its floor.
 *
 * The outside is from the laser model and from photos by the parish, where the south door of 78 by 245 cm gives the
 * scale. The widths of the openings are from Norges Kirker.
 */
import { archOutline, circleOutline } from '../../church/rooms/church-shapes.js';
import { pointedOutline } from '../../karljohansvern/gothic-walls.js';

/** Where it stands: metres east and north, height of the floor, and its direction. */
export const ISLAND_CHAPEL = [-657.3, 7427.7, 5.75, -0.0436];

/** The walls: half the length and the width outside and inside, where they end, and the roof. */
export const STONE_WALLS = {
  length: 7.5,
  width: 4.4,
  within: { length: 6.5, width: 3.4 },
  low: -1.5,
  high: 4.5,
  ridge: 10.65,
};

/** How high the roof is at a distance from the middle, on its lower side. */
export const roofOver = (Z) =>
  STONE_WALLS.ridge - ((STONE_WALLS.ridge - STONE_WALLS.high) * Math.abs(Z)) / STONE_WALLS.width;

/** The west door with its round arch. */
export const WEST_DOOR = { at: 0, half: 0.54, low: 0, spring: 1.98, top: 2.52 };

/** The south door with its pointed arch. */
export const LANCET_DOOR = { at: -2.9, half: 0.39, low: 0, spring: 1.75, top: 2.45 };

/** Gives an opening the same number of corners outside and inside, however it is shaped. */
const ARCH_PARTS = 7;

/** The outlines of a pointed opening outside and inside, where it is wider and round. */
const splayed = (at, half, [low, spring, top], wide, [lowIn, springIn]) => ({
  out: pointedOutline(at, half, [low, spring, top], ARCH_PARTS),
  within: archOutline(at, wide, lowIn, springIn, springIn + wide, 2 * ARCH_PARTS),
});

/** The openings of the south wall, from the west: the door and two lancets. */
export const SOUTH_OPENINGS = [
  { ...splayed(LANCET_DOOR.at, LANCET_DOOR.half, [0, 1.75, 2.45], 0.6, [0, 2.1]), isDoor: true },
  splayed(1, 0.22, [0.95, 2.3, 2.9], 0.78, [0.75, 2.45]),
  splayed(3.85, 0.22, [0.95, 2.3, 2.9], 0.78, [0.75, 2.45]),
];

/** A round window in a gable, which widens inwards. */
const eye = { out: circleOutline(0, 4.35, 0.2), within: circleOutline(0, 4.25, 0.5) };

/** The openings of the two gables, by the side they are on: 1 is east. */
export const GABLE_OPENINGS = {
  1: [eye],
  '-1': [
    eye,
    {
      out: archOutline(0, WEST_DOOR.half, 0, WEST_DOOR.spring, WEST_DOOR.top),
      within: archOutline(0, 0.72, 0, 2.05, 2.77),
      isDoor: true,
    },
  ],
};
