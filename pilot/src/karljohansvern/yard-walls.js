/**
 * @file The wall around the small yard between the school and the barracks Nidaros, and the rim of the pond by
 * Marinemusikken, which nobody walks into.
 *
 * Both are measured in the aerial photo of 18 May 1964, where the wall throws no shadow at the wide gate. A printed
 * photo without a year shows that it was of brick with pillars, and the gate of wood.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';

/** The wall from the school to the corner of Nidaros: metres east and north, and its height at each corner. */
const SCHOOL_WALL = {
  corners: [
    [2178.2, 4994.8],
    [2203.2, 4995.1],
    [2208.8, 5004.7],
    [2200.4, 5009.9],
  ],
  high: 2.5,
  thick: 0.32,
};

/** The gate in the first stretch of the wall: metres from its start to the middle, and half the width. */
const SCHOOL_WALL_GATE = { at: 21.2, half: 3.1 };

/** The edge of the water in the pond by Marinemusikken, in metres east and north. */
const POND_RIM = [
  [2184.3, 4735],
  [2187, 4746.2],
  [2190.6, 4748.2],
  [2199.6, 4745.7],
  [2197.9, 4738],
  [2195.2, 4730.8],
  [2189.6, 4732.4],
];

/** Brick, its coping and the gate. */
const YARD_WALL_LOOKS = {
  brick: paint('#a07a66', { kind: 6 }),
  coping: paint('#b0ab9f', { kind: STONE.concrete }),
  gate: paint('#5b4a3a', { kind: 1 }),
};

/**
 * Builds a straight piece of the wall in short lengths, so that it follows the ground.
 *
 * @param {number[]} from - metres east and north
 * @param {number[]} to - metres east and north
 */
function raiseWallPiece([x0, y0], [x1, y1]) {
  const { high, thick } = SCHOOL_WALL;
  const long = Math.hypot(x1 - x0, y1 - y0);
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const count = Math.max(1, Math.round(long / 3));
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const [x, y] = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    const piece = long / count;
    build.box(piece + 0.01, high + 0.6, thick, YARD_WALL_LOOKS.brick, 0, -0.6, 0);
    build.box(piece + 0.01, 0.12, thick + 0.26, YARD_WALL_LOOKS.coping, 0, high, 0);
    // a pillar at the end of each bay, and a course of brick that stands out under the coping
    build.box(0.5, high + 0.6, thick + 0.14, YARD_WALL_LOOKS.brick, piece / 2 - 0.25, -0.6, 0);
    build.box(piece + 0.01, 0.16, thick + 0.14, YARD_WALL_LOOKS.brick, 0, high - 0.16, 0);
    build.obstruct(0, 0, piece / 2, thick / 2);
  }
}

/** Builds the wall with its gate. */
function raiseYardWall() {
  const { corners, high, thick } = SCHOOL_WALL;
  const [start, end] = corners;
  const long = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const along = (far) => [0, 1].map((i) => start[i] + ((end[i] - start[i]) * far) / long);
  const { at, half } = SCHOOL_WALL_GATE;
  raiseWallPiece(start, along(at - half));
  raiseWallPiece(along(at + half), end);
  for (let i = 1; i < corners.length - 1; i++) raiseWallPiece(corners[i], corners[i + 1]);
  const [x, y] = along(at);
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  for (const e of [-1, 1]) {
    build.box(0.5, high + 0.85, thick + 0.16, YARD_WALL_LOOKS.brick, e * (half + 0.1), -0.6, 0);
    build.box(0.62, 0.12, thick + 0.28, YARD_WALL_LOOKS.coping, e * (half + 0.1), high + 0.25, 0);
    // the leaves stand open into the yard
    const [X, leaf] = [e * (half - 0.2), 2 * half * 0.48];
    build.box(leaf, 2.15, 0.07, YARD_WALL_LOOKS.gate, X, 0.08, -0.2 - leaf / 2, 0, Math.PI / 2);
    for (const Y of [0.3, 1.1, 1.95])
      build.box(leaf, 0.14, 0.13, YARD_WALL_LOOKS.gate, X, Y, -0.2 - leaf / 2, 0, Math.PI / 2);
    build.obstruct(X, -0.2 - leaf / 2, 0.1, leaf / 2);
  }
}

/** Keeps visitors out of the pond. */
function guardPond() {
  POND_RIM.forEach(([x, y], i) => {
    const [x1, y1] = POND_RIM[(i + 1) % POND_RIM.length];
    const angle = Math.atan2(y1 - y, x1 - x);
    obstacles.push([(x + x1) / 2, (y + y1) / 2, angle, Math.hypot(x1 - x, y1 - y) / 2, 0.12]);
  });
}

/**
 * Builds the wall by the school, and closes the pond to walkers.
 */
export function buildYardWalls() {
  raiseYardWall();
  guardPond();
}
