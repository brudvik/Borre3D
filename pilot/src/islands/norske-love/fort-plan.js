/**
 * @file The plan of the fort Norske Løve on Vealøs, in metres from its middle: X to the east, Z to the south, and
 * heights above the sea.
 *
 * The outlines are from the aerial photo of 18 May 1964. The heights are those of today, measured with laser from the
 * air. The level of the yard and of the rooms is assumed.
 */
import { paint } from '../../core/materials.js';
import { obstacles } from '../../core/meshes.js';
import { STONE } from '../../shading/masonry.js';

/** The middle of the fort in metres east and north. */
export const FORT_AT = [2246.8, 6642];

/**
 * The ring: how far apart the middles of its two half circles are from the centre, the radius outside and inside, and
 * the straight front in the south: its ends along X and how far south it stands.
 */
export const FORT_RING = { half: 14, outer: 21.5, inner: 13.5, front: [-21.8, 20.2, 24.1] };

/** The bottom of the moat, the yard, the deck over the ring, and the roof over the part between ring and barracks. */
export const LOVE_LEVELS = { moat: 4, yard: 7.2, deck: 12.6, link: 13.5 };

/** The barracks: ends along X, sides along Z, the eaves, the ridge, and the roofs over the two round ends. */
export const FORT_BARRACKS = {
  ...{ x: [-16.4, 16.7], z: [-8.2, 4.3], eaves: 16.6, ridge: 21.4 },
  ends: { deep: 5.8, west: 16.2, east: 13.9 },
};

/** The round tower: its middle, the radius outside and inside, and the height of the platform on top. */
export const LOVE_TOWER = { X: 3.9, Z: 6.9, outer: 2.35, inner: 1.95, top: 22.3 };

/** The direction of the gate from the middle of the western half circle, in radians from east towards north. */
export const GATE_TURN = (212 * Math.PI) / 180;

/** How wide the gate is, how high its arch, and how long the bridge before it. */
export const LOVE_GATE = { wide: 2.3, high: 3.3, bridge: 6.4, across: 3.4 };

/** The cabin that one can enter: its ends along X. It lies in the northern part of the ring. */
export const FORT_CABIN = { x: [-13, -7.2], door: -8.3 };

/** The doors into the barracks: in the south wall, in the north wall, and into the tower. */
export const BARRACKS_DOORS = { south: -10.6, north: 10.4, tower: 3.9 };

/** Red granite in pale mortar, dressed stone, brick, roofs and woodwork, after a photo in Hortenleksikon. */
export const FORT_PAINT = {
  granite: paint('#b48c7a', { kind: STONE.hewn }),
  dressed: paint('#b99080', { kind: STONE.granite }),
  brick: paint('#824a3b', { kind: 6 }),
  brickInside: paint('#b9a898', { kind: 6 }),
  tiles: paint('#7f402f', { kind: 3, side: 2 }),
  felt: paint('#6a6e66', { roughness: 0.95, side: 2 }),
  pale: paint('#a9a699', { kind: STONE.concrete }),
  concrete: paint('#a19d91', { kind: STONE.concrete }),
  plaster: paint('#d9d4c4', { kind: 5, side: 2 }),
  floor: paint('#8d887c', { kind: STONE.concrete }),
  cobbles: paint('#857f74', { kind: STONE.hewn }),
  green: paint('#3f5d4c', { kind: 1 }),
  white: paint('#e6e2d6'),
  iron: paint('#3a3d3e', { roughness: 0.6, metalness: 0.3 }),
  timber: paint('#8a7757', { kind: 1 }),
  dark: paint('#211f1d', { roughness: 1 }),
};

/**
 * A point on the ring.
 *
 * @param {number} turn - radians from east towards north; below a quarter turn from east it is the eastern half circle
 * @param {number} radius - metres from the middle of that half circle
 */
export function ringPoint(turn, radius) {
  const side = Math.cos(turn) >= 0 ? 1 : -1;
  return [side * FORT_RING.half + Math.cos(turn) * radius, -Math.sin(turn) * radius];
}

/**
 * Points along a part of the ring.
 *
 * @param {number} from - radians from east towards north
 * @param {number} to - the same, where it ends
 * @param {number} radius - metres from the middles of the half circles
 * @param {number} [step] - metres between the points
 */
export function alongRing(from, to, radius, step = 2.2) {
  const count = Math.max(2, Math.round(((to - from) * radius) / step));
  const points = [];
  for (let i = 0; i <= count; i++) {
    const turn = from + ((to - from) * i) / count;
    const last = points[points.length - 1];
    const point = ringPoint(turn, radius);
    // the straight part is cut into pieces too
    if (last && Math.abs(point[0] - last[0]) > step * 3) {
      const pieces = Math.round(Math.abs(point[0] - last[0]) / step);
      for (let k = 1; k < pieces; k++) points.push([last[0] + ((point[0] - last[0]) * k) / pieces, last[1]]);
    }
    points.push(point);
  }
  return points;
}

/**
 * A wall along a line of points.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its paint
 * @param {number[][]} line - X and Z
 * @param {number[]} heights - its foot and its top
 * @param {number} thick - metres, towards the left of the line when it is above zero
 * @param {boolean} [stops] - whether it stops the visitor
 */
export function wallAlong(build, material, line, [foot, top], thick, stops = true) {
  for (let i = 1; i < line.length; i++) {
    const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
    const long = Math.hypot(x1 - x0, z1 - z0);
    const [ux, uz] = [(x1 - x0) / long, (z1 - z0) / long];
    const [X, Z] = [(x0 + x1) / 2 + (uz * thick) / 2, (z0 + z1) / 2 - (ux * thick) / 2];
    build.box(long + 0.12, top - foot, Math.abs(thick), material, X, foot, Z, 0, -Math.atan2(uz, ux));
    if (!stops) continue;
    blockAlong([X, Z], Math.atan2(-uz, ux), long / 2 + 0.05, Math.abs(thick) / 2, [foot, top]);
  }
}

/**
 * Stops the visitor at something long that stands askew.
 *
 * @param {number[]} at - X and Z of its middle
 * @param {number} turn - its direction in radians from east towards north
 * @param {number} long - half its length
 * @param {number} wide - half its width
 * @param {number[]} heights - its foot and its top above the sea
 */
export function blockAlong([X, Z], turn, long, wide, heights) {
  obstacles.push([FORT_AT[0] + X, FORT_AT[1] - Z, turn, long, wide, ...heights]);
}

/**
 * A straight wall along X with openings for doors.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its paint
 * @param {number[]} span - from and to along X
 * @param {number} Z - its middle
 * @param {number[]} heights - its foot and its top
 * @param {number} thick - metres
 * @param {number[][]} doors - for each, its middle, its width and the height of its head, in order
 */
export function wallWithDoors(build, material, [from, to], Z, [foot, top], thick, doors) {
  let at = from;
  const piece = (a, b, low, high) => {
    if (b - a < 0.02) return;
    build.box(b - a, high - low, thick, material, (a + b) / 2, low, Z);
    if (low == foot) build.obstruct((a + b) / 2, Z, (b - a) / 2, thick / 2 + 0.05, low, high);
  };
  for (const [middle, wide, head] of doors) {
    piece(at, middle - wide / 2, foot, top);
    piece(middle - wide / 2, middle + wide / 2, head, top);
    at = middle + wide / 2;
  }
  piece(at, to, foot, top);
}
