/**
 * @file What is on the walls of C. Andersens gate 1: windows, doors, stairs, the name of the newspaper, and the pole
 * for the flag.
 *
 * The windows are measured in Widerøe's photos. The steps at the corner and the letters are as in photos from about
 * 1949 and 1971, and the stairs with the solid parapet as in 1960.
 */
import { paint } from '../core/materials.js';
import { oneWayPane } from '../core/open-walls.js';
import { windowMaterial } from '../core/window-glass.js';
import { STONE } from '../shading/masonry.js';
import { hangBlackletter } from './blackletter.js';
import {
  BAYS,
  CORNER,
  ARCHWAY,
  LONG,
  OFFICE_WALLS,
  PRESS_WALLS,
  SETTING_WALLS,
} from './gjengangeren-plan.js';

/** Brown frames of wood. */
const BROWN_WOOD = paint('#5f5145');

/** Cast steps. */
export const CAST_STEPS = paint('#a5a199', { kind: STONE.concrete ?? 5 });

/** Pipes, rails and lamps. */
const BLACK_IRON = paint('#2f3133', { roughness: 0.6 });

/** Windows of the upper floors and the cellar: side, wall, sill, head, width and places. */
const CLOSED = [
  ['l', CORNER.z1, 1, 3.55, 5.6, 1.05, [-6.4, -1.9]],
  ['l', CORNER.z1, 1, 6.45, 8.2, 1, [-4.3]],
  ['l', CORNER.z1, 1, 6.65, 7.45, 0.58, [-6.75, -1.7]],
  ['g', CORNER.x0, -1, 3.55, 5.6, 1.1, [-3.2, -5.7, -9, -12.3, -15.6, -18.9, -22]],
  ['g', CORNER.x0, -1, 0.65, 2.3, 1.1, [-15.6, -18.9, -22]],
  ['l', LONG.z1, 1, 4.1, 6.05, 0.95, [1.55, 3.9, 6.8, 8.85, 11.25, 13.4, 15.5, 17.85, 19.95, 22.25]],
  ['l', LONG.z1, 1, -1.5, -0.55, 0.85, [13.4, 15.5, 17.9, 22.3]],
  ['l', LONG.z1, 1, -0.95, -0.55, 0.6, [11.3]],
  ['l', LONG.z0, -1, 4.1, 6.05, 1.1, [2, 5, 8, 11, 14, 17]],
  ['g', LONG.x1 + 0.02, 1, 6.65, 7.8, 0.75, [-3.6, -6.8]],
];

/**
 * A window with a frame, a post and a cross bar in the upper third. In a real opening it stands a little way in.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number[]} hole - middle, width, lower and upper edge
 * @param {number} at - the face of the wall
 * @param {number} out - 1 or -1 for the outside
 * @param {?THREE.Material} glass - clear glass when there is a room behind it
 */
function setWindow(build, side, [middle, width, y0, y1], at, out, glass) {
  const deep = glass ? -0.1 : 0.015;
  const bar = (w, h, d, u, y, o) =>
    side == 'l'
      ? build.box(w, h, d, BROWN_WOOD, middle + u, y, at + out * o)
      : build.box(d, h, w, BROWN_WOOD, at + out * o, y, middle + u);
  const high = y1 - y0;
  const edge = 0.065;
  for (const u of [-1, 1]) bar(edge, high, 0.07, (u * (width - edge)) / 2, y0, deep);
  for (const y of [y0, y1 - edge]) bar(width, edge, 0.07, 0, y, deep);
  const posts = width > 1.6 ? 3 : width > 0.7 ? 2 : 1;
  for (let i = 1; i < posts; i++) bar(0.06, high, 0.06, -width / 2 + (width * i) / posts, y0, deep);
  if (high > 1.2) bar(width, 0.06, 0.06, 0, y0 + high * 0.68, deep + 0.004);
  bar(width + 0.1, 0.04, glass ? 0.2 : 0.09, 0, y0 - 0.04, glass ? -0.04 : 0.04);
  oneWayPane(
    build,
    side,
    middle,
    y0,
    [width, high],
    at + out * (deep + 0.012),
    out,
    glass ?? windowMaterial(),
  );
}

/** All windows, both those with rooms behind them and the others. */
function setWindows({ office, setting, press }) {
  for (const [house, walls] of [
    [office, OFFICE_WALLS],
    [setting, SETTING_WALLS],
    [press, PRESS_WALLS],
  ])
    for (const { side, at, out, thickness, openings = [] } of walls)
      for (const { at: middle, width, y0, y1, kind } of openings)
        if (kind == 'pane' && out)
          setWindow(
            house.outer,
            side,
            [middle, width, y0, y1],
            at + (out * thickness) / 2,
            out,
            house.look.glass,
          );
  for (const [side, at, out, y0, y1, width, places] of CLOSED)
    for (const middle of places) setWindow(setting.outer, side, [middle, width, y0, y1], at, out, null);
}

/**
 * Eaves of boards, the edges of the gable and the pipes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} white - paint of the boards
 */
function addEaves(build, white) {
  const { x0, x1, z0, z1, eaves, ridge } = CORNER;
  const middle = (x0 + x1) / 2;
  const slope = (ridge - eaves) / (x1 - middle);
  build.box(LONG.x1 - LONG.x0, 0.2, 0.3, white, LONG.x1 / 2, LONG.eaves - 0.24, 0.14);
  build.box(LONG.x1 - LONG.x0 + 0.1, 0.12, 0.14, white, LONG.x1 / 2, LONG.eaves - 0.12, 0.34);
  build.box(LONG.x1 - LONG.x0, 0.13, 0.1, white, LONG.x1 / 2, LONG.eaves - 0.5, 0.05);
  build.box(0.1, 0.13, z1 - z0, white, x0 - 0.05, eaves - 0.5, (z0 + z1) / 2);
  build.box(0.3, 0.2, z1 - z0, white, x0 - 0.14, eaves - 0.24, (z0 + z1) / 2);
  build.box(0.14, 0.12, z1 - z0 + 0.3, white, x0 - 0.34, eaves - 0.14, (z0 + z1) / 2 + 0.1);
  const long = Math.hypot(x1 - middle, ridge - eaves) + 0.2;
  for (const e of [-1, 1])
    for (const [drop, depth] of [
      [0.04, 0.3],
      [0.24, 0.18],
    ])
      build.box(
        long,
        0.16,
        depth,
        white,
        middle + (e * (x1 - middle)) / 2,
        (eaves + ridge) / 2 - drop - 0.06,
        z1 + depth / 2 - 0.02,
        0,
        0,
        -e * Math.atan(slope),
      );
  const pipe = (X, Z, top, foot) =>
    build.add(new THREE.CylinderGeometry(0.05, 0.05, top - foot, 8), white, X, (top + foot) / 2, Z);
  pipe(5.62, 0.09, LONG.eaves - 0.1, -1.7);
  pipe(-0.1, z1 + 0.09, eaves, -1.1);
  pipe(x0 + 0.08, z1 + 0.09, eaves - 0.2, -1);
}

/** The dormer with its flat roof, on the first part of the long house. */
function addWideDormer(build, { cement }) {
  const white = paint('#d9d5c9');
  const [x0, x1, front, low, high] = [0.9, 3.4, -0.9, 7.8, 9.45];
  build.box(x1 - x0, high - low, 0.08, white, (x0 + x1) / 2, low, front);
  for (const X of [x0, x1])
    build.face(
      paint('#8a5445', { kind: 3, side: 2 }),
      [X, low, front],
      [X, high, front],
      [X, high + 0.2, -3.7],
    );
  build.box(x1 - x0 + 0.5, 0.12, 3.5, cement, (x0 + x1) / 2, high + 0.04, -2.35, 0.09);
  build.box(x1 - x0 + 0.5, 0.16, 0.1, white, (x0 + x1) / 2, high - 0.12, front + 0.33);
  setWindow(build, 'l', [(x0 + x1) / 2, 1.9, low + 0.5, high - 0.22], front + 0.04, 1, null);
}

/** Cast steps straight out from the door of the office, with two rails of pipe on both sides. */
function layOfficeSteps({ outer, floor, block }) {
  const [X, wide, count] = [-4.1, 1.5, 6];
  const Z = CORNER.z1;
  outer.box(wide, 1.9, 0.5, CAST_STEPS, X, -1.92, Z + 0.25);
  for (let i = 1; i < count; i++)
    outer.box(wide, 1.9, 0.29, CAST_STEPS, X, -1.92 - i * 0.18, Z + 0.36 + i * 0.28);
  const end = Z + 0.5 + (count - 1) * 0.28;
  floor(X - wide / 2, X + wide / 2, Z - 0.4, Z + 0.5);
  floor(X - wide / 2, X + wide / 2, Z + 0.5, end + 0.1, 0, -0.98, 'z');
  const run = end - Z - 0.3;
  for (const e of [-1, 1]) {
    const at = X + e * (wide / 2 - 0.07);
    for (const [out, foot] of [
      [0.3, 0],
      [0.3 + run, -0.95],
    ])
      outer.box(0.045, 0.95, 0.045, BLACK_IRON, at, foot, Z + out);
    for (const up of [0.5, 0.93])
      outer.box(
        0.042,
        0.042,
        Math.hypot(run, 0.95),
        BLACK_IRON,
        at,
        up - 0.475,
        Z + 0.3 + run / 2,
        Math.atan2(0.95, run),
      );
    block(at + e * 0.12, Z + 0.3 + run / 2, 0.02, run / 2, -1);
  }
}

/** The stairs to the hall: along the wall, behind a parapet of plaster. */
function layHallSteps({ outer, floor, block }, plaster) {
  const [foot, landing, end, wide, count] = [5.75, 8.15, 9.6, 1.15, 10];
  outer.box(end - landing, 3, wide, CAST_STEPS, (landing + end) / 2, -3.02, wide / 2);
  const tread = (landing - foot) / (count - 1);
  for (let i = 1; i < count; i++)
    outer.box(tread + 0.02, 3, wide, CAST_STEPS, landing - (i - 0.5) * tread, -3.02 - i * 0.18, wide / 2);
  floor(landing, end, -0.4, wide);
  floor(foot - 0.1, landing, 0, wide, -1.72, 0);
  for (const Z of [wide, wide + 0.16])
    outer.face(
      plaster,
      [foot, -3, Z],
      [end + 0.15, -3, Z],
      [end + 0.15, 0.92, Z],
      [landing, 0.92, Z],
      [foot, -0.85, Z],
    );
  outer.box(end - landing + 0.2, 0.07, 0.24, plaster, (landing + end) / 2 + 0.08, 0.9, wide + 0.08);
  outer.box(
    Math.hypot(landing - foot, 1.77) + 0.05,
    0.07,
    0.24,
    plaster,
    (foot + landing) / 2,
    0.005,
    wide + 0.08,
    0,
    0,
    Math.atan2(1.77, landing - foot),
  );
  outer.box(0.16, 3.95, wide + 0.16, plaster, end + 0.08, -3, (wide + 0.16) / 2);
  block((foot + end) / 2, wide + 0.1, (end - foot) / 2, 0.14, -1.6, 2.2);
  block(end + 0.1, wide / 2, 0.14, wide / 2, -1.6, 2.2);
}

/**
 * The pole for the flag above the door to the hall, and the lamp with two arms below it.
 *
 * @param {Object} build - builder from createBuilder
 */
function addPoleAndLamp(build) {
  const pole = new THREE.CylinderGeometry(0.03, 0.05, 4.6, 10);
  build.add(pole, paint('#e8e5da'), 9.1, 5.6, 1.35, 0.55, 0, -0.1);
  build.box(0.16, 0.3, 0.25, BLACK_IRON, 8.86, 3.5, 0.1);
  build.box(0.1, 0.14, 0.12, BLACK_IRON, 8.85, 2.98, 0.06);
  for (const e of [-1, 1]) {
    build.box(0.28, 0.03, 0.03, BLACK_IRON, 8.85 + e * 0.15, 3.1, 0.16);
    build.add(
      new THREE.SphereGeometry(0.09, 12, 9),
      paint('#efead9', { roughness: 0.3 }),
      8.85 + e * 0.3,
      3,
      0.16,
    );
  }
}

/**
 * Doors of the cellar, and the darker foot of the corner house.
 *
 * @param {Object} build - builder from createBuilder
 */
function finishFoot(build) {
  build.box(0.95, 2.05, 0.06, paint('#4c4136', { kind: 1 }), BAYS[5], -2.55, 0.02);
  const foot = paint('#a9a597', { kind: 5 });
  const { x0, x1, z0, z1 } = CORNER;
  build.box(x1 - x0, 3.3, 0.05, foot, (x0 + x1) / 2, -3.4, z1 + 0.012);
  build.box(0.05, 3.3, z1 - z0, foot, x0 - 0.012, -3.4, (z0 + z1) / 2);
  build.box(3.1, 2.6, 0.04, foot, 1.55, -3.4, 0.01);
  build.box(LONG.x1 - ARCHWAY.x1, 0.9, 0.04, foot, (LONG.x1 + ARCHWAY.x1) / 2, -3.25, 0.01);
}

/**
 * Draws everything that is on the walls.
 *
 * @param {{office: Object, setting: Object, press: Object}} houses - from createOpenHouse
 * @param {Object<string, THREE.Material>} skin - the surfaces outside
 */
export function drawPressFront(houses, skin) {
  const { office, setting } = houses;
  const build = setting.outer;
  const white = paint('#efece1');
  setWindows(houses);
  addEaves(build, white);
  addWideDormer(build, skin);
  layOfficeSteps(office);
  layHallSteps(setting, skin.plaster);
  addPoleAndLamp(build);
  finishFoot(build);
  hangBlackletter(build, 'Gjengangeren', [-4.25, 2.62, CORNER.z1], 0.6, ['#1e1c1a', '#45403a']);
}
