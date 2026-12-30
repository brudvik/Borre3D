/**
 * @file The moves of the locomotive when it runs around its train at Skoppum and in Horten.
 *
 * It draws forward past the points, goes back on the track beside the train, and forward again to the other end of the
 * coaches. The aerial photo of 1964 shows the tracks in both places. At Skoppum it is assumed that the locomotive used
 * the one east of the train.
 */
import { RAILWAY, SKOPPUM_SIDING, YARD_TRACKS } from './alignment.js';

/** Metres past the points before the locomotive can go the other way. */
const PAST_POINTS = 15;

/** Metres between two points of a move. */
const MOVE_STEP = 2;

/**
 * Points along a track, from one distance to another.
 *
 * @param {Object} track - from createTrack
 * @param {number} from - metres along the track
 * @param {number} to - metres along the track; may be less than from
 * @returns {number[][]} east, north and height
 */
function stretch(track, from, to) {
  const steps = Math.max(1, Math.round(Math.abs(to - from) / MOVE_STEP));
  return Array.from({ length: steps + 1 }, (_, i) => track.at(from + ((to - from) * i) / steps).slice(0, 3));
}

/**
 * One move, with the distance to each of its points.
 *
 * @param {number[][]} points - east, north and height
 * @param {number} way - 1 when the locomotive runs towards Horten, and -1 the other way
 */
function createMove(points, way) {
  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    distances.push(distances[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  return { points, distances, way, length: distances[distances.length - 1] };
}

/**
 * Where the locomotive is during a move.
 *
 * @param {Object} move - from createMove
 * @param {number} along - metres from its start; may be a little outside
 * @returns {number[]} east, north and height
 */
export function pointOfMove({ points, distances }, along) {
  let i = 1;
  while (i < points.length - 1 && distances[i] < along) i++;
  const u = (along - distances[i - 1]) / (distances[i] - distances[i - 1] || 1);
  return points[i].map((value, k) => points[i - 1][k] + (value - points[i - 1][k]) * u);
}

/**
 * The three moves at one end of the line.
 *
 * @param {Object} siding - the track beside the train, from createTrack
 * @param {number} middle - distance to the middle of the coaches
 * @param {number} reach - metres from there to the middle of the locomotive
 * @param {number} direction - 1 when the train came towards Horten
 */
function movesAround(siding, middle, reach, direction) {
  const joints = [0, siding.length].map((s) => RAILWAY.distanceAt(...siding.at(s)));
  const beside = stretch(siding, 0, siding.length);
  const [ahead, behind] = direction > 0 ? [joints[1], joints[0]] : joints;
  const turnAhead = ahead + PAST_POINTS * direction;
  const turnBehind = behind - PAST_POINTS * direction;
  if (direction > 0) beside.reverse();
  // the ends of the siding lie on the main track
  const back = [
    ...stretch(RAILWAY, turnAhead, ahead),
    ...beside.slice(1, -1),
    ...stretch(RAILWAY, behind, turnBehind),
  ];
  return [
    createMove(stretch(RAILWAY, middle + reach * direction, turnAhead), direction),
    createMove(back, -direction),
    createMove(stretch(RAILWAY, turnBehind, middle - reach * direction), direction),
  ];
}

/**
 * The moves at Skoppum and in Horten.
 *
 * @param {number[]} stops - distances to the middle of the coaches at each stop
 * @param {number} reach - metres from there to the middle of the locomotive
 */
export function planRounds(stops, reach) {
  return [
    movesAround(SKOPPUM_SIDING, stops[0], reach, -1),
    movesAround(YARD_TRACKS[0], stops[stops.length - 1], reach, 1),
  ];
}
