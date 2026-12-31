/**
 * @file The two doors on the south side of Borre church: the low one to the chancel, and the one to the sacristy with
 * its rough lintel, its frame, and a small arch between two pilasters under the panes.
 *
 * The frame, the lintel and the panes are in a postcard from 1952 (Mittet 112). A bush hides the rest there, and it is
 * drawn after close photographs from 2026. No lantern hung over the door in 1952.
 */
import { paint } from '../core/materials.js';
import { slopes } from './carved-faces.js';
import { redGranite } from './portal-stones.js';
import { SACRISTY_PANE } from './rooms/church-plan.js';
import { archOutline, flatWall } from './rooms/church-shapes.js';

/** The sacristy door: half the width of the leaf, width of the frame, top of the leaf, and the face of the wall. */
const VESTRY_DOOR = { half: 0.41, frame: 0.16, top: 2.12, wall: 4 };

/** What the doors are made of. */
const DOOR_PAINTS = {
  frame: paint('#29231f', { kind: 1 }),
  leaf: paint('#332a25', { kind: 1 }),
  carved: paint('#3a302a'),
  bars: paint('#a39b8b'),
  pane: paint('#1b1f22', { roughness: 0.2 }),
  brass: paint('#a98f56', { metalness: 0.6, roughness: 0.4 }),
};

/**
 * The low door to the chancel with its carved leaf.
 *
 * @param {Object} build - builder from createBuilder
 */
function chancelDoor(build) {
  const [tarred, wood] = [paint('#2d2420'), paint('#4b352b')];
  const [X, face] = [12, 5];
  build.box(0.86, 1.75, 0.06, tarred, X, -0.1, face);
  build.box(0.62, 1.5, 0.05, wood, X, 0, face + 0.03);
  for (const e of [-1, 1]) {
    build.box(0.05, 0.42, 0.03, tarred, X + e * 0.13, 1.06, face + 0.06, 0, 0, e * 0.62);
    build.box(0.05, 0.85, 0.03, tarred, X + e * 0.06, 0.1, face + 0.06);
    build.box(0.05, 0.85, 0.03, tarred, X + e * 0.18, 0.1, face + 0.06);
  }
  build.box(0.62, 0.05, 0.04, tarred, X, 1.0, face + 0.06);
}

/**
 * The lintel: a thick beam hewn by hand, with ends that are not alike.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 */
function roughLintel(build, X) {
  const side = new THREE.Shape(
    [
      [-0.7, 2.31],
      [-0.6, 2.285],
      [-0.2, 2.295],
      [0.25, 2.28],
      [0.6, 2.29],
      [0.7, 2.34],
      [0.71, 2.43],
      [0.64, 2.465],
      [0.2, 2.45],
      [-0.3, 2.46],
      [-0.62, 2.445],
      [-0.72, 2.39],
    ].map(([u, y]) => new THREE.Vector2(u, y)),
  );
  const bevel = { bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 };
  build.add(
    new THREE.ExtrudeGeometry(side, { depth: 0.12, ...bevel }),
    DOOR_PAINTS.frame,
    X,
    0,
    VESTRY_DOOR.wall,
  );
}

/**
 * The lower part of the leaf: a ledge, an arch, and a pilaster with three flutes on either side of it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 * @param {number} face - how far out the leaf is
 */
function carvedPanel(build, X, face) {
  const { carved, leaf, frame } = DOOR_PAINTS;
  build.box(0.76, 0.03, 0.05, carved, X, 0.93, face + 0.012);
  build.box(0.72, 0.02, 0.03, carved, X, 0.91, face + 0.01);
  // around the arch the wood stands out, and inside it lies deeper
  const arch = archOutline(X, 0.115, 0.24, 0.6, 0.74);
  const around = [
    [X - 0.33, 0.24],
    [X + 0.33, 0.24],
    [X + 0.33, 0.88],
    [X - 0.33, 0.88],
  ];
  build.add(flatWall('l', face + 0.012, around, [arch]), leaf, 0, 0, 0);
  build.box(0.24, 0.5, 0.004, frame, X, 0.24, face + 0.002);
  for (const e of [-1, 1]) {
    const middle = X + e * 0.225;
    build.box(0.18, 0.4, 0.014, carved, middle, 0.24, face + 0.018);
    build.box(0.2, 0.018, 0.04, carved, middle, 0.64, face + 0.02);
    build.box(0.215, 0.018, 0.05, carved, middle, 0.658, face + 0.022);
    for (const u of [-0.045, 0, 0.045]) build.box(0.014, 0.28, 0.004, frame, middle + u, 0.31, face + 0.025);
  }
  // the board along the foot has a slope on top
  build.box(0.8, 0.17, 0.03, leaf, X, 0.03, face + 0.012);
  build.box(0.8, 0.03, 0.03, carved, X, 0.195, face + 0.006, 0.5);
}

/**
 * The door to the sacristy.
 *
 * @param {Object} build - builder from createBuilder
 */
function vestryDoor(build) {
  const { X, y, width, height } = SACRISTY_PANE;
  const { half, frame, top, wall } = VESTRY_DOOR;
  const { frame: dark, leaf, bars, pane, brass } = DOOR_PAINTS;
  const out = wall + 0.05;
  for (const e of [-1, 1]) {
    build.box(frame, top + 0.2, 0.12, dark, X + e * (half + frame / 2), -0.04, wall);
    const corner = [-0.065, 0.065, -0.065, 0.065];
    build.add(
      slopes(corner, 0, [-0.003, 0.003, -0.003, 0.003], 0.022),
      dark,
      X + e * (half + frame / 2),
      top + 0.075,
      out + 0.01,
    );
    build.box(0.15, 0.012, 0.014, leaf, X + e * (half + frame / 2), top - 0.012, out + 0.012);
  }
  build.box(2 * half, 0.17, 0.1, dark, X, top, wall);
  build.box(2 * half, 0.02, 0.02, leaf, X, top + 0.002, out + 0.004);
  build.box(2 * half, top, 0.05, leaf, X, 0, wall - 0.005);
  const face = wall + 0.02;
  // the panes lie a little deeper than the wood around them
  build.box(width, height, 0.006, pane, X, y - height / 2, face + 0.002);
  for (const e of [-1, 1]) {
    build.box(
      0.03,
      height + 0.06,
      0.022,
      leaf,
      X + e * (width / 2 + 0.01),
      y - height / 2 - 0.03,
      face + 0.008,
    );
    build.box(width + 0.05, 0.03, 0.022, leaf, X, y + e * (height / 2 + 0.01) - 0.015, face + 0.008);
  }
  build.box(0.028, height, 0.02, bars, X, y - height / 2, face + 0.006);
  for (const share of [1 / 3, 2 / 3])
    build.box(width, 0.024, 0.018, bars, X, y + height * (share - 0.5) - 0.012, face + 0.006);
  carvedPanel(build, X, face);
  build.box(0.035, 0.19, 0.008, brass, X + half - 0.05, 0.98, face + 0.006);
  build.box(0.02, 0.02, 0.05, brass, X + half - 0.05, 1.1, face + 0.03);
  build.box(0.12, 0.02, 0.018, brass, X + half - 0.1, 1.1, face + 0.055);
  roughLintel(build, X);
  // a grey sill, and a step of the same granite as at the west door
  build.box(1.16, 0.5, 0.2, paint('#8b8a85', { kind: 4 }), X, -0.5, wall + 0.02);
  build.box(1.3, 0.5, 0.44, redGranite, X, -0.6, wall + 0.36);
}

/**
 * Builds both doors.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildSouthDoors(build) {
  chancelDoor(build);
  vestryDoor(build);
}
