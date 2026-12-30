/**
 * @file Measures of the church and school on Bastøy, BASTOY-002. X runs to the north and Z to the east, in metres from
 * the middle of the long house. Heights are from the ground floor.
 *
 * The rooms on the ground floor follow the plan in Statsbygg's protection plan, and the heights the laser scan and
 * photos.
 */
import { groundHeight } from '../core/terrain.js';

/** Metres from the ground up to the ground floor. */
export const SCHOOL_PLINTH = 1.1;

/** Metres east and north, height of the ground floor, and direction. */
export const schoolChurchPlace = () => {
  const [x, y] = [3777.9, -458.2];
  return [x, y, groundHeight(x + 9, y) + SCHOOL_PLINTH, Math.PI / 2];
};

/** The long house: classrooms on the ground floor, and the church above them. */
export const LONG_HOUSE = {
  half: 5.2,
  x0: -15.6,
  x1: 15.5,
  eaves: 7.65,
  ridge: 12.05,
  storey: 4.9,
  ceiling: 4.35,
};

/** The middles of the stepped gables along the long house. */
export const STEPPED_GABLES = [-9.8, 0, 9.8];

/** The arched windows in the stepped gables, and the large one in the south. */
export const ARCHED_WINDOWS = {
  side: { half: 0.8, low: 6, spring: 8.3, top: 9.1 },
  south: { half: 2, low: 6, spring: 7.2, top: 9.2 },
};

/** The windows on the ground floor: their middles towards the east and the west, and their edges. */
export const SCHOOL_WINDOWS = {
  east: [6.8, -0.1, -10].flatMap((x) => [x - 1.03, x + 1.03]),
  west: [9.7, -0.1, -9.9].flatMap((x) => [x - 2.05, x, x + 2.05]),
  width: 1.5,
  y0: 1.2,
  y1: 3.85,
};

/** The square tower: its middle, half its width, and the height of the walls. */
export const BELL_TOWER = { x: 18.9, z: 4.3, half: 3.05, top: 12 };

/** The low wing between the tower and the gymnasium. */
export const LINK_WING = { x0: 12.35, x1: 21.25, z0: 7.35, z1: 20.3, eaves: 3.95, ridge: 7.95 };

/** The gymnasium. */
export const GYM_HALL = { x0: 11.65, x1: 21.95, z0: 20.3, z1: 38.7, eaves: 4.75, ridge: 9.5, bay: 3.68 };

/** The windows of the wing, and the edges of those in the gymnasium. */
export const WING_WINDOWS = { link: [10.2, 12, 16.2, 18], linkEdges: [1, 3.5], gymEdges: [1.15, 3.85] };

/** The main door, across the inner corner: where its porch starts, how it is turned, and its size. */
export const CORNER_PORCH = {
  x: 10.75,
  z: 6.4,
  turn: -0.655,
  half: 1.35,
  depth: 1.15,
  eaves: 3.05,
  ridge: 4.55,
};

/** The south door, at the end of the corridor. */
export const CORRIDOR_DOOR = { u: 3.45, width: 1.35, top: 2.4, arch: 3.5 };
