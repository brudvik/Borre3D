/**
 * @file Urns and vases of stone, as they stood on the balcony, by the steps and in the park at Semb.
 */

/** Outline of a wide urn on a foot: radius and height, as parts of its height. */
const WIDE_URN = [
  [0, 0],
  [0.27, 0],
  [0.27, 0.06],
  [0.14, 0.12],
  [0.11, 0.22],
  [0.17, 0.3],
  [0.33, 0.42],
  [0.39, 0.58],
  [0.36, 0.72],
  [0.31, 0.84],
  [0.44, 0.94],
  [0.46, 1],
  [0.36, 1],
  [0.3, 0.88],
  [0, 0.86],
];

/** Outline of the tall vase in the middle of the yard. */
const TALL_VASE = [
  [0, 0],
  [0.19, 0],
  [0.19, 0.05],
  [0.1, 0.1],
  [0.09, 0.17],
  [0.17, 0.25],
  [0.28, 0.42],
  [0.34, 0.62],
  [0.35, 0.78],
  [0.29, 0.86],
  [0.29, 0.92],
  [0.37, 0.97],
  [0.37, 1],
  [0.28, 1],
  [0.24, 0.93],
  [0, 0.92],
];

/**
 * An urn.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is made of
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} height - metres
 * @param {boolean} [isTall] - a tall vase, and not a wide urn?
 */
export function shapeUrn(build, stone, [X, Y, Z], height, isTall = false) {
  const outline = (isTall ? TALL_VASE : WIDE_URN).map(([r, y]) => new THREE.Vector2(r * height, y * height));
  build.add(new THREE.LatheGeometry(outline, 24), stone, X, Y, Z);
  // a garland around it
  const high = isTall ? 0.68 : 0.56;
  const radius = (isTall ? 0.35 : 0.39) * height;
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const knot = new THREE.SphereGeometry(0.05 * height, 8, 6);
    build.add(knot, stone, X + Math.cos(angle) * radius, Y + high * height, Z + Math.sin(angle) * radius);
    const swag = new THREE.TorusGeometry(radius * 0.42, 0.028 * height, 6, 10, Math.PI);
    swag.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI));
    const middle = angle + Math.PI / 6;
    const [px, pz] = [Math.cos(middle) * radius * 0.94, Math.sin(middle) * radius * 0.94];
    build.add(swag, stone, X + px, Y + high * height, Z + pz, 0, Math.PI / 2 - middle);
  }
}
