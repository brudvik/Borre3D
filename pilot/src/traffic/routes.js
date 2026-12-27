/**
 * @file Where the cars drive: the right-hand lane of Raveien and Sandeveien, in both directions.
 */

/** From the middle of the road to the middle of the lane, in metres. */
const LANE = 1.5;

/** Raveien on the other side of the railway, read from the aerial photo of 1964. */
const BEYOND_RAILWAY = [
  [366, 296],
  [357, 272],
  [346, 246],
];

/** Highest speed in metres per second. */
const CRUISE = 11;

/** How hard the drivers take a curve, in metres per second squared. */
const CURVE_GRIP = 1.7;

/**
 * Point halfway along a smooth curve through four points.
 *
 * @param {number[][]} p - the four points
 * @param {number} t - 0 at the second point, and 1 at the third
 */
function curvePoint([a, b, c, d], t) {
  return [0, 1].map(
    (i) =>
      0.5 *
      (2 * b[i] +
        (c[i] - a[i]) * t +
        (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
        (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t),
  );
}

/**
 * Points one metre apart along a smooth curve.
 *
 * @param {number[][]} line - points to pass through
 */
export function evenPoints(line) {
  const dense = [];
  for (let i = 0; i < line.length - 1; i++) {
    const four = [line[i - 1] ?? line[i], line[i], line[i + 1], line[i + 2] ?? line[i + 1]];
    for (let k = 0; k < 40; k++) dense.push(curvePoint(four, k / 40));
  }
  dense.push(line[line.length - 1]);
  const even = [dense[0]];
  let before = 0;
  for (let i = 1; i < dense.length; i++) {
    const [ax, ay] = dense[i - 1];
    const [bx, by] = dense[i];
    const length = Math.hypot(bx - ax, by - ay);
    let at = 1 - before;
    for (; at <= length; at += 1) even.push([ax + ((bx - ax) * at) / length, ay + ((by - ay) * at) / length]);
    before = length - (at - 1);
  }
  return even;
}

/**
 * Rounds off small kinks. The ends stay where they are.
 *
 * @param {number[][]} points - points one metre apart
 */
function soften(points) {
  let line = points;
  for (let pass = 0; pass < 50; pass++)
    line = line.map((point, i) => {
      if (!line[i - 1] || !line[i + 1]) return point;
      return [0, 1].map((k) => (line[i - 1][k] + 2 * point[k] + line[i + 1][k]) / 4);
    });
  return line;
}

/**
 * Makes one route: the lane to the right of a line, and the speed the curves allow.
 *
 * @param {number[][]} line - middle of the road, in the direction of travel
 * @returns {{points: number[][], speeds: number[]}} one point and one speed per metre
 */
export function createRoute(line) {
  const middle = soften(evenPoints(line));
  const direction = (i) => {
    const a = middle[Math.max(0, i - 3)];
    const b = middle[Math.min(middle.length - 1, i + 3)];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  const points = middle.map(([x, y], i) => {
    const angle = direction(i);
    return [x + Math.sin(angle) * LANE, y - Math.cos(angle) * LANE];
  });
  const speeds = middle.map((_, i) => {
    let turn = direction(Math.min(middle.length - 1, i + 4)) - direction(Math.max(0, i - 4));
    turn = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
    return Math.max(4, Math.min(CRUISE, Math.sqrt((CURVE_GRIP * 8) / Math.max(turn, 1e-3))));
  });
  // brake in time for the curve
  for (let i = speeds.length - 2; i >= 0; i--)
    speeds[i] = Math.min(speeds[i], Math.sqrt(speeds[i + 1] ** 2 + 3));
  return { points, speeds };
}

/**
 * All routes through the village.
 *
 * `raveien` goes from the railway in the northeast to the southwest, and `sandeveien` from the west to Raveien.
 *
 * @param {Object} roads - from roads.json
 */
export function createRoutes(roads) {
  const { raveien, sandeveien } = roads;
  const whole = [...BEYOND_RAILWAY, ...raveien];
  const junction = raveien.findIndex(([x]) => x < 45);
  const west = [...BEYOND_RAILWAY, ...raveien.slice(0, junction), ...[...sandeveien].reverse().slice(1)];
  return [whole, [...whole].reverse(), west, [...west].reverse()].map(createRoute);
}

/**
 * Position on a route.
 *
 * @param {Object} route - from createRoute
 * @param {number} distance - metres from the start
 * @returns {number[]} metres east and north
 */
export function pointOnRoute(route, distance) {
  const last = route.points.length - 1;
  const at = Math.max(0, Math.min(last - 1e-6, distance));
  const [a, b] = [route.points[Math.floor(at)], route.points[Math.floor(at) + 1]];
  const share = at - Math.floor(at);
  return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
}
