/**
 * @file Where the tracks run, and how high they lie.
 */
import { carriesRailway } from '../core/bridges.js';
import { SCENE, vec3 } from '../core/helpers.js';
import { groundHeight } from '../core/terrain.js';
import { ASPHALT_TOP, sunkInStreet } from './crossings.js';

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

/** Where the ground lifts a track, the lift is this much less at the next point, in metres, so that no step is made. */
const LIFT_STEP = 0.05;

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
  const levels = points.map((_, i) => {
    // as many points on both sides, so that two tracks that meet end to end do so at the same height
    const reach = Math.min(9, i, points.length - 1 - i);
    const around = ground.slice(i - reach, i + reach + 1).filter((height) => height !== null);
    return around.reduce((sum, height) => sum + height, 0) / around.length;
  });
  const lifts = levels.map((level, i) => (ground[i] === null ? 0 : Math.max(0, ground[i] - 0.05 - level)));
  let distance = 0;
  points.forEach((point, i) => {
    if (i) distance += Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]);
    point[2] = levels[i];
    for (let k = -9; k <= 9; k++)
      point[2] = Math.max(point[2], levels[i] + (lifts[i + k] ?? 0) - Math.abs(k) * LIFT_STEP);
    const sunk = sunkInStreet(...point);
    if (sunk) point[2] += (ground[i] - ASPHALT_TOP - point[2]) * sunk;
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
 * @param {number[][]} line - points to pass through
 */
export function createTrack(line) {
  let laid = null;
  const points = () => (laid ??= layTrack(line));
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
 * The track that a road crosses at a place, and how far along it that is.
 *
 * @param {Object[]} tracks - from createTrack
 * @param {number[]} at - metres east and north
 * @returns {Array} the track, and the distance along it in metres
 */
export function trackAt(tracks, at) {
  const places = tracks.map((track) => {
    const s = track.distanceAt(...at);
    const [x, y] = track.at(s);
    return [track, s, Math.hypot(x - at[0], y - at[1])];
  });
  return places.reduce((best, place) => (place[2] < best[2] ? place : best)).slice(0, 2);
}

/**
 * The Horten line around 1960, from north of Skoppum, along the first track in Horten to the harbour: standard gauge,
 * electric from 11 December 1957.
 */
export const RAILWAY = createTrack(SCENE.railway);

/**
 * The main line from north of Kopstad, past Nykirke station, until where the page begins to draw the Horten line. It
 * follows the photos of 1954 and 1964, and the bed that the laser heights of today show.
 */
export const NORTH_LINE = createTrack(SCENE.northLine);

/** The other tracks in Horten. The first one is where the locomotive runs around its train. */
export const YARD_TRACKS = SCENE.yardTracks.map((line) => createTrack(line));

/** The track east of the Horten line at Skoppum, where the locomotive runs around its train. */
export const SKOPPUM_SIDING = createTrack(SCENE.sidingLine);

/**
 * The main line from Dal, past Adal station and through Skoppum, until the Horten line joins it north of the station.
 * All five tracks at Skoppum were traced in the aerial photo of 18 May 1964, and the laser heights of today show the
 * beds of three of them.
 */
export const MAIN_LINE = createTrack(SCENE.mainLine);

/** The passing track west of the main line at Skoppum. */
export const LOOP_LINE = createTrack(SCENE.loopLine);

/** The goods track, farthest west at Skoppum. It ends beside the loading ramp. */
export const GOODS_LINE = createTrack(SCENE.goodsLine);

/**
 * The passing track west of the main line at Adal station. The tracks there are measured in the aerial photo of 1960,
 * and the two points are where the photo shows that the gravel narrows.
 */
export const ADAL_LOOP = createTrack(SCENE.adalLoop);

/** The goods track at Adal station. It ends in front of the goods house (photos of 1951 and 1960). */
export const ADAL_SIDING = createTrack(SCENE.adalSiding);

/** The passing track east of the main line at Nykirke station. All three tracks there are seen in the photo of 1964. */
export const NYKIRKE_LOOP = createTrack(SCENE.nykirkeLoop);

/** The goods track at Nykirke station, farthest east. Both its ends join the passing track. */
export const NYKIRKE_GOODS = createTrack(SCENE.nykirkeGoods);
