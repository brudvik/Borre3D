/**
 * @file Sweeps a cross section along a track: ballast, rails, platforms and wires.
 */
import { addMesh, buildGeometry } from '../core/meshes.js';
import { RAILWAY } from './alignment.js';

/**
 * Sweeps a cross section along the track.
 *
 * @param {number[][]} profile - cross section
 * @param {number} from - start along the track in metres
 * @param {number} to - end along the track in metres
 * @param {number} step - length of a step in metres
 * @param {THREE.Material} mat - material
 * @param {boolean} castShadow - cast shadows
 * @param {Object} [track] - from createTrack
 */
export function sweepAlongTrack(profile, from, to, step, mat, castShadow, track = RAILWAY) {
  const positions = [],
    uvs = [],
    indices = [],
    N = Math.ceil((to - from) / step),
    n = profile.length;
  let L = 0;
  const l = profile.map((q, i) =>
    i ? (L += Math.hypot(q[0] - profile[i - 1][0], q[1] - profile[i - 1][1])) : 0,
  );
  for (let i = 0; i <= N; i++) {
    const s = from + ((to - from) * i) / N,
      [x, y, z, r] = track.at(s);
    for (let j = 0; j < n; j++) {
      positions.push(x - Math.sin(r) * profile[j][0], z + profile[j][1], -(y + Math.cos(r) * profile[j][0]));
      uvs.push(s * 0.5, l[j] * 0.5);
      if (i && j) {
        const a = (i - 1) * n + j,
          b = i * n + j;
        indices.push(a - 1, b - 1, b, a - 1, b, a);
      }
    }
  }
  return addMesh(buildGeometry(positions, uvs, indices), mat, castShadow);
}
