/**
 * @file Basic meshes, and the list of obstacles that stop the visitor.
 */
import { scene } from './stage.js';

/**
 * Adds a mesh to the scene.
 *
 * @param {THREE.BufferGeometry} geometry - geometry
 * @param {THREE.Material} material - material
 * @param {boolean} [castShadow] - cast shadows
 * @param {boolean} [receiveShadow] - receive shadows
 */
export function addMesh(geometry, material, castShadow = true, receiveShadow = true) {
  const o = new THREE.Mesh(geometry, material);
  o.castShadow = castShadow;
  o.receiveShadow = receiveShadow;
  scene.add(o);
  return o;
}

/**
 * Geometry from flat arrays, with computed normals.
 *
 * @param {number[]} positions - coordinates, three per vertex
 * @param {number[]} uvs - texture coordinates, two per vertex
 * @param {number[]} indices - triangle indices
 */
export function buildGeometry(positions, uvs, indices) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (uvs) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (indices) g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/**
 * One geometry from many without index, so that they are drawn at once. Its places and directions must not be changed
 * after the first frame.
 *
 * @param {THREE.BufferGeometry[]} parts - geometries, in place
 * @param {Array[]} [extra] - names and sizes of more attributes to keep
 */
export function mergeGeometries(parts, extra = []) {
  const count = parts.reduce((sum, part) => sum + part.attributes.position.count, 0);
  const merged = new THREE.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ...extra]) {
    const values = new Float32Array(count * size);
    let at = 0;
    for (const part of parts) {
      if (part.attributes[name]) values.set(part.attributes[name].array, at * size);
      at += part.attributes.position.count;
    }
    merged.setAttribute(name, new THREE.BufferAttribute(values, size));
  }
  // see compact-geometry.js
  merged.userData.isFixed = true;
  return merged;
}

/**
 * Adds a loose box. The position is the middle of its underside.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} z - height above sea level in metres
 * @param {number} width - width
 * @param {number} height - height
 * @param {number} depth - depth
 * @param {number} rotation - direction in radians, counter-clockwise from east
 * @param {THREE.Material} material - material
 * @param {boolean} [castShadow] - cast shadows
 */
export function addBox(x, y, z, width, height, depth, rotation, material, castShadow = true) {
  const o = addMesh(new THREE.BoxGeometry(width, height, depth), material, castShadow);
  o.position.set(x, z + height / 2, -y);
  o.rotation.y = rotation;
  return o;
}

/**
 * Rotated rectangles nobody can walk through: x, y, angle, half length, half width. In houses with several storeys, the
 * lowest and the highest feet that it stops follow.
 */
export const obstacles = [];

/** Helper object for instance matrices, shared to avoid new objects. */
export const sharedDummy = new THREE.Object3D();

/**
 * Calls a function at even steps along a line.
 *
 * @param {number[][]} line - points of the line
 * @param {Function} visit - called for every step
 * @param {number} [step] - length of a step in metres
 */
export function walkAlong(line, visit, step = 1.5) {
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(d / step)),
      r = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      visit(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, d / n, r, u);
    }
  }
}
