/**
 * @file Measures of Sande mølle (SKOPPUM-091). X runs east along the house, Z runs south towards the yard, and heights
 * are above the floor where the corn was ground, which is level with the loading platform.
 *
 * They are read from Widerøe's photo of 3 September 1956, which shows the mill from the east, and from the aerial photo
 * of 18 May 1964. The north and the west side are hidden in both.
 */

/** The main house: half its length and width, the heights of the walls and the ridge, and the bend in the roof. */
export const MILL_HALF = { long: 7.2, wide: 6.2, eaves: 6.1, ridge: 10.8, bend: [3.1, 8.2] };

/** Height of the floor in the loft, where the corn was poured into the hoppers. */
export const MILL_LOFT = 4.45;

/** The floor by the brook, and how far down the stone below it goes. */
export const MILL_LOW = { floor: -3.7, foot: -8.6 };

/** Height of the yard south of the mill. */
export const MILL_YARD = -1.2;

/** Where the windows are across the gable, and their width and lower and upper edges in the three storeys. */
export const MILL_PANES = {
  across: [-2.1, 2.1],
  width: 1.2,
  low: [-2.5, -0.6],
  middle: [1.25, 3.15],
  loft: [5.65, 7.55],
};

/** The tower of the corn dryer at the west end. Its ridge runs across the house. */
export const MILL_TOWER = { x0: -12.8, x1: -7.3, z0: -2.4, z1: 4.4, eaves: 13.3, ridge: 15.3 };

/** The narrow part in front of the tower, with a gable to the yard. */
export const MILL_HOIST = { x0: -12.8, x1: -8.2, z0: 4.4, z1: 6.2, eaves: 5.2, ridge: 6.9 };

/** The shed between the tower and the dam. Its roof falls to the west. */
export const MILL_SHED = { x0: -22.5, x1: -12.8, z0: -1.6, z1: 4.2, low: 2.1, high: 4.2 };

/** The roof over the cart or the lorry, and the heights of it at the wall and at the edge. */
export const MILL_CANOPY = { x0: -9.5, x1: 5, z0: 6.2, z1: 12.1, high: 4.05, low: 3 };

/** The loading platform below it, and its steps at the west end. */
export const MILL_PLATFORM = { x0: -7.2, x1: 5, z0: 6.2, z1: 9, top: -0.08, steps: [-9.1, 6.5, 8.1] };

/** The doors between the platform and the mill: middle, width and height. Only the first opens. */
export const MILL_DOORS = {
  open: { at: -3.4, width: 1.6, high: 2.5 },
  shut: { at: 2.2, width: 1.6, high: 2.5 },
};

/** The stairs up to the loft, along the west wall. */
export const MILL_FLIGHT = { x0: -6.95, x1: -5.35, z0: 3.9, z1: -1.7 };

/**
 * Height of the underside of the roof at a distance from the ridge. The roof is a little steeper at the top.
 *
 * @param {number} Z - metres from the ridge
 */
export function millRoofAt(Z) {
  const { wide, eaves, ridge, bend } = MILL_HALF;
  const away = Math.abs(Z);
  const [near, far] = away < bend[0] ? [[0, ridge], bend] : [bend, [wide, eaves]];
  return near[1] + ((far[1] - near[1]) * (away - near[0])) / (far[0] - near[0]);
}
