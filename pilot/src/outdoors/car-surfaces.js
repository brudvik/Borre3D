/**
 * @file The sheet metal and the glass of a car: a body and a cabin that are bent from smooth curves, with openings for
 * the wheels and the windows.
 */
import { WHEEL_ARCH, WHEEL } from './car-shapes.js';

/** Share of a section, from the middle of the top, where the shoulder of the body meets the side. */
const BODY_SHOULDER = 0.62;

/** Rows of the cabin, as shares from its lower to its upper edge. The windows lie between two of them. */
const [CABIN_ROWS, WINDOW_FROM, WINDOW_TO] = [[-0.16, 0.07, 0.35, 0.65, 0.91, 1], 0.07, 0.91];

/** Rows of the roof, from its edge to the middle. */
const ROOF_ROWS = 5;

/** Goes evenly from `a` to `b` while `t` goes from 0 to 1. */
const mix = (a, b, t) => a + (b - a) * t;

/**
 * A smooth curve through some points, which never swings past them.
 *
 * @param {number[][]} points - places and values
 * @returns {function(number): number} the value at a place
 */
function smoothCurve(points) {
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => {
    const [before, after] = [slopes[i - 1] ?? slopes[i], slopes[i] ?? slopes[i - 1]];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return (x) => {
    if (x <= points[0][0]) return points[0][1];
    let i = 0;
    while (i < points.length - 2 && x > points[i + 1][0]) i++;
    const [[x0, y0], [x1, y1]] = [points[i], points[i + 1]];
    const [long, t] = [x1 - x0, Math.min(1, (x - x0) / (x1 - x0))];
    const [t2, t3] = [t * t, t * t * t];
    return (
      y0 * (2 * t3 - 3 * t2 + 1) +
      tangents[i] * long * (t3 - 2 * t2 + t) +
      y1 * (3 * t2 - 2 * t3) +
      tangents[i + 1] * long * (t3 - t2)
    );
  };
}

/**
 * A sheet from rows of points.
 *
 * @param {number[][][]} rows - points `[x, y, z]`
 * @param {function(number, number): boolean} [isOpen] - says which squares are left out, by column and row
 */
export function sheetOf(rows, isOpen = () => false) {
  const [positions, uvs, faces] = [[], [], []];
  const across = rows[0].length;
  rows.forEach((row, j) =>
    row.forEach((point, i) => {
      positions.push(...point);
      uvs.push(i / (across - 1), j / (rows.length - 1));
      if (i == across - 1 || j == rows.length - 1 || isOpen(i, j)) return;
      const k = j * across + i;
      faces.push(k, k + 1, k + across, k + 1, k + across + 1, k + across);
    }),
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Moves a point out from a surface.
 *
 * @param {function(number, number): number[]} surface - point at two parameters
 * @param {number} u - first parameter
 * @param {number} v - second parameter
 * @param {number} out - metres, or 0
 */
function liftedPoint(surface, u, v, out) {
  const point = surface(u, v);
  if (!out) return point;
  const step = 0.004;
  const [a, b] = [surface(u + step, v), surface(u, v + step)].map((other) =>
    new THREE.Vector3(...other).sub(new THREE.Vector3(...point)),
  );
  const normal = a.cross(b).normalize();
  const middle = new THREE.Vector3(point[0] * 0.3, 0.7, 0);
  if (normal.dot(new THREE.Vector3(...point).sub(middle)) < 0) normal.negate();
  return point.map((value, i) => value + normal.getComponent(i) * out);
}

/**
 * The body below the windows.
 *
 * @param {Object} shape - from CAR_SHAPES
 * @returns {{at: Function, ends: number[], sheet: THREE.BufferGeometry, caps: THREE.BufferGeometry[]}} a function for
 *   points on the body, where it ends, and its sheets
 */
export function bendBody(shape) {
  const [top, half, sill, wings, bonnet] = ['top', 'half', 'sill', 'wings', 'bonnet'].map((name) =>
    smoothCurve(shape[name]),
  );
  const ends = [shape.top[0][0], shape.top[shape.top.length - 1][0]];
  /** A point at `x` metres ahead. `a` goes from -1 at the left sill over the middle, 0, to 1 at the right sill. */
  const at = (x, a) => {
    let low = sill(x);
    if (!shape.freeWings)
      for (const hub of shape.wheels) {
        const away = Math.abs(x - hub);
        if (away < WHEEL_ARCH) low = Math.max(low, WHEEL + Math.sqrt(WHEEL_ARCH * WHEEL_ARCH - away * away));
      }
    const [wide, high, share] = [half(x), top(x), Math.abs(a)];
    const waist = Math.max(Math.min(shape.waist, high - 0.1), low + 0.03);
    if (share > BODY_SHOULDER) {
      const t = (share - BODY_SHOULDER) / (1 - BODY_SHOULDER);
      return [x, mix(waist, low, t), Math.sign(a) * wide * (1 - 0.055 * t * t)];
    }
    const angle = ((share / BODY_SHOULDER) * Math.PI) / 2;
    const z = Math.sin(angle) ** 0.72;
    const y = Math.cos(angle) ** 0.6;
    const rise = wings(x) * Math.exp(-(((z - 0.8) / 0.17) ** 2)) + bonnet(x) * (1 - smooth(0.4, 0.66, z));
    return [x, waist + (high - waist) * y + rise * y, Math.sign(a) * wide * z];
  };
  const places = new Set();
  for (let i = 0; i <= 26; i++) places.add(mix(ends[0], ends[1], (1 - Math.cos((i / 26) * Math.PI)) / 2));
  for (const hub of shape.wheels)
    for (const turn of [-1, -0.97, -0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85, 0.97, 1])
      places.add(hub + turn * WHEEL_ARCH);
  const stations = [...places].sort((p, q) => p - q).filter((x, i, all) => !i || x - all[i - 1] > 0.008);
  const across = [];
  for (let i = -13; i <= 13; i++)
    across.push(
      Math.sign(i) *
        (Math.abs(i) <= 9 ? (Math.abs(i) / 9) * BODY_SHOULDER : mix(BODY_SHOULDER, 1, (Math.abs(i) - 9) / 4)),
    );
  const rows = stations.map((x) => across.map((a) => at(x, a)));
  const caps = [rows[0], rows[rows.length - 1]].map((row, i) => {
    const flat = row.map(([x, y, z]) => [x + (i ? 0.012 : -0.012), mix(y, row[0][1] + 0.01, 0.94), z * 0.06]);
    return sheetOf(i ? [row, flat] : [flat, row]);
  });
  return { at: (x, a, out = 0) => liftedPoint(at, x, a, out), ends, sheet: sheetOf(rows), caps };
}

/**
 * Goes smoothly from 0 to 1 between two values.
 *
 * @param {number} from - gives 0
 * @param {number} to - gives 1
 * @param {number} value - in between
 */
function smooth(from, to, value) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/**
 * The cabin with openings for the windows, the roof, and the panes.
 *
 * @param {Object} cabin - from CAR_SHAPES
 * @returns {{posts: THREE.BufferGeometry, roof: THREE.BufferGeometry, panes: Object[]}} the sheets, and for each window
 *   its glass, the metal around its round corners, and the bright line along its edge
 */
export function bendCabin({ low, high, crown, front, back, half, bow, hunch, windows }) {
  const middle = (front[0] + back[0]) / 2;
  const long = (front[0] - back[0]) / 2;
  const wide = (t) => mix(half[0], half[1], t);
  // below the edge, the sheets go straight down into the body
  const lean = ([low, high], t) => mix(low, high, Math.max(0, t));
  const bulge = (t) => hunch * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  const ahead = (v) => (t) => [lean(front, t) - bow * v * v + 0.015 * Math.sin(Math.PI * t), wide(t) * v];
  const behind = (v) => (t) => [lean(back, t) + bow * v * v - bulge(t), wide(t) * v];
  const beside = (x0, x1) => (t) => {
    const x = mix(x0, x1, t);
    return [x, wide(t) * (1 - 0.045 * ((x - middle) / long) ** 2)];
  };
  // from the middle of the front, along one side, to the middle of the back
  const columns = [];
  const panes = [];
  const openFrom = (add) => {
    const first = columns.length;
    add();
    panes.push([first, columns.length - 1]);
  };
  openFrom(() => {
    for (const v of [0, 0.22, 0.44, 0.65, 0.84]) columns.push(ahead(v));
  });
  columns.push(ahead(0.94));
  for (const [b0, b1, t0, t1] of windows)
    openFrom(() => {
      for (const s of [0, 0.33, 0.67, 1]) columns.push(beside(mix(b0, b1, s), mix(t0, t1, s)));
    });
  const last = windows[windows.length - 1];
  columns.push(beside(mix(last[1], back[0] + bow, 0.55), mix(last[3], back[1] + bow, 0.55)));
  columns.push(behind(0.93));
  openFrom(() => {
    for (const v of [0.74, 0.5, 0.25, 0]) columns.push(behind(v));
  });
  const count = columns.length;
  // both sides, as one ring from the middle of the front and round to it again
  const ring = [...columns, ...columns.slice(1, -1).reverse(), columns[0]];
  const side = (i) => (i < count ? 1 : -1);
  const at = (u, t) => {
    const i = Math.min(ring.length - 2, Math.max(0, Math.floor(u)));
    const [[ax, az], [bx, bz]] = [ring[i](t), ring[i + 1](t)];
    const [p, q] = [az * side(i), bz * side(i + 1)];
    return [mix(ax, bx, u - i), mix(low, high, t), mix(p, q, u - i)];
  };
  const isPane = (i) =>
    panes.some(([a, b]) => (i >= a && i < b) || (i >= 2 * (count - 1) - b && i < 2 * (count - 1) - a));
  const rows = CABIN_ROWS.map((t) => ring.map((_, i) => at(i, t)));
  const posts = sheetOf(
    rows,
    (i, j) => isPane(i) && CABIN_ROWS[j] >= WINDOW_FROM && CABIN_ROWS[j] < WINDOW_TO,
  );
  const edge = rows[rows.length - 1];
  const spine = (front[1] + back[1]) / 2;
  const roofRows = [];
  for (let j = 0; j <= ROOF_ROWS; j++) {
    const turn = ((j / ROOF_ROWS) * Math.PI) / 2;
    const [close, up] = [Math.cos(turn), Math.sin(turn)];
    roofRows.push(edge.map(([x, y, z]) => [mix(spine, x, close), y + crown * up, z * close]));
  }
  const spans = panes.flatMap(([a, b]) => {
    if (a == 0) return [[-b, b]];
    if (b == count - 1) return [[a, 2 * (count - 1) - a]];
    return [
      [a, b],
      [2 * (count - 1) - b, 2 * (count - 1) - a],
    ];
  });
  const turns = 2 * (count - 1);
  const around = (u, t) => at((u + turns) % turns, t);
  return { posts, roof: sheetOf(roofRows), panes: spans.map((span) => cutPane(around, span)) };
}

/**
 * One window: glass that follows the cabin, metal in the corners, and a bright line around.
 *
 * @param {function(number, number): number[]} around - point on the cabin
 * @param {number[]} span - first and last column
 */
function cutPane(around, [from, to]) {
  const place = (s, t, out) =>
    liftedPoint(
      (u, v) => around(u, v),
      mix(from, to, (s + 1) / 2),
      mix(WINDOW_FROM, WINDOW_TO, (t + 1) / 2),
      out,
    );
  const parts = Math.max(3, Math.round(to - from));
  const glass = [];
  for (let j = 0; j <= 4; j++) {
    const row = [];
    for (let i = 0; i <= parts; i++) row.push(place((2 * i) / parts - 1, j / 2 - 1, -0.006));
    glass.push(row);
  }
  const [a, b] = [place(-1, 0, 0), place(1, 0, 0)];
  const [halfWide, halfHigh] = [
    Math.max(0.2, Math.hypot(a[0] - b[0], a[2] - b[2]) / 2),
    Math.abs(place(0, 1, 0)[1] - place(0, -1, 0)[1]) / 2,
  ];
  const round = 0.075;
  const edge = (inset) => {
    const points = [];
    const [w, h] = [halfWide - inset, halfHigh - inset];
    for (const [x, y, start] of [
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
      [1, -1, 3],
    ])
      for (let k = 0; k <= 4; k++) {
        const turn = ((start + k / 4) * Math.PI) / 2;
        points.push([
          (x * (w - round) + Math.cos(turn) * round) / halfWide,
          (y * (h - round) + Math.sin(turn) * round) / halfHigh,
        ]);
      }
    return [...points, points[0]];
  };
  const inner = edge(0.012);
  const outer = inner.map(([s, t]) => {
    const reach = Math.max(Math.abs(s), Math.abs(t));
    return [s / reach, t / reach];
  });
  const line = edge(0.026);
  const trace = (points, out) => points.map(([s, t]) => place(s, t, out));
  return {
    glass: sheetOf(glass),
    corners: sheetOf([trace(outer, 0.001), trace(inner, 0.001)]),
    line: sheetOf([trace(inner, 0.004), trace(line, 0.004)]),
  };
}
