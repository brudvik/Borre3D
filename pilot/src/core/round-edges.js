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
