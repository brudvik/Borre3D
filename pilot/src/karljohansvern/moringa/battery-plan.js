/**
 * @file The plan of the battery at Møringa, built in 1870–1874: two sunken pits for guns, and between them a
 * passage of brick with loopholes and seven rooms, all of it under a bank of earth.
 *
 * X is metres to the north and Z metres to the east of the bend in the passage, and heights are above its floor. Places
 * are from the aerial photo of 18 May 1964 and the laser model of today, where the battery still stands.
 */
import { buildGeometry } from '../../core/meshes.js';

/** The bend in the front of the passage: metres east and north, and the height of the floor above the sea. */
export const BATTERY_BEND = [2526.7, 5574.2, 3.2];

/** Heights: the top of the walls, and of the earth above the passage. */
export const BATTERY_TOP = { wall: 3.5, earth: 3.66 };

/** The pits: the middle, the radius of the wall, and from where to where it goes, in degrees from east. */
export const MORINGA_PITS = [
  { at: [19.4, -4.4], radius: 4.3, from: -78, to: 165 },
  { at: [-19.2, -3.9], radius: 4.7, from: -165, to: 75 },
];

/**
 * The two halves of the passage. `turn` is their direction, and they go from `from` to `to` along it from the bend.
 * `mitre` is how much longer or shorter they are for each metre inwards. `rooms` are from and to, and `door` its
 * middle.
 */
export const GALLERY_HALVES = [
  {
    turn: 0.2277,
    from: 0,
    to: 15.5,
    mitre: -0.2159,
    door: 13.9,
    rooms: [
      [0.35, 3.75],
      [4.15, 7.45],
      [7.85, 11.15],
      [11.55, 15.1],
    ],
  },
  {
    turn: -0.1974,
    from: -12.75,
    to: 0,
    mitre: 0.2159,
    door: -11.15,
    rooms: [
      [-12.35, -8.55],
      [-8.15, -4.45],
      [-4.05, -0.35],
    ],
  },
];

/** Metres inwards from the front: the passage, the rooms and the wall behind them. */
export const GALLERY_DEPTHS = { passage: 0.6, partition: 2.5, rooms: 2.95, back: 5.6 };

/**
 * Where a point of one half is, as X and Z of the battery.
 *
 * @param {Object} half - one of GALLERY_HALVES
 * @param {number} s - metres along it from the bend
 * @param {number} d - metres inwards from the front
 */
export function galleryPoint({ turn }, s, d) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return [s * cos + d * sin, d * cos - s * sin];
}

/**
 * A surface between two lines with the same number of points.
 *
 * @param {number[][]} first - points X, Y and Z
 * @param {number[][]} second - the points that they are joined to
 */
export function ruledSurface(first, second) {
  const positions = [];
  const uvs = [];
  let along = 0;
  for (let i = 1; i < first.length; i++) {
    const next = along + Math.hypot(...first[i].map((value, k) => value - first[i - 1][k]));
    const wide = Math.hypot(...second[i].map((value, k) => value - first[i][k]));
    const corners = [
      [first[i - 1], 0, along],
      [second[i - 1], wide, along],
      [second[i], wide, next],
      [first[i], 0, next],
    ];
    for (const k of [0, 1, 2, 0, 2, 3]) {
      positions.push(...corners[k][0]);
      uvs.push(corners[k][1], corners[k][2]);
    }
    along = next;
  }
  return buildGeometry(positions, uvs);
}
