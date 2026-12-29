/**
 * @file Where the tracks run, and how high they lie.
 */
import { carriesRailway } from '../core/bridges.js';
import { SCENE, vec3 } from '../core/helpers.js';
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
 * Position and direction on the smooth curve between two points of a track.
 *
 * @param {number[][]} all - from layTrack
 * @param {number} i - the point before
 * @param {number} u - the part of the way to the next point
 * @returns {number[]} east, north and direction
 */
function curveBetween(all, i, u) {
  const [a, b] = [all[i], all[i + 1]];
  const [before, after] = [all[i - 1] ?? a, all[i + 2] ?? b];
  const length = b[3] - a[3];
  const value = [];
  const slope = [];
  for (const k of [0, 1]) {
    const leaving = ((b[k] - before[k]) / (b[3] - before[3])) * length;
    const arriving = ((after[k] - a[k]) / (after[3] - a[3])) * length;
    const way = b[k] - a[k];
    const [square, cube] = [3 * way - 2 * leaving - arriving, leaving + arriving - 2 * way];
    value.push(a[k] + u * (leaving + u * (square + u * cube)));
    slope.push(leaving + u * (2 * square + u * 3 * cube));
  }
  return [...value, Math.atan2(slope[1], slope[0])];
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
    const [east, north, angle] = curveBetween(all, a, u);
    return [east, north, A[2] + (B[2] - A[2]) * u, angle];
  };
  return {
    /** East, north, height and direction at a distance from the start. */
    at,
    /** Distance to the point with this east position. Only east of Skoppum, where there is one. */
    distanceAtX: (x) => nearest((point) => Math.abs(point[0] - x)),
    /** Distance to the point that is nearest to a place. */
    distanceAt: (x, y) => {
      const s = nearest((point) => Math.hypot(point[0] - x, point[1] - y));
      const [east, north, , angle] = at(s);
      const ahead = (x - east) * Math.cos(angle) + (y - north) * Math.sin(angle);
      return Math.max(0, Math.min(points()[points().length - 1][3], s + Math.max(-2, Math.min(2, ahead))));
    },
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
