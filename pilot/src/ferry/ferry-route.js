/**
 * @file The way over the fjord: out from Horten, south of Jeløya, and north into the harbour of Moss.
 */
import { BERTHS, besideBerth } from './berths.js';

/** Where the ship turns, in metres east and north. The straight parts by the quays come in addition. */
const SEA_MARKS = [
  [2330, 3105],
  [4300, 2830],
  [6800, 2720],
  [9400, 2790],
  [10750, 3270],
  [11270, 3900],
];

/** Metres straight out from each berth before the ship may turn. */
const STRAIGHT = { near: 100, far: 190 };

/** Metres between the points of the way. */
const ROUTE_STEP = 10;

/** Seconds before the ship moves, and seconds to gain speed and to lose it again. */
const PACE = { wait: 14, gain: 150, lose: 260 };

/** Metres each ship keeps to starboard, so that they pass port to port, and the share of the way before that. */
const PASSING = { aside: 110, from: 0.115 };

/**
 * Draws a soft line through some points.
 *
 * @param {number[][]} marks - metres east and north
 * @param {number} step - metres between the points of the line
 * @returns {{points: number[][], length: number}} points with the same distance between them
 */
export function softLine(marks, step) {
  const curve = new THREE.CatmullRomCurve3(
    marks.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    'centripetal',
  );
  curve.arcLengthDivisions = marks.length * 60;
  const length = curve.getLength();
  const count = Math.max(2, Math.ceil(length / step));
  return { points: curve.getSpacedPoints(count).map(({ x, y }) => [x, y]), length };
}

/**
 * The place at a distance along a line.
 *
 * @param {{points: number[][], length: number}} line - from softLine
 * @param {number} distance - metres from the start; outside the line it goes on straight ahead
 */
export function placeOnLine({ points, length }, distance) {
  const at = (distance / length) * (points.length - 1);
  const i = Math.max(0, Math.min(points.length - 2, Math.floor(at)));
  const [a, b] = [points[i], points[i + 1]];
  return [a[0] + (b[0] - a[0]) * (at - i), a[1] + (b[1] - a[1]) * (at - i)];
}

/** The way from the ramp in Horten to the ramp in Moss, as drawn when it is first needed. */
let ferryRoute = null;

/** The whole way over the fjord. */
export function wholeRoute() {
  if (ferryRoute) return ferryRoute;
  // a little away from the quay, so that the side of the ship comes free of its corner
  const straight = (berth) => [0, STRAIGHT.near, STRAIGHT.far].map((d) => besideBerth(berth, d, -0.045 * d));
  const marks = [...straight(BERTHS[0]), ...SEA_MARKS, ...straight(BERTHS[1]).reverse()];
  ferryRoute = softLine(marks, ROUTE_STEP);
  return ferryRoute;
}

/**
 * How far a ship has come since it left, as a share of the way, and its speed as a share of full speed.
 *
 * @param {number} since - seconds since the departure
 * @param {number} takes - seconds from berth to berth
 * @returns {{share: number, pace: number}}
 */
function progressAt(since, takes) {
  const { wait, gain, lose } = PACE;
  const time = Math.max(0, Math.min(takes, since) - wait);
  const total = takes - wait;
  const whole = total - (gain + lose) / 2;
  if (time < gain) return { share: time ** 2 / (2 * gain) / whole, pace: time / gain };
  const left = total - time;
  if (left < lose) return { share: 1 - left ** 2 / (2 * lose) / whole, pace: left / lose };
  return { share: (time - gain / 2) / whole, pace: 1 };
}

/**
 * Where a ship is on the way, and how it points.
 *
 * @param {number} from - the side it left: 0 for Horten and 1 for Moss
 * @param {number} since - seconds since the departure
 * @param {number} reach - half the length of the ship in metres
 * @param {number} takes - seconds from berth to berth
 * @returns {Object} middle of the ship `x` and `y`, the `angle` towards the end with the bridge in radians, and `pace`
 */
export function sailingPlace(from, since, reach, takes) {
  const route = wholeRoute();
  const { share, pace } = progressAt(since, takes);
  const way = route.length - 2 * reach;
  const place = (part) => {
    const forward = from ? 1 - part : part;
    const [x, y] = placeOnLine(route, reach + way * forward);
    const [px, py] = placeOnLine(route, reach + way * forward + 6);
    const angle = Math.atan2(py - y, px - x);
    // to starboard of the middle of the way, except near the berths
    const open = Math.max(0, Math.min(1, forward / PASSING.from, (1 - forward) / PASSING.from));
    const aside = PASSING.aside * open * open * (3 - 2 * open) * (from ? -1 : 1);
    return [x + Math.sin(angle) * aside, y - Math.cos(angle) * aside, angle];
  };
  const [x, y] = place(share);
  const step = 0.0004;
  const [back, ahead] = [place(share - step), place(share + step)];
  const course = Math.atan2(ahead[1] - back[1], ahead[0] - back[0]);
  // the end with the bridge points back to Horten all the way
  return { x, y, angle: from ? course : course + Math.PI, pace };
}
