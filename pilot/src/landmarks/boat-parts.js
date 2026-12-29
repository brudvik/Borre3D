/**
 * @file Parts that the boats share: colours, decks, spars and rigging.
 */
import { hullPoint, mirrored, skin, steps } from './boat-hull.js';
import { tone } from './fleet.js';

/** Varnished cabins and hatches. */
export const BRIGHTWORK = tone('#94632f');

/** The rail along the gunwale. */
export const RAIL = tone('#8a5f33');

/** Thwarts, oars and floors. */
export const PINE = tone('#b0905c');

/** Every second floorboard. */
export const FLOORBOARD = tone('#9c7d4f');

/** Masts and booms. */
export const SPAR = tone('#b88a4b');

/** White paint. */
export const BOAT_WHITE = tone('#e6e4da');

/** Canvas. */
export const CANVAS_COVER = tone('#c4c1ae');

/** Rowlocks and winches. */
export const IRON = tone('#4b4a48');

/** Dark windows. */
export const BOAT_GLASS = tone('#1e2628');

/** Stays. */
export const WIRE = tone('#5c574d');

/**
 * The deck between two stations, a little higher in the middle. `inner` keeps an opening that wide free.
 *
 * @param {Object} shape - as for hullPoint
 * @param {number} from - first station
 * @param {number} to - last station
 * @param {number} drop - metres below the gunwale
 * @param {Object} colour - from `tone`
 * @param {Function} add - takes a geometry and a colour
 * @param {number} [inner] - half the width of the opening in metres
 */
export function layDeck(shape, from, to, drop, colour, add, inner = 0) {
  const across = inner ? [1, 0.5, 0] : [1, 0.5, 0, -0.5, -1];
  const rows = steps(from, to, 6).map((u) => {
    const [X, top, half] = hullPoint(shape, u, 1);
    const wide = Math.max(0.01, half - 0.03);
    const edge = Math.min(inner, wide);
    return across.map((t) => {
      const Z = inner ? edge + (wide - edge) * t : wide * t;
      return [X, top - drop + 0.05 * (1 - (Z / wide) ** 2) * Math.min(1, wide), Z];
    });
  });
  add(skin(rows), colour);
  if (inner) add(skin(mirrored(rows)), colour);
}

/**
 * A round pole between two points.
 *
 * @param {Object} build - builder
 * @param {number[]} start - along, up and to the side
 * @param {number[]} end - the other end
 * @param {number} thick - radius in metres
 * @param {Object} colour - from `tone`
 * @param {number} [thin] - radius at the other end
 */
export function addSpar(build, start, end, thick, colour, thin = thick) {
  const [[x0, y0, z0], [x1, y1, z1]] = [start, end];
  const way = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0);
  const pole = new THREE.CylinderGeometry(thin, thick, way.length(), thick > 0.02 ? 8 : 3);
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
  pole.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
  build.add(pole, colour, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}

/**
 * Mast, boom with the sail under a cover, and stays.
 *
 * @param {Object} build - builder
 * @param {Object} shape - as for hullPoint
 */
export function addRig(build, shape) {
  const { long, depth } = shape;
  const [foot, high] = [long * 0.16, long * 1.2];
  addSpar(build, [foot, 0.2, 0], [foot - 0.05, high, 0], 0.055, SPAR, 0.032);
  addSpar(build, [foot, depth + 0.62, 0], [-long * 0.36, depth + 0.7, 0], 0.035, SPAR);
  addSpar(build, [foot - 0.1, depth + 0.72, 0], [-long * 0.33, depth + 0.77, 0], 0.085, BOAT_WHITE, 0.06);
  build.box(0.04, 0.72, 0.04, SPAR, -long * 0.36, depth - 0.02, 0);
  const top = [foot - 0.04, high * 0.86, 0];
  for (const [u, side] of [
    [0.97, 0],
    [-1, 0],
    [0.24, 1],
    [0.24, -1],
  ]) {
    const [X, up, half] = hullPoint(shape, u, 1);
    addSpar(build, [X, up, side * half], side ? top : [foot - 0.04, high * 0.98, 0], 0.006, WIRE);
  }
  for (const side of [-1, 1])
    addSpar(build, [foot, high * 0.52, 0], [foot, high * 0.52, side * long * 0.07], 0.014, SPAR);
}
