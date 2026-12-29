/**
 * @file Makes pressed metal and other soft shapes look round, although they have few triangles.
 */

/**
 * Gives a geometry without index normals that go softly over the edges that are not sharp.
 *
 * @param {THREE.BufferGeometry} geometry - geometry without index
 * @param {number} [sharp] - degrees; faces that meet at less than this look like one round surface
 * @returns {THREE.BufferGeometry} the same geometry
 */
export function roundEdges(geometry, sharp = 52) {
  const limit = Math.cos((sharp * Math.PI) / 180);
  geometry.computeVertexNormals();
  const { position, normal } = geometry.attributes;
  const faces = Array.from({ length: position.count }, (_, i) =>
    new THREE.Vector3().fromBufferAttribute(normal, i),
  );
  const corners = new Map();
  for (let i = 0; i < position.count; i++) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)]
      .map((v) => Math.round(v * 2000))
      .join();
    if (!corners.has(key)) corners.set(key, []);
    corners.get(key).push(i);
  }
  const sum = new THREE.Vector3();
  for (const corner of corners.values())
    for (const i of corner) {
      sum.set(0, 0, 0);
      for (const j of corner) if (faces[i].dot(faces[j]) > limit) sum.add(faces[j]);
      sum.normalize();
      normal.setXYZ(i, sum.x, sum.y, sum.z);
    }
  return geometry;
}

/**
 * A slab or a block with edges that are worn round, without index. It stands in the middle of its place, like a box.
 *
 * @param {number} width - along X in metres
 * @param {number} height - along Y
 * @param {number} depth - along Z
 * @param {number} [worn] - metres that are gone from every corner
 * @returns {THREE.BufferGeometry} the geometry
 */
export function wornSlab(width, height, depth, worn = 0.035) {
  const geometry = new THREE.BoxGeometry(width, height, depth, 3, 3, 3).toNonIndexed();
  const { position, normal } = geometry.attributes;
  const half = new THREE.Vector3(width, height, depth).multiplyScalar(0.5);
  const flat = half.clone().subScalar(worn);
  const [point, inner] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    // the lines that divide the sides move out to where the worn part begins
    for (const axis of ['x', 'y', 'z']) {
      const share = point[axis] / half[axis];
      if (Math.abs(share) < 0.9) point[axis] = Math.sign(share) * flat[axis];
    }
    inner.copy(point).clamp(flat.clone().negate(), flat);
    point.sub(inner);
    point.normalize();
    normal.setXYZ(i, point.x, point.y, point.z);
    point.multiplyScalar(worn).add(inner);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  return geometry;
}
