/**
 * @file Makes the finished world take less memory. Directions need far fewer digits than places, and once a shape is on
 * the graphics card, the browser does not need a copy of its own.
 *
 * This is only done with shapes that are known never to change: those of things that stand still, and those that were
 * merged from many parts. Flags, animals and the like are left as they are.
 */
import { scene } from './stage.js';

/** The numbers of a shape that are put on the graphics card once and for all. */
const LASTING = ['position', 'normal', 'uv', 'color', 'baked', 'mixedPaint'];

/** Kinds of numbers for directions. The ground is smooth, and shows steps in the light sooner than a house does. */
const DIGITS = {
  house: { Numbers: Int8Array, one: 127 },
  ground: { Numbers: Int16Array, one: 32767 },
};

/**
 * Stores directions with fewer digits. The graphics card wants four numbers for each, so the last one is not used.
 *
 * @param {THREE.BufferAttribute} normal - with three numbers for each point
 * @param {{Numbers: Function, one: number}} digits - from DIGITS
 */
function shortenNormals({ array, count }, { Numbers, one }) {
  const short = new Numbers(count * 4);
  for (let i = 0, from = 0, to = 0; i < count; i++, from += 3, to += 4) {
    const [x, y, z] = [array[from], array[from + 1], array[from + 2]];
    // those of leaves are not one long, and the shaders do not mind
    const scale = one / (Math.sqrt(x * x + y * y + z * z) || 1);
    short[to] = Math.round(x * scale);
    short[to + 1] = Math.round(y * scale);
    short[to + 2] = Math.round(z * scale);
  }
  return new THREE.BufferAttribute(short, 4, true);
}

/** Lets go of the numbers. Called by three.js when they are on the graphics card. */
function forgetNumbers() {
  this.array = null;
}

/**
 * Makes one shape take less memory. It must not change after this.
 *
 * @param {THREE.BufferGeometry} geometry - the shape
 * @param {Map} [shortened] - directions that were shortened before, for shapes that share them
 */
export function compactShape(geometry, shortened = new Map()) {
  const { attributes, index } = geometry;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const { normal } = attributes;
  if (normal?.itemSize == 3 && normal.array instanceof Float32Array) {
    if (!shortened.has(normal))
      shortened.set(normal, shortenNormals(normal, index ? DIGITS.ground : DIGITS.house));
    geometry.setAttribute('normal', shortened.get(normal));
  }
  for (const lasting of [...LASTING.map((name) => attributes[name]), index])
    lasting?.onUpload?.(forgetNumbers);
}

/**
 * Goes through all shapes in the scene. Call this when everything is built, and before the first frame.
 */
export function compactGeometry() {
  const [seen, shortened] = [new Set(), new Map()];
  scene.traverse(({ geometry }) => {
    if (!geometry?.userData.isFixed || seen.has(geometry)) return;
    seen.add(geometry);
    compactShape(geometry, shortened);
  });
}
