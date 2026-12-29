/**
 * @file Rusty iron on quays and piers: rings to tie boats to, and the stains that the rain has washed down from them.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/** Iron that the sea has worked on. */
const RUSTY_IRON = paint('#3f2c25', { roughness: 0.95 });

/** Random numbers for the stains. */
const stainRandom = createRandom(815);

/** Rust that has run down a wall: strongest at the top, in strands that end at different heights. */
const RUST_STAIN = standardMaterial({
  map: canvasTexture(64, 128, (c, w, h) => {
    for (let i = 0; i < 46; i++) {
      const middle = (stainRandom() + stainRandom() + stainRandom()) / 3;
      const long = h * (0.35 + 0.65 * stainRandom()) * (1 - Math.abs(middle - 0.5) * 1.3);
      const fade = c.createLinearGradient(0, 0, 0, long);
      fade.addColorStop(0, 'rgba(108,62,34,.17)');
      fade.addColorStop(1, 'rgba(122,62,26,0)');
      c.fillStyle = fade;
      c.fillRect(middle * w - 2, 0, 2 + stainRandom() * 5, long);
    }
  }),
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
});

/**
 * Rust on a wall below a bolt, a ring or a railing.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} top - height where the rust begins
 * @param {number} Z - of the wall
 * @param {number} side - 1 when the wall faces positive Z, and -1 when it faces negative Z
 * @param {number[]} [size] - width and height in metres
 */
export function stainWall(build, X, top, Z, side, [wide, high] = [0.26, 0.7]) {
  const plane = new THREE.PlaneGeometry(wide, high);
  build.add(plane, RUST_STAIN, X, top - high / 2, Z + side * 0.006, 0, side > 0 ? 0 : Math.PI);
}

/**
 * A ring that hangs from a bolt in a wall, with rust below it.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} high - height of the bolt
 * @param {number} Z - of the wall
 * @param {number} side - 1 when the wall faces positive Z, and -1 when it faces negative Z
 */
export function hangRing(build, X, high, Z, side) {
  build.box(0.12, 0.12, 0.02, RUSTY_IRON, X, high - 0.06, Z + side * 0.01);
  build.add(
    new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6),
    RUSTY_IRON,
    X,
    high,
    Z + side * 0.05,
    Math.PI / 2,
  );
  build.add(
    new THREE.TorusGeometry(0.085, 0.013, 6, 16),
    RUSTY_IRON,
    X,
    high - 0.1,
    Z + side * 0.07,
    side * 0.14,
  );
  stainWall(build, X, high - 0.02, Z, side);
}
