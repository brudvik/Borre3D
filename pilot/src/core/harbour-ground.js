/**
 * @file The ground in the harbour of Åsgårdstrand as in 1960. The heights were measured from the air in our time, when
 * the piers are wide banks of stones. Here they are set back to deep water with piers of masonry in it.
 */

/** Depth of the basin in metres. The water has height 0. */
const BASIN = -2.3;

/** Height of the quay in metres. */
export const QUAY = 1.85;

/** The front of the quay, from the northern pier to the slipway, and from the slipway to the southern pier. */
export const QUAY_FRONTS = [
  [
    [420, -3545.3],
    [426, -3558.7],
    [432.6, -3574.5],
    [439.3, -3593],
  ],
  [
    [442.7, -3599.3],
    [450, -3615.3],
    [465.3, -3646],
    [472.6, -3664.6],
  ],
];

/** The sea wall south of the harbour. */
export const SEA_WALL = [
  [473.3, -3669.5],
  [486.7, -3700],
  [501.4, -3735],
];

/** Middle of the slipway: from the ground on the quay down into the water. */
export const SLIPWAY = [
  [429.5, -3602.2],
  [443.5, -3595.2],
];

/** Front of the quay at Steinbrygga, along the inside of the southern arm. */
export const MOLE_QUAY = [
  [588, -565.6],
  [603, -577.6],
  [620, -592],
  [634, -603.6],
  [641, -607.6],
];

/** Deep water in front of that quay, as for `levelGardens`. The heights from our time slope down there. */
export const MOLE_BASIN = [
  -2.2,
  [
    ...MOLE_QUAY.map(([x, y]) => [x - 0.4, y - 0.5]),
    ...MOLE_QUAY.map(([x, y]) => [x + 2.8, y + 3.5]).reverse(),
  ],
];

/** Edges of areas, and the height inside in metres. The last that covers a point counts. */
const AREAS = [
  // the sea around the harbour and in it
  {
    height: BASIN,
    line: [
      [416, -3547],
      [435, -3594],
      [446, -3615],
      [468, -3665],
      [474.5, -3668.5],
      [497, -3674],
      [640, -3680],
      [660, -3420],
      [530, -3430],
      [470, -3515],
      [470, -3505],
      [440, -3527],
      [424, -3541],
    ],
  },
  // the filled ground, which ends a little behind the front because the grid is coarse
  {
    height: QUAY - 0.08,
    line: [
      [409.5, -3549.5],
      [417.1, -3548.2],
      [423.2, -3561],
      [436.4, -3592.4],
      [424.5, -3598.6],
      [418, -3580],
    ],
  },
  {
    height: QUAY - 0.08,
    line: [
      [428, -3606],
      [439.8, -3602],
      [447.2, -3616.5],
      [462.5, -3647],
      [470, -3664.5],
      [452, -3664],
      [437, -3628],
    ],
  },
  // under the slipway
  {
    height: -1.2,
    line: [
      [432, -3605],
      [448, -3597.5],
      [446, -3591.5],
      [430, -3599],
    ],
  },
];

/**
 * Is a point inside an edge?
 *
 * @param {number[][]} line - corners in metres
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function isWithin(line, x, y) {
  let inside = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const [[a, b], [c, d]] = [line[i], line[j]];
    if (b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside;
  }
  return inside;
}

/**
 * Sets the heights in a grid as they were in 1960.
 *
 * @param {Object} grid - terrain grid with its heights in centimetres
 */
export function levelHarbour(grid) {
  const { x0, y0, d, nx, ny, H } = grid;
  if (x0 > 660 || x0 + nx * d < 410 || y0 < -3680 || y0 - ny * d > -3500 || d > 5) return;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      for (const { height, line } of AREAS)
        if (isWithin(line, x0 + i * d, y0 - j * d)) H[j * nx + i] = Math.round(height * 100);
}

/**
 * The height of a level or sloping garden.
 *
 * @param {number|number[][]} height - metres above the sea, or three places `[x, y, height]` on the slope
 * @returns {function(number, number): number} gives the height from metres east and north
 */
function gardenSlope(height) {
  if (typeof height == 'number') return () => height;
  const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = height;
  const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  const east = ((bz - az) * (cy - ay) - (cz - az) * (by - ay)) / area;
  const north = ((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / area;
  return (x, y) => az + (x - ax) * east + (y - ay) * north;
}

/**
 * Sets the heights in a grid where a garden was levelled or filled.
 *
 * @param {Object} grid - terrain grid with its heights in centimetres
 * @param {Array[]} gardens - the height as for `gardenSlope`, and the edge of the area
 */
export function levelGardens({ x0, y0, d, nx, ny, H }, gardens) {
  if (d > 5) return;
  for (const [height, line] of gardens) {
    const slope = gardenSlope(height);
    const [xs, ys] = [line.map(([x]) => x), line.map(([, y]) => y)];
    const [left, right] = [Math.min(...xs), Math.max(...xs)].map((x) => (x - x0) / d);
    const [top, bottom] = [Math.max(...ys), Math.min(...ys)].map((y) => (y0 - y) / d);
    for (let j = Math.max(0, Math.ceil(top)); j <= Math.min(ny - 1, bottom); j++)
      for (let i = Math.max(0, Math.ceil(left)); i <= Math.min(nx - 1, right); i++)
        if (isWithin(line, x0 + i * d, y0 - j * d))
          H[j * nx + i] = Math.round(slope(x0 + i * d, y0 - j * d) * 100);
  }
}
