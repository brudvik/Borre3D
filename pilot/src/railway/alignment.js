/**
 * @file Where the track runs, and sweeping a profile along it.
 */
import { SCENE, vec3 } from '../core/helpers.js';
import { addMesh, buildGeometry } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** The Horten line around 1960: standard gauge, electric from 11 December 1957. */
export const RAILWAY = (() => {
  let points = null;
  const APPROACH = [
    [-2635, 817],
    [-2538, 638],
    [-2424, 525],
    [-2263, 460],
    [-2036, 464],
    [-1777, 517],
    [-1502, 464],
    [-1388, 400],
    [-1226, 254],
    [-1097, 153],
  ];
  const layTrack = () => {
    const l = [
        ...APPROACH,
        ...SCENE.railway,
        [500, 322],
        [547, 404],
        [606, 588],
        [822, 1254],
        [944, 1578],
      ].map((q) => vec3(q[0], 0, q[1])),
      c = new THREE.CatmullRomCurve3(l, false, 'centripetal');
    points = c.getSpacedPoints(Math.round(c.getLength() / 4)).map((p) => [p.x, p.z]);
    const D = points.map(([x, y]) => groundHeight(x, y));
    let s = 0;
    points.forEach((p, i) => {
      if (i) s += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]);
      p[3] = s;
      let a = 0,
        n = 0;
      for (let k = -9; k <= 9; k++)
        if (D[i + k] !== undefined) {
          a += D[i + k];
          n++;
        }
      p[2] = Math.max(a / n, D[i] - 0.05);
    });
    return points;
  };
  const at = (s) => {
    points || layTrack();
    let a = 0,
      b = points.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      points[m][3] <= s ? (a = m) : (b = m);
    }
    const A = points[a],
      B = points[b],
      u = (s - A[3]) / (B[3] - A[3]);
    return [
      A[0] + (B[0] - A[0]) * u,
      A[1] + (B[1] - A[1]) * u,
      A[2] + (B[2] - A[2]) * u,
      Math.atan2(B[1] - A[1], B[0] - A[0]),
    ];
  };
  const distanceAtX = (x) => {
    points || layTrack();
    let b = 0,
      m = 1e9;
    for (const p of points)
      if (Math.abs(p[0] - x) < m) {
        m = Math.abs(p[0] - x);
        b = p[3];
      }
    return b;
  };
  return {
    at,
    distanceAtX,
    get points() {
      return points || layTrack();
    },
  };
})();

/**
 * Sweeps a cross section along the track.
 *
 * @param {number[][]} profile - cross section
 * @param {number} from - start along the track in metres
 * @param {number} to - end along the track in metres
 * @param {number} step - length of a step in metres
 * @param {THREE.Material} mat - material
 * @param {boolean} castShadow - cast shadows
 */
export function sweepAlongTrack(profile, from, to, step, mat, castShadow) {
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
      [x, y, z, r] = RAILWAY.at(s);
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
