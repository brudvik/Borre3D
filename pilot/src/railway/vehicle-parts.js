/**
 * @file Building blocks for railway vehicles.
 */
/**
 * Rounded shape along X: a [z, y] cross section, extruded.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[][]} profile - cross section
 * @param {number} x0 - start along the building
 * @param {number} x1 - end along the building
 * @param {THREE.Material} mat - material
 * @param {number} [bevel] - bevel in metres
 */
export function extrudeProfile(build, profile, x0, x1, mat, bevel = 0) {
  const sh = new THREE.Shape(profile.map((q) => new THREE.Vector2(...q))),
    g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, curveSegments: 8 });
  build.add(g, mat, x0, 0, 0, 0, Math.PI / 2);
}

/**
 * Cross section with an arched top.
 *
 * @param {number} halfWidth - half width in metres
 * @param {number} y0 - lower height
 * @param {number} y1 - upper height
 * @param {number} [steps] - number of steps
 */
export function arch(halfWidth, y0, y1, steps = 9) {
  const p = [[-halfWidth, y0]];
  for (let i = 0; i <= steps; i++) {
    const a = -1 + (2 * i) / steps;
    p.push([halfWidth * a, y0 + (y1 - y0) * (1 - a * a)]);
  }
  return p;
}
