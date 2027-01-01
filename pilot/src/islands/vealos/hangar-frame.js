/**
 * @file The measures of the hall for torpedo boats on Vealøs, in metres along its front (X), up from the sea, and out
 * towards the water (Z).
 *
 * The plan, the roof beams and the two halves are from the aerial photo of 18 May 1964. The heights are those of today,
 * measured with laser from the air; the hall still stands. The floor and where the doors were are assumed.
 */

/** The corner by the slipway in metres east and north, and the direction of the front. */
export const BOAT_HALL_PLACE = { at: [2103.6, 6710], angle: (-51.8 * Math.PI) / 180 };

/** The length, the depth of the part with the flat roof, the whole depth, and the height of the floor. */
export const BOAT_HALL = { long: 80, front: 10, deep: 36.4, floor: 1.72 };

/** The flat roof, the top of the beams that lie across it, where the vault springs, and its crown. */
export const HALL_HEIGHTS = { flat: 10.5, beam: 12.3, spring: 10.9, crown: 15.1 };

/** Where the large beams lie across the flat roof. The pillars of the front stand below them. */
export const HALL_BEAMS = [0.3, 7, 17, 30.5, 40, 46.5, 57, 70.5, 79.7];

/** The bays whose doors stood open, counted from the slipway. Assumed, so that one can walk in. */
export const OPEN_BAYS = [2, 6];

/** Where the wall between the two halves stands. */
export const HALL_MIDDLE = 40;

/**
 * The height of the vault above the sea.
 *
 * @param {number} deep - metres behind the front
 */
export function vaultAt(deep) {
  const half = (BOAT_HALL.deep - BOAT_HALL.front) / 2;
  const rise = HALL_HEIGHTS.crown - HALL_HEIGHTS.spring;
  const radius = (half * half + rise * rise) / (2 * rise);
  const off = Math.min(half, Math.abs(deep - BOAT_HALL.front - half));
  return HALL_HEIGHTS.crown - radius + Math.sqrt(radius * radius - off * off);
}

/**
 * Metres east and north of a place in the hall.
 *
 * @param {number} X - along the front
 * @param {number} Z - towards the water
 */
export function hallPoint(X, Z) {
  const { at, angle } = BOAT_HALL_PLACE;
  return [
    at[0] + Math.cos(angle) * X + Math.sin(angle) * Z,
    at[1] + Math.sin(angle) * X - Math.cos(angle) * Z,
  ];
}
