/**
 * @file Hulls of boats, large and small, and a way to put a small thing together in its own measures.
 */
import { buildGeometry } from '../core/meshes.js';

/**
 * The hull of a boat, open above, with its bow towards X.
 *
 * @param {{long: number, beam: number, depth: number, rise: number, keel: number, blunt: number}} size - length, width,
 *   height amidships, how much higher the ends are, how much the keel rises there, and how full the ends are
 * @returns {{hull: THREE.BufferGeometry, edgeAt: function(number): number[]}} - the hull, and half its width and the
 *   height of its edge from -1 at the stern to 1 at the bow
 */
export function boatHull({ long, beam, depth, rise = 0, keel = rise, blunt = 2.4 }) {
  const edgeAt = (u) => [
    (beam / 2) * Math.pow(Math.max(0, 1 - Math.abs(u) ** blunt), 0.75),
    depth + rise * Math.abs(u) ** 3,
  ];
  const [stations, rows] = [22, 7];
  const pointAt = (i, k) => {
    const u = -1 + (2 * i) / stations;
    const [half, top] = edgeAt(u);
    const foot = keel * Math.abs(u) ** 7;
    const turn = ((k / rows) * Math.PI) / 2;
    return [(u * long) / 2, foot + (top - foot) * (1 - Math.cos(turn)), half * Math.sin(turn) ** 0.8];
  };
  const positions = [];
  for (let i = 0; i < stations; i++)
    for (let k = 0; k < rows; k++)
      for (const e of [-1, 1]) {
        const corners = [pointAt(i, k), pointAt(i + 1, k), pointAt(i + 1, k + 1), pointAt(i, k + 1)];
        const [p, q, r, s] = corners.map(([X, y, Z]) => [X, y, e * Z]);
        positions.push(...(e > 0 ? [p, q, r, p, r, s] : [p, r, q, p, s, r]).flat());
      }
  const uvs = Array.from({ length: (positions.length / 3) * 2 }, (_, i) =>
    i % 2 ? positions[((i - 1) / 2) * 3 + 1] : positions[(i / 2) * 3],
  );
  return { hull: buildGeometry(positions, uvs), edgeAt };
}

/**
 * A builder for a thing with measures of its own, which is then turned, tilted and made larger or smaller.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, Y and Z of its origin
 * @param {{size: number, turn: number, tilt: number}} [pose] - its scale, and how far it is turned around the vertical
 *   axis and then tilted around its own X axis, in radians
 */
export function smallBuilder(build, place, { size = 1, turn = 0, tilt = 0 } = {}) {
  const pose = new THREE.Matrix4().compose(
    new THREE.Vector3(...place),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, turn, 0, 'YXZ')),
    new THREE.Vector3(size, size, size),
  );
  const add = (geometry, material, X, Y, Z, rx = 0, ry = 0, rz = 0) => {
    const own = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(X, Y, Z);
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    build.add(flat.applyMatrix4(own.premultiply(pose)), material, 0, 0, 0);
  };
  const box = (w, h, d, material, X, Y, Z, ...turns) =>
    add(new THREE.BoxGeometry(w, h, d), material, X, Y + h / 2, Z, ...turns);
  return { add, box };
}
