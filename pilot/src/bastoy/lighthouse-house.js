/**
 * @file The dwelling, the link, the outhouse and the yard of the lighthouse on Bastøy, outside. The dwelling has a
 * lower part in the west, with a roof that slopes that way.
 */
import { openWindow } from '../core/open-walls.js';
import { KEEPERS_HOUSE, LIGHT_LINK, LIGHT_OUTHOUSE, LIGHT_TOWER, YARD_WALL } from './lighthouse-plan.js';
import { LIGHT_PAINT } from './lighthouse-paint.js';

/** How far the roofs reach out over the walls, in metres. */
const SLATE_REACH = 0.28;

/**
 * Two slopes of slate with white boards along the gables.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} span - from and to along X, at the ridge
 * @param {number[]} sides - the walls across: from and to
 * @param {number[]} heights - eaves and ridge
 * @param {number[]} [ends] - 1 for each end that has a gable with boards
 */
function slateRoof(build, [x0, x1], [z0, z1], [eaves, ridge], ends = [1, 1]) {
  const { slate, trim } = LIGHT_PAINT;
  const middle = (z0 + z1) / 2;
  const half = (z1 - z0) / 2;
  const slope = (ridge - eaves) / half;
  const [a, b] = [x0 - (ends[0] ? 0.16 : 0), x1 + (ends[1] ? 0.16 : 0)];
  const [low, out] = [eaves - SLATE_REACH * slope + 0.1, half + SLATE_REACH];
  for (const e of [-1, 1]) {
    build.face(
      slate,
      [a, low, middle + e * out],
      [b, low, middle + e * out],
      [b, ridge + 0.1, middle],
      [a, ridge + 0.1, middle],
    );
    // the edge of the roof, and the gutter
    build.box(b - a, 0.14, 0.05, trim, (a + b) / 2, low - 0.13, middle + e * (out - 0.02));
    const long = Math.hypot(out, ridge + 0.1 - low);
    [a, b].forEach((X, i) => {
      if (ends[i])
        build.box(
          0.06,
          0.22,
          long,
          trim,
          X,
          (low + ridge) / 2 - 0.1,
          middle + (e * out) / 2,
          e * Math.atan(slope),
        );
    });
  }
  build.box(b - a, 0.08, 0.22, trim, (a + b) / 2, ridge + 0.07, middle);
}

/**
 * A gable wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - material
 * @param {number} X - where it is
 * @param {number[]} sides - from and to across
 * @param {number[]} heights - foot, eaves and ridge
 */
function gableWall(build, material, X, [z0, z1], [foot, eaves, ridge]) {
  build.face(
    material,
    [X, foot, z0],
    [X, foot, z1],
    [X, eaves, z1],
    [X, ridge, (z0 + z1) / 2],
    [X, eaves, z0],
  );
}

/**
 * Walls along X, and the band above the cellar.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} span - from and to along X
 * @param {number} Z - where the wall is
 * @param {number[]} heights - foot and top
 * @param {THREE.Material} [material] - plaster or boards
 */
function longWall(build, [x0, x1], Z, [foot, top], material = LIGHT_PAINT.plaster) {
  build.face(material, [x0, foot, Z], [x1, foot, Z], [x1, top, Z], [x0, top, Z]);
}

/**
 * The dwelling: a high part with a gable towards the tower, and a low part in the west.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseDwelling(build) {
  const { x0, x1, end, z0, z1, back, eaves, ridge, middle, lean, foot } = KEEPERS_HOUSE;
  const { plaster, slate, trim, door, stone } = LIGHT_PAINT;
  const sides = [z0, z1];
  for (const X of [x0, x1]) gableWall(build, plaster, X, sides, [foot, eaves, ridge]);
  longWall(build, [x0, end], z0, [foot, eaves]);
  longWall(build, [x0, x1], z1, [foot, eaves]);
  longWall(build, [x1, end], back, [foot, eaves - 0.35]);
  build.face(plaster, [x1, foot, z1], [x1, foot, back], [x1, lean - 0.6, back], [x1, lean, z1]);
  build.face(plaster, [end, foot, z0], [end, foot, back], [end, eaves - 0.3, back], [end, eaves - 0.3, z0]);
  slateRoof(build, [x0, x1], sides, [eaves, ridge]);
  // the low roof: a slope to the west, cut by the planes of the long sides
  const o = SLATE_REACH;
  const [west, low] = [end + o, eaves - 0.2];
  const slope = (ridge - eaves) / ((z1 - z0) / 2);
  const inner = (lean - low) / slope;
  const south = z0 - o + 0.02;
  const top = lean + 0.08;
  build.face(
    slate,
    [x1, top, south + inner],
    [west, low, south + 0.1],
    [west, low, back + o],
    [x1, top, back - 0.6],
  );
  build.face(slate, [x1, low, south], [west, low, south], [west, low, south + 0.1], [x1, top, south + inner]);
  build.face(slate, [x1, top, back - 0.6], [west, low, back + o], [x1, low, back + o]);
  build.box(west - x1, 0.14, 0.05, trim, (west + x1) / 2, low - 0.12, south);
  build.box(west - x1, 0.14, 0.05, trim, (west + x1) / 2, low - 0.12, back + o);
  build.box(0.05, 0.14, back + o - south, trim, west, low - 0.12, (back + o + south) / 2);
  // two white chimneys on the ridge
  for (const X of [10.1, 13.8]) {
    build.box(0.72, 1, 0.72, plaster, X, ridge - 0.45, middle);
    build.box(0.5, 0.75, 0.5, plaster, X, ridge + 0.55, middle);
    build.box(0.72, 0.14, 0.72, trim, X, ridge + 1.3, middle);
  }
  const pane = { depth: 0.02, trim, columns: 2, crossBars: 1 };
  const look = (side, u, [low0, high0], width, at, out, extra = {}) =>
    openWindow(build, side, [u - width / 2, u + width / 2, low0, high0], at, out, { ...pane, ...extra });
  for (const X of [8.65, 12.95, 16.85]) look('l', X, [0.7, 2.15], 1.1, z0, -1);
  for (const X of [8.75, 12.85])
    look('l', X, [-1.15, -0.8], 0.75, z0, -1, { columns: 1, crossBars: 0, sill: false });
  for (const X of [7.25, 9.75, 11.85]) look('l', X, [0.75, 2.15], 0.7, z1, 1, { columns: 1, crossBars: 2 });
  look('l', 16.6, [0.95, 1.95], 0.75, back, 1);
  look('g', 0.2, [4.5, 5.45], 0.7, x0, -1, { crossBars: 0 });
  look('g', -1.6, [0.7, 2.1], 1.05, end, 1);
  look('g', 2.9, [0.7, 2.1], 1.05, end, 1);
  // the kitchen door from the yard, with a step
  build.box(1.12, 2.2, 0.07, trim, 13.4, -0.02, z1 + 0.02);
  build.box(0.92, 2.08, 0.07, door, 13.4, 0, z1 + 0.05);
  build.box(1.5, 0.9, 0.8, stone, 13.4, -0.92, z1 + 0.42);
}

/**
 * The roof and the foundation of the link, with steps up to its door.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseLink(build) {
  const { x0, x1, z0, z1, eaves, ridge } = LIGHT_LINK;
  const { plaster, stone } = LIGHT_PAINT;
  slateRoof(build, [x0, x1], [z0, z1], [eaves, ridge], [0, 0]);
  build.box(x1 - x0, 3.2, z1 - z0 - 0.02, plaster, (x0 + x1) / 2, -3.21, (z0 + z1) / 2);
  openWindow(build, 'l', [5.35, 6.05, -1.1, -0.78], z0, -1, {
    depth: 0.02,
    columns: 1,
    crossBars: 0,
    sill: false,
  });
  build.box(1.5, 1, 0.95, stone, 5.85, -1.01, z1 + 0.47);
  build.box(1.8, 0.85, 0.4, stone, 5.85, -1.01, z1 + 1.12);
}

/**
 * The outhouse of white boards, with a lean-to by the gable towards the sea.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseOuthouse(build) {
  const { x0, x1, z0, z1, floor, eaves, ridge, foot, shed } = LIGHT_OUTHOUSE;
  const { boards, plaster, slate, trim, door } = LIGHT_PAINT;
  const [X, Z, long, wide] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  build.box(long + 0.1, floor - foot, wide + 0.1, plaster, X, foot, Z);
  for (const at of [z0, z1]) longWall(build, [x0, x1], at, [floor, eaves], boards);
  for (const at of [x0, x1]) gableWall(build, boards, at, [z0, z1], [floor, eaves, ridge]);
  slateRoof(build, [x0, x1], [z0, z1], [eaves, ridge]);
  const pane = { depth: 0.02, trim, columns: 1, crossBars: 2 };
  for (const [u, width, columns] of [
    [7.55, 0.6, 1],
    [10.45, 1.2, 2],
    [13.35, 0.6, 1],
  ])
    openWindow(build, 'l', [u - width / 2, u + width / 2, 0.2, 1.35], z1, 1, { ...pane, columns });
  // doors to the yard
  for (const u of [8.1, 10.6, 12.9]) {
    build.box(1.02, 2, 0.05, trim, u, floor, z0 - 0.01);
    build.box(0.84, 1.9, 0.05, door, u, floor, z0 - 0.04);
  }
  // the lean-to
  const { x0: a, z0: c, z1: d, high, low } = shed;
  build.box(x0 - a, floor - foot + 0.1, d - c, plaster, (a + x0) / 2, foot - 0.1, (c + d) / 2);
  build.face(boards, [a, floor, c], [a, floor, d], [a, low, d], [a, high, c]);
  longWall(build, [a, x0], d, [floor, low], boards);
  longWall(build, [a, x0], c, [floor, high], boards);
  const o = 0.2;
  const drop = ((high - low) / (d - c)) * o;
  build.face(
    slate,
    [a - 0.14, high + drop + 0.06, c - o],
    [x0, high + drop + 0.06, c - o],
    [x0, low - drop + 0.06, d + o],
    [a - 0.14, low - drop + 0.06, d + o],
  );
  const turn = Math.atan2(high - low, d - c);
  build.box(
    0.06,
    0.2,
    Math.hypot(high - low, d - c) + 0.4,
    trim,
    a - 0.14,
    (high + low) / 2 - 0.08,
    (c + d) / 2,
    turn,
  );
}

/**
 * The white walls around the yard, on a foot of rough stone towards the sea.
 *
 * @param {Object} build - builder from createBuilder
 */
function wallYard(build) {
  const { plaster, stone, concrete } = LIGHT_PAINT;
  const { x, z } = LIGHT_TOWER;
  const { shed, x1, z0 } = LIGHT_OUTHOUSE;
  const piece = ([ax, az], [bx, bz], foot, top, thick, material) => {
    const [dx, dz] = [bx - ax, bz - az];
    build.box(
      ...[Math.hypot(dx, dz), top - foot, thick, material, (ax + bx) / 2, foot, (az + bz) / 2],
      ...[0, -Math.atan2(dz, dx)],
    );
  };
  const east = [
    [x - 0.15, z - 0.05],
    [shed.x0 + 0.15, shed.z0 + 0.1],
  ];
  piece(...east, -1.15, YARD_WALL.east, 0.24, plaster);
  piece(...east, YARD_WALL.east, YARD_WALL.east + 0.07, 0.32, plaster);
  piece(...east, -3.4, -1.15, 0.36, stone);
  // the yard inside it, of concrete
  const yard = [
    [x, z - 0.1],
    [LIGHT_LINK.x1, LIGHT_LINK.z1 - 0.1],
    [LIGHT_LINK.x1, KEEPERS_HOUSE.z1],
    [8.6, KEEPERS_HOUSE.z1],
    [8.6, z0],
    [shed.x0 + 0.1, shed.z0 + 0.1],
  ];
  build.face(concrete, ...yard.map(([X, Z]) => [X, -0.27, Z]));
  const west = [
    [x1 - 0.12, YARD_WALL.gate],
    [x1 - 0.12, z0 + 0.1],
  ];
  piece(...west, -0.6, YARD_WALL.west, 0.22, plaster);
  build.obstruct(x1 - 0.12, (YARD_WALL.gate + z0) / 2, 0.3, (z0 - YARD_WALL.gate) / 2 + 0.1);
  const pieces = 9;
  for (let i = 0; i < pieces; i++) {
    const v = (i + 0.5) / pieces;
    const [X, Z] = [0, 1].map((k) => east[0][k] + (east[1][k] - east[0][k]) * v);
    build.obstruct(X, Z, 0.42, 0.62);
  }
}

/**
 * Raises the houses around the yard, and keeps the visitor out of what is closed.
 *
 * @param {Object} build - builder from createBuilder
 */
export function raiseKeepersHouse(build) {
  raiseDwelling(build);
  raiseLink(build);
  raiseOuthouse(build);
  wallYard(build);
  const { x0, x1, end, z0, z1, back } = KEEPERS_HOUSE;
  build.obstruct((x0 + x1) / 2 + 0.1, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2 + 0.2);
  build.obstruct((x1 + end) / 2, (z0 + back) / 2, (end - x1) / 2 + 0.2, (back - z0) / 2 + 0.2);
  const { shed, ...hut } = LIGHT_OUTHOUSE;
  const reach = (hut.x1 - shed.x0) / 2 + 0.2;
  build.obstruct((hut.x1 + shed.x0) / 2, (hut.z0 + hut.z1) / 2, reach, (hut.z1 - hut.z0) / 2 + 0.2);
}
