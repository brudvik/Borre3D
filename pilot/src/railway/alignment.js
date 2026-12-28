/**
 * @file Where the track runs, and sweeping a profile along it.
 */
import { carriesRailway } from '../core/bridges.js';
import { SCENE, vec3 } from '../core/helpers.js';
import { addMesh, buildGeometry } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/**
 * Is the point on a bridge that carries the railway?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function isOnRailwayBridge(x, y) {
  return SCENE.bridges.some(
    (bridge) => carriesRailway(bridge) && Math.hypot(bridge.at[0] - x, bridge.at[1] - y) < bridge.clear + 4,
  );
}

/**
 * Lays a track through the landscape, level across the bridges.
 *
 * @param {number[][]} line - points to pass through
 * @returns {number[][]} east, north, height and distance along the track, every fourth metre
 */
function layTrack(line) {
  const curve = new THREE.CatmullRomCurve3(
    line.map(([x, y]) => vec3(x, 0, y)),
    false,
    'centripetal',
  );
  const points = curve.getSpacedPoints(Math.round(curve.getLength() / 4)).map((p) => [p.x, p.z]);
  const ground = points.map(([x, y]) => (isOnRailwayBridge(x, y) ? null : groundHeight(x, y)));
  let distance = 0;
  points.forEach((point, i) => {
    if (i) distance += Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]);
    const around = ground.slice(Math.max(0, i - 9), i + 10).filter((height) => height !== null);
    const level = around.reduce((sum, height) => sum + height, 0) / around.length;
    point[2] = Math.max(level, ground[i] === null ? -Infinity : ground[i] - 0.05);
    point[3] = distance;
  });
  return points;
}

/**
 * A track: where it is at any distance from its start.
 *
 * @param {number[][]|function(): number[][]} line - points to pass through
 */
export function createTrack(line) {
  let laid = null;
  const points = () => (laid ??= layTrack(typeof line == 'function' ? line() : line));
  const nearest = (metresAway) => {
    let best = null;
    for (const point of points()) if (!best || metresAway(point) < metresAway(best)) best = point;
    return best[3];
  };
  const at = (s) => {
    const all = points();
    let a = 0,
      b = all.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      all[m][3] <= s ? (a = m) : (b = m);
    }
    const A = all[a],
      B = all[b],
      u = (s - A[3]) / (B[3] - A[3]);
    return [
      A[0] + (B[0] - A[0]) * u,
      A[1] + (B[1] - A[1]) * u,
      A[2] + (B[2] - A[2]) * u,
      Math.atan2(B[1] - A[1], B[0] - A[0]),
    ];
  };
  return {
    /** East, north, height and direction at a distance from the start. */
    at,
    /** Distance to the point with this east position. Only east of Skoppum, where there is one. */
    distanceAtX: (x) => nearest((point) => Math.abs(point[0] - x)),
    /** Distance to the point that is nearest to a place. */
    distanceAt: (x, y) => nearest((point) => Math.hypot(point[0] - x, point[1] - y)),
    get length() {
      return points()[points().length - 1][3];
    },
  };
}

/**
 * The Horten line around 1960, from north of Skoppum, along the first track in Horten to the harbour: standard gauge,
 * electric from 11 December 1957.
 */
export const RAILWAY = createTrack(SCENE.railway);

/** The other tracks in Horten. The first one is where the locomotive runs around its train. */
export const YARD_TRACKS = SCENE.yardTracks.map((line) => createTrack(line));

/** The track beside the Horten line at Skoppum: from north to south, and metres to the east. */
const SIDING = { from: [-2584.5, 1296], to: [-2612.5, 1043], beside: 4.7, bend: 38 };

/**
 * The track east of the Horten line at Skoppum, where the locomotive runs around its train. No drawing of the tracks
 * has been found, so it is assumed: the trains turned here, and that needs a second track.
 */
export const SKOPPUM_SIDING = createTrack(() => {
  const [from, to] = [SIDING.from, SIDING.to].map((end) => RAILWAY.distanceAt(...end));
  const points = [];
  for (let s = from; s <= to; s += 6) {
    const [x, y, , angle] = RAILWAY.at(s);
    const u = Math.min(1, (s - from) / SIDING.bend, (to - s) / SIDING.bend);
    const beside = SIDING.beside * u * u * (3 - 2 * u);
    points.push([x - Math.sin(angle) * beside, y + Math.cos(angle) * beside]);
  }
  return points;
});

/** The main line through Skoppum, until the Horten line joins it north of the station. */
export const MAIN_LINE = createTrack(SCENE.mainLine);

/** The passing track west of the main line at Skoppum. */
export const LOOP_LINE = createTrack(SCENE.loopLine);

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
