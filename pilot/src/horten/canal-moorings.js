/**
 * @file The jetties in the boat harbour by the canal, and the ropes from the boats to them and to stakes in the water.
 */
import { SEA_LEVEL } from '../ferry/berths.js';
import { hullPoint } from '../landmarks/boat-hull.js';
import { boatShape, draught } from '../landmarks/boat-model.js';

/** Height of the decks above the sea level of the map, in metres. */
export const JETTY_TOP = 1.6;

/** The jetties: both ends in metres east and north, width, and how far out the stakes stand on each side. */
export const JETTIES = [
  {
    ends: [
      [2331.6, 3779.2],
      [2414.6, 3600.2],
    ],
    wide: 2.7,
    stakes: [13, 13],
  },
  {
    ends: [
      [2317, 3772],
      [2333, 3779],
    ],
    wide: 2.6,
  },
  {
    ends: [
      [2345.5, 3696.6],
      [2370.4, 3709.6],
    ],
    wide: 2.2,
  },
  {
    ends: [
      [2371.2, 3775.2],
      [2443.4, 3716.8],
    ],
    wide: 2.6,
    stakes: [12, 9.5],
  },
  {
    ends: [
      [2410.6, 3746],
      [2422.6, 3763],
    ],
    wide: 2,
  },
  {
    ends: [
      [2464.6, 3734],
      [2445.8, 3713],
    ],
    wide: 2.4,
  },
  {
    ends: [
      [2459.8, 3725.8],
      [2498.6, 3688],
    ],
    wide: 2.6,
  },
  {
    ends: [
      [2501, 3694],
      [2485.4, 3677.4],
    ],
    wide: 2.4,
  },
  // the small pier outside the harbour, and the one in the inner harbour
  {
    ends: [
      [2492.4, 3706.4],
      [2506.6, 3720.6],
    ],
    wide: 2.4,
  },
  {
    ends: [
      [1891.4, 4520.2],
      [1907.4, 4499.8],
    ],
    wide: 2,
  },
  // the landing by the wooden bridge
  {
    ends: [
      [2318.6, 3810.4],
      [2327.4, 3790.4],
    ],
    wide: 4.2,
  },
];

/** Tops of the stakes that boats are tied to: metres east and north, and height. */
export const STAKE_TOPS = [];

/**
 * Middle, direction and length of a line between two points.
 *
 * @param {number[][]} ends - metres east and north
 */
export function lineBetween([[ax, ay], [bx, by]]) {
  return {
    x: (ax + bx) / 2,
    y: (ay + by) / 2,
    angle: Math.atan2(by - ay, bx - ax),
    long: Math.hypot(bx - ax, by - ay),
  };
}

/**
 * Ties a boat to the jetty with the stem, and to a stake with the stern.
 *
 * @param {Object} fleet - from createFleet
 * @param {Array} boat - as for buildBoat
 * @param {number[]} place - metres east and north, and direction
 */
export function tieBetween(fleet, boat, place) {
  const [x, y, angle] = place;
  const end = (u) => {
    const [X, Y] = hullPoint(boatShape(boat), u, 1);
    return [x + Math.cos(angle) * X, y + Math.sin(angle) * X, SEA_LEVEL - draught(boat) + Y];
  };
  const [stem, stern] = [end(0.98), end(-0.98)];
  let [land, least] = [null, 5];
  for (const { ends, wide } of JETTIES) {
    const line = lineBetween(ends);
    const [cos, sin] = [Math.cos(line.angle), Math.sin(line.angle)];
    const [dx, dy] = [stem[0] - line.x, stem[1] - line.y];
    const along = Math.max(-line.long / 2, Math.min(line.long / 2, dx * cos + dy * sin));
    const across = Math.sign(dx * sin - dy * cos) * (wide / 2);
    const point = [
      line.x + cos * along + sin * across,
      line.y + sin * along - cos * across,
      JETTY_TOP + 0.05,
    ];
    const far = Math.hypot(point[0] - stem[0], point[1] - stem[1]);
    if (far < least) [land, least] = [point, far];
  }
  if (land) fleet.tie(place, stem, land, 0.06 + least * 0.05);
  const [stake] = STAKE_TOPS.map((top) => [top, Math.hypot(top[0] - stern[0], top[1] - stern[1])])
    .sort((a, b) => a[1] - b[1])
    .filter(([, far]) => far < 9);
  if (stake) fleet.tie(place, stern, stake[0], 0.1 + stake[1] * 0.05);
}
