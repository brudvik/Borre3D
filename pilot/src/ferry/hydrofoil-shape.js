/**
 * @file The shell of the hydrofoil boat: the hull, the high house with the wheelhouse, and the low saloon behind it.
 *
 * Measured in a printed photo of the 1960s where she lies at the jetty in Horten, with the 20.75 m of the type PT 20 as
 * the scale. X goes towards the bow, and heights are above the sea.
 */
import { paint } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';

/** The paint, after colour photos of September 1964 and of 1966. */
export const FOIL_PAINT = {
  hull: paint('#cf7a2c', { roughness: 0.45, side: 2 }),
  white: paint('#e9e9e2', { roughness: 0.45, side: 2 }),
  deck: paint('#b9bbb4', { roughness: 0.8, side: 2 }),
  steel: paint('#8d979b', { roughness: 0.4, metalness: 0.5, side: 2 }),
  dark: paint('#23282b', { roughness: 0.6 }),
  glass: paint('#2e393e', { roughness: 0.2, metalness: 0.25, side: 2 }),
};

/** The hull: metres along, the height of the keel, height and half width at the chine, and the same at the deck. */
const HULL_STATIONS = [
  [-10.1, -0.55, 0.35, 2, 1.45, 2.2],
  [-6, -0.8, 0.3, 2.25, 1.5, 2.45],
  [0, -0.85, 0.3, 2.3, 1.5, 2.5],
  [4, -0.85, 0.45, 2.05, 1.6, 2.45],
  [6.5, -0.75, 0.75, 1.55, 1.8, 2.1],
  [8.4, -0.3, 1.15, 0.9, 2, 1.4],
  [9.6, 0.65, 1.6, 0.38, 2.17, 0.68],
  [10.4, 1.75, 2.05, 0.05, 2.3, 0.08],
];

/** Half the outline of the high house from the middle of its front: metres along, and across. */
const HOUSE_OUTLINE = [
  [7.7, 0],
  [7.6, 0.75],
  [7.1, 1.45],
  [6.1, 1.98],
  [4.4, 2.28],
  [-0.4, 2.3],
];

/** The heights of the high house, and how far the walls lean in: at the front, at the sides and at the back. */
const HOUSE_RINGS = [
  [1.5, 0, 0, 0],
  [3.25, 0.05, 0.02, 0],
  [4.35, 0.45, 0.14, 0.75],
  [4.6, 0.2, 0.08, 0.55],
  [4.78, 1, 0.75, 1.2],
];

/** The cross-section of the low saloon: height, and half the width. */
const SALOON_SECTION = [
  [1.45, 2.42],
  [2.8, 2.36],
  [3.15, 2.14],
  [3.36, 1.6],
  [3.45, 0],
];

/** The low saloon from fore to aft: metres along, the share of its height over the deck, and of its width. */
const SALOON_STATIONS = [
  [2, 1, 1],
  [-7.2, 1, 1],
  [-7.6, 0.93, 0.95],
  [-8.5, 0.68, 0.8],
  [-9.3, 0.34, 0.62],
  [-9.4, 0, 0.6],
];

/**
 * Covers both sides of a shape with plates between neighbouring rows of points.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} material - its paint
 * @param {number[][][]} rows - points along, up and across, with as many in each row
 * @param {boolean} [isSoft] - whether it is rounded from row to row, and not bent
 */
function plate(build, material, rows, isSoft = false) {
  for (const e of [1, -1]) {
    for (let j = 0; j + 1 < rows[0].length; j++) {
      const strip = rows.map((row) =>
        [row[j], row[j + 1]].map(([X, Y, Z]) => new THREE.Vector3(X, Y, e * Z)),
      );
      const slopes = strip.slice(1).map(([c, d], i) => {
        const [a, b] = strip[i];
        const slope = d.clone().sub(a).cross(c.clone().sub(b));
        return slope.multiplyScalar(-e / (slope.length() || 1));
      });
      const slopeAt = (i) => {
        const [before, after] = [slopes[Math.max(0, i - 1)], slopes[Math.min(slopes.length - 1, i)]];
        return before.clone().add(after).normalize();
      };
      const [positions, uvs, normals] = [[], [], []];
      for (let i = 0; i + 1 < strip.length; i++)
        for (const [n, k] of e > 0
          ? [
              [0, 1],
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 0],
              [1, 1],
            ]
          : [
              [0, 0],
              [0, 1],
              [1, 0],
              [0, 1],
              [1, 1],
              [1, 0],
            ]) {
          const point = strip[i + n][k];
          positions.push(point.x, point.y, point.z);
          uvs.push(point.x, point.y + point.z);
          normals.push(...(isSoft ? slopeAt(i + n) : slopes[i]).toArray());
        }
      const geometry = buildGeometry(positions, uvs);
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      build.add(geometry, material, 0, 0, 0);
    }
  }
}

/**
 * A station of the hull at a place along it, with soft curves between the measured ones.
 *
 * @param {number} X - metres along
 */
function hullStation(X) {
  const last = HULL_STATIONS.length - 1;
  let i = 0;
  while (i < last - 1 && X > HULL_STATIONS[i + 1][0]) i++;
  const [p, a, b, q] = [-1, 0, 1, 2].map((n) => HULL_STATIONS[Math.min(last, Math.max(0, i + n))]);
  const t = (X - a[0]) / (b[0] - a[0]);
  const slope = (from, to, n) => ((to[n] - from[n]) / (to[0] - from[0])) * (b[0] - a[0]);
  return a.map((start, n) => {
    if (!n) return X;
    const [u, v] = [slope(p, b, n), slope(a, q, n)];
    const [t2, t3] = [t * t, t * t * t];
    return (2 * t3 - 3 * t2 + 1) * start + (t3 - 2 * t2 + t) * u + (3 * t2 - 2 * t3) * b[n] + (t3 - t2) * v;
  });
}

/**
 * Builds the hull, with its deck and the white edge round it.
 *
 * @param {Object} build - from createBuilder
 */
export function buildFoilHull(build) {
  const [from, to] = [HULL_STATIONS[0][0], HULL_STATIONS[HULL_STATIONS.length - 1][0]];
  const stations = Array.from({ length: 49 }, (_, i) => hullStation(from + ((to - from) * i) / 48));
  const rows = (pick) => stations.map(pick);
  plate(
    build,
    FOIL_PAINT.hull,
    rows(([X, keel, cY, cZ, dY, dZ]) => [
      [X, keel, 0],
      [X, cY, cZ],
      [X, dY, dZ],
    ]),
    true,
  );
  plate(
    build,
    FOIL_PAINT.white,
    rows(([X, , , , dY, dZ]) => [
      [X, dY - 0.02, dZ + 0.05],
      [X, dY + 0.13, dZ + 0.03],
    ]),
  );
  plate(
    build,
    FOIL_PAINT.deck,
    rows(([X, , , , dY, dZ]) => [
      [X, dY, dZ],
      [X, dY + 0.04, 0],
    ]),
  );
  const [X, keel, cY, cZ, dY, dZ] = stations[0];
  build.face(FOIL_PAINT.hull, [X, keel, 0], [X, cY, cZ], [X, dY, dZ], [X, dY, -dZ], [X, cY, -cZ]);
}

/**
 * A point on the wall of the high house.
 *
 * @param {number} corner - which point of the outline, where 1.5 is halfway from the second to the third
 * @param {number[]} ring - from HOUSE_RINGS
 */
function housePoint(corner, [high, front, side, back]) {
  const i = Math.min(HOUSE_OUTLINE.length - 2, Math.floor(corner));
  const t = corner - i;
  const at = ([X, Z]) => [
    X + (X < 0 ? back : -front * Math.max(0, (X - 4.4) / 3.3)),
    Z && Math.max(0, Z - side),
  ];
  const [a, b] = [at(HOUSE_OUTLINE[i]), at(HOUSE_OUTLINE[i + 1])];
  return [a[0] + (b[0] - a[0]) * t, high, a[1] + (b[1] - a[1]) * t];
}

/**
 * A pane in the wall of the high house, on both sides, a little in front of it.
 *
 * @param {Object} build - from createBuilder
 * @param {number} from - corner as for `housePoint`
 * @param {number} to - the corner where it ends
 * @param {number} [lean] - how much further aft the lower edge is, in parts of a wall
 */
function glazeHouse(build, from, to, lean = 0) {
  const [, low, high] = HOUSE_RINGS;
  const between = (t) => low.map((value, n) => value + (high[n] - value) * t);
  const [bottom, top] = [between(0.12), between(0.9)];
  const corners = [
    housePoint(from + lean, bottom),
    housePoint(to + lean, bottom),
    housePoint(to, top),
    housePoint(from, top),
  ];
  for (const e of [1, -1]) {
    const pane = corners.map(([X, Y, Z]) => [X + (X > 6 ? 0.02 : 0), Y, e * (Z + 0.02)]);
    build.face(FOIL_PAINT.glass, ...(e > 0 ? pane : pane.reverse()));
  }
}

/**
 * Builds the high house with the wheelhouse in front.
 *
 * @param {Object} build - from createBuilder
 */
export function buildFoilHouse(build) {
  const corners = HOUSE_OUTLINE.map((_, i) => i);
  const rows = HOUSE_RINGS.map((ring) => corners.map((corner) => housePoint(corner, ring)));
  plate(build, FOIL_PAINT.white, rows);
  const back = rows.map((row) => row[row.length - 1]);
  const roof = rows[rows.length - 1];
  plate(build, FOIL_PAINT.white, [back.map(([X, Y]) => [X, Y, 0]), back]);
  plate(build, FOIL_PAINT.white, [roof.map(([X, Y]) => [X, Y + 0.03, 0]), roof]);
  // the windows of the wheelhouse, and those at the side after the three narrow posts
  for (const [from, to] of [
    [0.04, 0.9],
    [1.08, 1.92],
    [2.08, 2.9],
  ])
    glazeHouse(build, from, to);
  for (const [from, to] of [
    [3.02, 3.34],
    [3.37, 3.69],
    [3.72, 3.91],
  ])
    glazeHouse(build, from, to, 0.08);
  for (const [from, to] of [
    [4.12, 4.24],
    [4.28, 4.48],
    [4.52, 4.72],
    [4.76, 4.92],
  ])
    glazeHouse(build, from, to, 0.03);
  // a window aft on each side of the middle
  const [low, high] = [
    [-0.26, 3.5],
    [0.24, 4.2],
  ];
  for (const e of [1, -1]) {
    const pane = [
      [...low, 0.15],
      [...low, 1.8],
      [...high, 1.7],
      [...high, 0.15],
    ];
    build.face(FOIL_PAINT.glass, ...pane.map(([X, Y, Z]) => [X - 0.03, Y, e * Z]));
  }
}

/**
 * Builds the low saloon with its eight windows on each side, and the cover aft of it.
 *
 * @param {Object} build - from createBuilder
 */
export function buildFoilSaloon(build) {
  const foot = SALOON_SECTION[0][0];
  const rows = SALOON_STATIONS.map(([X, up, wide]) =>
    SALOON_SECTION.map(([Y, Z]) => [X, foot + (Y - foot) * up, Z * wide]),
  );
  plate(build, FOIL_PAINT.white, rows);
  for (let i = 0; i < 8; i++) {
    const [fore, aft] = [2.95 - i * 1.24, 2.95 - i * 1.24 - (i < 7 ? 0.98 : 0.62)];
    const pane = [
      [fore - 0.24, 1.96, 2.42],
      [aft - 0.24, 1.96, 2.42],
      [aft, 2.72, 2.385],
      [fore, 2.72, 2.385],
    ];
    for (const e of [1, -1]) build.face(FOIL_PAINT.glass, ...pane.map(([X, Y, Z]) => [X, Y, e * Z]));
  }
}
