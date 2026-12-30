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

// Skoppum has a file of its own. Its fine tiles come first, since the first tile that covers a point is used
SCENE.westTiles.unshift(...DATA['skoppum-land'].tiles);
SCENE.bridges.push(...DATA['skoppum-land'].bridges);
SCENE.ponds.push(...DATA['skoppum-land'].ponds);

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
