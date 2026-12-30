/**
 * @file Measures of the lighthouse on Bastøy, BASTOY-034. X runs west-south-west from the middle of the tower, along
 * the link and the dwelling, and Z runs across towards the yard in the north. Heights are from the floor.
 *
 * The outlines follow the laser scan, the map and the aerial photo of 1964, and the heights of the tower the photos.
 */

/** Metres east and north, height of the floor, and direction. */
export const LIGHTHOUSE_PLACE = [4499.12, 143.38, 8.2, 3.6757];

/** The tower: half its length and width, the band around it, the cornice, and the gallery. */
export const LIGHT_TOWER = {
  ...{ x: 2.55, z: 2.36, band: -0.45, foot: -4.2, storey: 3.3, cornice: 6.35, gallery: 6.65 },
  ...{ parapet: 7.75, end: 1 },
};

/** The lantern on the gallery: its radius, and the heights of the glass, the roof and the ball. */
export const LANTERN = { radius: 1.3, sill: 7.6, eaves: 8.6, top: 10, ball: 10.75 };

/** The small house over the stairs, beside the lantern. */
export const STAIR_HEAD = { x0: 1, x1: 2.5, z0: -0.95, z1: 1.3, eaves: 8.6, door: [1.3, 2.1] };

/** The stairs inside the tower, one flight above the other: along Z they rise towards the north. */
export const TOWER_FLIGHTS = { x0: 1.3, x1: 2.22, z0: -1.75, z1: 1.15 };

/** The low building between the tower and the dwelling. */
export const LIGHT_LINK = { x0: 2.55, x1: 6.55, z0: -2.36, z1: 2.1, eaves: 2.85, ridge: 5.35 };

/** The dwelling, and its lower part in the west. */
export const KEEPERS_HOUSE = {
  ...{ x0: 6.55, x1: 14.45, end: 18.65, z0: -4.1, z1: 4.5, back: 6 },
  ...{ eaves: 3.4, ridge: 7.8, middle: 0.2, lean: 4.9, foot: -2.6 },
};

/** The outhouse on the other side of the yard, with a lean-to by its gable. */
export const LIGHT_OUTHOUSE = {
  ...{ x0: 6.65, x1: 14.2, z0: 12.35, z1: 17.1, floor: -0.55, eaves: 1.75, ridge: 4.05, foot: -2.4 },
  shed: { x0: 4.85, z0: 13, z1: 16.3, high: 2.5, low: 1.25 },
};

/** The top of the walls around the yard, and where the western one begins after the way in. */
export const YARD_WALL = { east: 0.6, west: 1.35, gate: 7.7 };
