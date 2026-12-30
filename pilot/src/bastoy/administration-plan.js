/**
 * @file Measures of the administration building of the school on Bastøy, BASTOY-001. X runs to the east and Z to the
 * south, in metres from the middle of the main house. Heights are from the ground floor.
 *
 * The walls and roofs are measured in the laser scan, and the heights of bands and windows in photos.
 */
import { groundHeight } from '../core/terrain.js';

/** Where the middle of the main house is, and how high the ground floor is above the ground. */
const HOUSE_MIDDLE = [3781.45, -516];

/** Metres from the ground up to the ground floor. */
export const PLINTH_HEIGHT = 1.2;

/** Metres east and north, height of the floor, and direction. */
export const administrationPlace = () => [...HOUSE_MIDDLE, groundHeight(3769, -516) + PLINTH_HEIGHT, 0];

/** The main house: half its width, and where it goes from and to. */
export const MAIN_HOUSE = { half: 6.85, z0: -2, z1: 14 };

/** The wing across the north end. */
export const CROSS_WING = { x0: -9.45, x1: 8.55, z0: -14.3, z1: -2, middle: -8.15 };

/** The low part at the north-west corner. */
export const CORNER_ROOM = { x0: -11.2, z1: -8.6, top: 5.2 };

/** The part with the north door, which stands out a little under a gable of its own. */
export const NORTH_BAY = { x0: -2.65, x1: 1.75, z: -15.1 };

/** The part with the south door, and the low room beside it. */
export const SOUTH_BAY = { x0: -1.6, x1: 3.85, z: 17.4, top: 7.3, lowX: 6.85, lowZ: 16, lowTop: 3.7 };

/** The round tower with a stair. */
export const STAIR_TOWER = { x: -3.45, z: 15.6, radius: 2.2, top: 9.3 };

/** Heights: the walls, the ridge, and the bands between the storeys. */
export const STOREY_BANDS = { eaves: 8.4, ridge: 15.7, teeth: [4.3, 4.68], crosses: [4.74, 5.42] };

/** Lower and upper edge of the windows on each floor. */
export const WINDOW_ROWS = { ground: [0.95, 3.55], upper: [5.56, 7.66] };

/** The middles of the windows along the main house, and in the gables of the wing. */
export const WINDOW_PLACES = { main: [-0.2, 2.75, 5.7, 8.65, 11.6], gable: [-11.9, -8.15, -4.4] };

/** The dining hall on the ground floor: its walls, its height, and its columns. */
export const DINING_HALL = {
  x0: -6.74,
  x1: 2.4,
  z0: -1.9,
  z1: 13.2,
  height: 4.05,
  columns: [2.2, 7.2, 11.4],
};

/** The south door. */
export const STAIR_DOOR = { u: 0.35, width: 1.1, top: 2.25 };
