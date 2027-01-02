/**
 * @file Small helpers shared by every module.
 */

/**
 * Shorthand for `document.getElementById`.
 *
 * @param {string} id - id
 */
export function byId(id) {
  return document.getElementById(id);
}

/**
 * Creates a vector.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} z - height above sea level in metres
 */
export function vec3(x, y, z) {
  return new THREE.Vector3(x, y, z);
}

/** Terrain and everything measured outdoors, from scene.json. */
export const SCENE = DATA.scene;

/** The ferry quay in Moss is one more tile where people can walk. */
SCENE.westTiles.push(DATA.east.harbour);

/**
 * Skoppum and the land north of it, Bastøy, Lystlunden, the hospital, the folkeskole, the brewery, Semb, Glenne,
 * Solhøiden, Apenes, Langgrunn, Steinsnes, Karljohansvern, the islands, the Adal valley, Nykirke, Falkensten and
 * Keisemark have files of their own with the ground, the trees and what stands along the roads.
 */
export const LANDS = [
  'skoppum',
  'bastoy',
  'lystlunden',
  'hospital',
  'folk-school',
  'brewery',
  'semb',
  'glenne',
  'solhoiden',
  'apenes',
  'langgrunn',
  'birkely',
  'steinsnes',
  'karljohansvern',
  'islands',
  'adal',
  'skoppum-north',
  'south-shore',
  'kjaer',
  'nykirke',
  'kopstad',
  'falkensten',
  'vikveien',
  'borrevannet',
  'skogland',
  'keisemark',
  'keisemarkskogen',
].map((name) => DATA[`${name}-land`]);

for (const { tiles, bridges, ponds, bushes = [], houses = [] } of LANDS) {
  // the fine tiles come first, since the first tile that covers a point is used
  SCENE.westTiles.unshift(...tiles);
  SCENE.bridges.push(...bridges);
  SCENE.ponds.push(...ponds);
  SCENE.bushes.push(...bushes);
  SCENE.farHouses.push(...houses);
}

/** Dry docks, which the sea is kept out of: the outline, and the height of the floor and of the edge. */
SCENE.docks = LANDS.flatMap(({ docks = [] }) => docks);

/** A full turn in radians. */
export const TAU = Math.PI * 2;

/**
 * Smooth step from 0 to 1 as x goes from a to b.
 *
 * @param {number} a - start value
 * @param {number} b - end value
 * @param {number} x - metres east of the origin
 */
export function smoothstep(a, b, x) {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

/**
 * Escapes text for use in HTML.
 *
 * @param {string} text - text on the sign
 */
export function escapeHtml(text) {
  return String(text).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
}
