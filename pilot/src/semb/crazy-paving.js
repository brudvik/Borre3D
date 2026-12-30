/**
 * @file A floor of flat stones of all shapes, with moss and earth in the joints.
 */
import { createRandom } from '../core/random.js';

/** What is left of a polygon on the side of a line that lies closest to a point. */
function cutHalf(polygon, [nx, nz], limit) {
  const kept = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const [da, db] = [a, b].map(([X, Z]) => X * nx + Z * nz - limit);
    if (da <= 0) kept.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      kept.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return kept;
}

/**
 * Lays the stones. Each is the area that is closest to its own point, less the joint.
 *
 * @param {Object} build - builder
 * @param {THREE.Material[]} stones - shades of the stones, picked at random
 * @param {Array[]} edge - corners of the floor as X and Z. No corner points inwards.
 * @param {number} Y - the top of the stones
 * @param {number} size - metres between their middles
 */
export function layCrazyPaving(build, stones, edge, Y, size) {
  const random = createRandom(1721);
  const [xs, zs] = [0, 1].map((k) => edge.map((corner) => corner[k]));
  const points = [];
  for (let X = Math.min(...xs); X < Math.max(...xs) + size; X += size)
    for (let Z = Math.min(...zs); Z < Math.max(...zs) + size; Z += size)
      points.push([X + (random() - 0.5) * size * 0.9, Z + (random() - 0.5) * size * 0.9]);
  for (const point of points) {
    let stone = edge;
    for (const other of points) {
      const [dx, dz] = [other[0] - point[0], other[1] - point[1]];
      const far = Math.hypot(dx, dz);
      if (!far || far > size * 4) continue;
      const normal = [dx / far, dz / far];
      const middle = ((point[0] + other[0]) * normal[0] + (point[1] + other[1]) * normal[1]) / 2;
      stone = cutHalf(stone, normal, middle - 0.022);
      if (stone.length < 3) break;
    }
    if (stone.length < 3) continue;
    const material = stones[Math.floor(random() * stones.length)];
    const top = Y + random() * 0.008;
    const corners = stone.map(([X, Z]) => [X, top, Z]);
    const area = stone.reduce((sum, [X, Z], i) => {
      const [X1, Z1] = stone[(i + 1) % stone.length];
      return sum + X * Z1 - X1 * Z;
    }, 0);
    build.face(material, ...(area > 0 ? corners.reverse() : corners));
  }
}
