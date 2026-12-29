/**
 * @file How far it is to the sea, and whether the water meets a quay or an open shore there.
 */

/** The ground is under the sea where it is lower than this, in metres. It is a little less than the sea itself. */
const UNDER_THE_SEA = 0.2;

/** How far out to look for the sea, in metres. */
const RINGS = [0, 6, 14, 26, 42, 65, 95, 135];

/** Directions to look in. */
const DIRECTIONS = 12;

/** Metres from the edge of a harbour to where only the open shore is heard. */
const EDGE = 60;

/**
 * The harbours, where the water laps against stone and timber: metres east and north, and how far they reach.
 * Åsgårdstrand, Steinbrygga, the ferry quay in Horten and the one in Moss.
 */
export const HARBOURS = [
  [485, -3595, 90],
  [560, -528, 45],
  [1893, 3300, 90],
  [11425, 4706, 90],
];

/**
 * Metres to the sea, or Infinity when it is too far away to be heard.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {function(number, number): number} heightAt - height of the ground
 */
export function distanceToSea(x, y, heightAt) {
  for (const radius of RINGS)
    for (let i = 0; i < (radius ? DIRECTIONS : 1); i++) {
      const angle = (i / DIRECTIONS) * Math.PI * 2;
      if (heightAt(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius) < UNDER_THE_SEA) return radius;
    }
  return Infinity;
}

/**
 * How much of the sound of the water that comes from a harbour: 1 in the middle of it, and 0 at an open shore.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 */
export function harbourShare(x, y) {
  const outside = Math.min(
    ...HARBOURS.map(([east, north, reach]) => Math.hypot(x - east, y - north) - reach),
  );
  return Math.max(0, Math.min(1, 1 - outside / EDGE));
}
