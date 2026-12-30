/**
 * @file Things that there are many of, such as trees and tufts, drawn square by square. What is behind the visitor or
 * too far away costs nothing, neither in the picture nor in the shadows.
 */
import { castFarShadow } from './far-shadows.js';
import { keepStill } from './still-things.js';

/** Metres across a square, when nothing else is asked for. */
const SQUARE_SIZE = 260;

/**
 * A ball around some copies of a shape.
 *
 * @param {THREE.Sphere} ball - around the shape itself
 * @param {THREE.InstancedMesh} mesh - with the places of the copies
 */
function ballAround(ball, mesh) {
  const [box, matrix, copy] = [new THREE.Box3(), new THREE.Matrix4(), new THREE.Sphere()];
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, matrix);
    copy.copy(ball).applyMatrix4(matrix);
    box.expandByPoint(copy.center.clone().addScalar(copy.radius));
    box.expandByPoint(copy.center.clone().addScalar(-copy.radius));
  }
  return box.getBoundingSphere(new THREE.Sphere());
}

/**
 * Draws many copies of a shape, square by square.
 *
 * @param {THREE.InstancedMesh} whole - all the copies in one mesh, which is not in the scene itself
 * @param {Object} [options] - how they are shown
 * @param {number} [options.size] - metres across a square
 * @param {number} [options.nearer] - as in `keepStill`
 * @param {number} [options.farther] - as in `keepStill`
 * @param {boolean} [options.castsFar] - true for what only casts shadows in the wide map
 * @returns {{squares: Object[], spots: Array[]}} the squares, and the mesh and the number in it for every copy
 */
export function addInSquares(whole, { size = SQUARE_SIZE, castsFar = false, ...range } = {}) {
  const { geometry, material, instanceMatrix, instanceColor } = whole;
  const groups = new Map();
  for (let i = 0; i < whole.count; i++) {
    const [east, south] = [instanceMatrix.array[i * 16 + 12], instanceMatrix.array[i * 16 + 14]];
    const key = `${Math.floor(east / size)},${Math.floor(south / size)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const [made, spots] = [[], []];
  for (const [key, members] of groups) {
    // the numbers of the shape are shared, but the ball around it is that of the square
    const shape = new THREE.BufferGeometry();
    for (const name in geometry.attributes) shape.setAttribute(name, geometry.attributes[name]);
    shape.setIndex(geometry.index);
    const mesh = new THREE.InstancedMesh(shape, material, members.length);
    if (instanceColor)
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(members.length * 3), 3);
    members.forEach((i, at) => {
      mesh.instanceMatrix.array.set(instanceMatrix.array.subarray(i * 16, i * 16 + 16), at * 16);
      if (instanceColor) mesh.instanceColor.array.set(instanceColor.array.subarray(i * 3, i * 3 + 3), at * 3);
      spots[i] = [mesh, at];
    });
    shape.boundingSphere = ballAround(geometry.boundingSphere, mesh);
    mesh.castShadow = whole.castShadow;
    mesh.receiveShadow = whole.receiveShadow;
    mesh.customDepthMaterial = whole.customDepthMaterial;
    if (castsFar) castFarShadow(mesh);
    // the same for all shapes in a square, so that one takes over where another ends
    const [east, south] = key.split(',').map((index) => (Number(index) + 0.5) * size);
    const middle = new THREE.Vector3(east, instanceMatrix.array[members[0] * 16 + 13], south);
    made.push(keepStill(mesh, { middle, ...range }));
  }
  return { squares: made, spots };
}
