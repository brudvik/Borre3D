/**
 * @file Makes the boxes that houses are built of. There are some hundred thousand of them, so the corners are worked
 * out straight away, instead of making a box in the middle of the world and moving it twice.
 */

/** Corners in a box without index: two triangles on each of six sides. */
const CORNERS = 36;

/** A box of one metre, with its middle at zero. */
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();

/** Places, directions and texture coordinates of the corners of that box. */
const [UNIT_PLACES, UNIT_NORMALS, UNIT_UVS] = ['position', 'normal', 'uv'].map(
  (name) => UNIT_BOX.attributes[name].array,
);

/**
 * A box in its place, without index.
 *
 * @param {number[]} size - width, height and depth
 * @param {THREE.Matrix4} placement - turns it and puts it in place; it must not stretch it
 * @param {boolean} isMeasured - true when the texture coordinates are metres, and false when they go from 0 to 1
 * @returns {THREE.BufferGeometry}
 */
export function placedBox([w, h, d], { elements: m }, isMeasured) {
  const positions = new Float32Array(CORNERS * 3);
  const normals = new Float32Array(CORNERS * 3);
  const uvs = new Float32Array(CORNERS * 2);
  // the sides come in pairs: east and west, top and bottom, south and north
  const sides = isMeasured
    ? [
        [d, h],
        [w, d],
        [w, h],
      ]
    : [
        [1, 1],
        [1, 1],
        [1, 1],
      ];
  for (let i = 0, k = 0; i < CORNERS; i++, k += 3) {
    const [x, y, z] = [UNIT_PLACES[k] * w, UNIT_PLACES[k + 1] * h, UNIT_PLACES[k + 2] * d];
    positions[k] = m[0] * x + m[4] * y + m[8] * z + m[12];
    positions[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    positions[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    const [a, b, c] = [UNIT_NORMALS[k], UNIT_NORMALS[k + 1], UNIT_NORMALS[k + 2]];
    normals[k] = m[0] * a + m[4] * b + m[8] * c;
    normals[k + 1] = m[1] * a + m[5] * b + m[9] * c;
    normals[k + 2] = m[2] * a + m[6] * b + m[10] * c;
    const [along, up] = sides[Math.floor(i / 12)];
    uvs[i * 2] = UNIT_UVS[i * 2] * along;
    uvs[i * 2 + 1] = UNIT_UVS[i * 2 + 1] * up;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geometry;
}
