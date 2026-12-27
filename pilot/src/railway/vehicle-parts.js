/**
 * @file Building blocks for railway vehicles.
 */
import { createBuilder } from '../core/builder.js';
import { RAILWAY } from './alignment.js';

/**
 * Starts a builder placed on the track, with the slope and direction of the rails.
 *
 * @param {number} distance - distance along the track in metres
 */
export function vehicleBuilder(distance) {
  const [x, y, , r] = RAILWAY.at(distance),
    A = RAILWAY.at(distance - 4),
    B = RAILWAY.at(distance + 4),
    z = (A[2] + B[2]) / 2 + 0.375,
    t = Math.atan2(B[1] - A[1], B[0] - A[0]),
    build = createBuilder((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, t);
  return build;
}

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
