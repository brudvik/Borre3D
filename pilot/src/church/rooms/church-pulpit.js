/**
 * @file The pulpit in the south-east corner of the nave, with its stairs, its canopy and the board with hymn numbers.
 */
import {
  churchPaint,
  churchPattern,
  churchPicture,
  gilding,
  paintedMarble,
  seededRandom,
} from './church-paint.js';
import { marbleSides } from './church-panels.js';
import { NAVE } from './church-plan.js';
import { archOutline, flatWall, rectangle, turned } from './church-shapes.js';
import { PULPIT, buildPulpitStairs, hangHymnBoard } from './church-pulpit-stairs.js';

/** The canopy: its lower edge, and from its middle to a side. */
const CANOPY = { y: 3.72, reach: 0.86 };

/** Width of one of eight sides, by the distance to it. */
const eighth = (reach) => 2 * reach * Math.tan(Math.PI / 8);

/** A canvas with white clouds on dark blue. */
function cloudPainting() {
  const next = seededRandom(31);
  return churchPattern('clouds', [256, 256], (c, w) => {
    c.fillStyle = '#2b3f52';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 26; i++) {
      const turn = next() * 7;
      const away = w * (0.26 + 0.2 * next());
      const [x, y] = [w / 2 + away * Math.cos(turn), w / 2 + away * Math.sin(turn)];
      for (let k = 0; k < 5; k++) {
        c.fillStyle = `hsl(200,12%,${62 + 26 * next()}%)`;
        c.beginPath();
        c.arc(x + 26 * (next() - 0.5), y + 20 * (next() - 0.5), 7 + 9 * next(), 0, 7);
        c.fill();
      }
    }
  });
}

/**
 * The carved cloth under the pulpit: one side, with a wavy lower edge.
 *
 * @param {number} width - width of the side
 */
function valance(width) {
  const outline = [
    [width / 2, 0],
    [-width / 2, 0],
  ];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    outline.push([width * (u - 0.5), -0.1 - 0.075 * Math.abs(Math.sin(u * Math.PI * 3))]);
  }
  return flatWall('l', 0, outline.reverse());
}

/**
 * The dove under the canopy.
 *
 * @param {Object} build - builder from createBuilder
 */
function hangDove(build) {
  const silver = churchPaint('#c9ccd0', { metalness: 0.7, roughness: 0.35, side: 2 });
  const [X, y, Z] = [PULPIT.X, CANOPY.y - 0.1, PULPIT.Z];
  const body = new THREE.SphereGeometry(0.05, 10, 8);
  body.scale(2, 0.8, 0.9);
  build.add(body, silver, X, y, Z);
  build.add(new THREE.SphereGeometry(0.03, 8, 6), silver, X - 0.11, y + 0.01, Z);
  for (const e of [-1, 1]) {
    const wing = new THREE.SphereGeometry(0.06, 8, 6);
    wing.scale(0.9, 0.12, 1.7);
    build.add(wing, silver, X + 0.01, y + 0.03, Z + e * 0.11, -e * 0.35);
  }
}

/**
 * Builds the pulpit.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildPulpit(house) {
  const build = house.inner;
  const { X, Z, reach, low, high } = PULPIT;
  const [red, dark] = [churchPaint('red'), churchPaint('dark')];
  const gold = gilding();
  const width = eighth(reach);
  /** Puts something on one of the eight sides. Its front is towards +Z before it is turned. */
  const onSide = (geometry, material, i, away, y) => {
    const turn = (i * Math.PI) / 4;
    build.add(geometry, material, X + Math.sin(turn) * away, y, Z + Math.cos(turn) * away, 0, turn);
  };
  const ring = (radius, height, material, y, wide = radius) =>
    build.add(
      new THREE.CylinderGeometry(wide / Math.cos(Math.PI / 8), radius / Math.cos(Math.PI / 8), height, 8, 1),
      material,
      X,
      y + height / 2,
      Z,
      0,
      Math.PI / 8,
    );
  for (let i = 0; i < 8; i++) {
    // the side towards the stairs is open
    if (i == 3) continue;
    const picture = churchPicture(i % 2 ? 'pulpit-left' : 'pulpit-right', { side: 2 });
    onSide(new THREE.PlaneGeometry(width, high - low), picture, i, reach, (low + high) / 2);
    onSide(valance(eighth(reach + 0.05)), marbleSides('slant'), i, reach + 0.05, low - 0.03);
    // the carved post at the corner
    const turn = ((i + 0.5) * Math.PI) / 4;
    const corner = (reach + 0.01) / Math.cos(Math.PI / 8);
    const post = [
      [0.035, 0],
      [0.045, 0.1],
      [0.025, 0.2],
      [0.032, 0.4],
      [0.05, 0.62],
      [0.03, 0.72],
      [0.045, 0.82],
      [0.03, 0.95],
      [0.045, 1.1],
      [0.04, 1.16],
    ];
    build.add(turned(post, 8), gold, X + Math.sin(turn) * corner, low + 0.02, Z + Math.cos(turn) * corner);
    onSide(
      new THREE.BoxGeometry(eighth(reach + 0.08), 0.05, 0.14),
      paintedMarble('slant'),
      i,
      reach + 0.01,
      high + 0.02,
    );
    onSide(new THREE.BoxGeometry(eighth(reach + 0.05), 0.03, 0.1), red, i, reach, high - 0.02);
  }
  ring(reach + 0.03, 0.05, dark, low - 0.05);
  build.box(0.3, low - NAVE.floor, 0.3, red, X, NAVE.floor, Z);
  build.box(0.44, 0.12, 0.44, dark, X, NAVE.floor + 0.08, Z);
  ring(0.2, 0.18, red, low - 0.23, 0.42);
  // the lectern with its cloth
  build.box(0.34, 0.03, 0.42, dark, X - 0.42, high + 0.12, Z - 0.12, 0, 0, 0.35);
  build.box(0.36, 0.012, 0.44, churchPaint('#8f2a25'), X - 0.425, high + 0.152, Z - 0.12, 0, 0, 0.35);
  build.box(0.012, 0.22, 0.44, churchPaint('#8f2a25'), X - 0.605, high - 0.13, Z - 0.12);
  build.box(0.014, 0.02, 0.44, gold, X - 0.606, high - 0.13, Z - 0.12);

  for (let i = 0; i < 8; i++) {
    const wide = eighth(CANOPY.reach);
    onSide(
      new THREE.PlaneGeometry(wide, 0.24),
      churchPicture('pulpit-canopy'),
      i,
      CANOPY.reach,
      CANOPY.y + 0.16,
    );
    onSide(new THREE.BoxGeometry(wide + 0.03, 0.035, 0.06), gold, i, CANOPY.reach - 0.01, CANOPY.y + 0.02);
    onSide(new THREE.BoxGeometry(wide + 0.1, 0.05, 0.12), dark, i, CANOPY.reach + 0.02, CANOPY.y + 0.3);
    onSide(
      new THREE.BoxGeometry(wide + 0.15, 0.06, 0.16),
      paintedMarble('dark'),
      i,
      CANOPY.reach + 0.05,
      CANOPY.y + 0.35,
    );
  }
  const under = new THREE.CircleGeometry(CANOPY.reach / Math.cos(Math.PI / 8), 8);
  build.add(under.rotateZ(Math.PI / 8), cloudPainting(), X, CANOPY.y + 0.05, Z, Math.PI / 2);
  ring(CANOPY.reach, 0.04, dark, CANOPY.y + 0.36);
  hangDove(build);
  const iron = churchPaint('#24221f');
  build.box(0.025, 2.3, 0.025, iron, X, CANOPY.y + 0.38, Z);
  // the board that carries the canopy stands behind the priest
  const back = new THREE.PlaneGeometry(0.62, CANOPY.y - high + 0.35);
  const at = 0.62;
  const middle = (CANOPY.y + high) / 2 + 0.05;
  build.add(back, churchPicture('pulpit-back', { side: 2 }), X + at, middle, Z + at, 0, (-3 * Math.PI) / 4);
  build.box(
    0.7,
    CANOPY.y - high + 0.4,
    0.05,
    paintedMarble('slant'),
    X + at + 0.03,
    high - 0.15,
    Z + at + 0.03,
    0,
    Math.PI / 4,
  );
  buildPulpitStairs(build);
  hangHymnBoard(build);
  house.block(7.4, 4.1, 0.75, 1.75, 0, 1.6);
}

/**
 * The old stove in the north-east corner.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChurchStove(house) {
  const build = house.inner;
  const iron = churchPaint('#1f1e1d', { metalness: 0.45, roughness: 0.55, side: 2 });
  const [X, Z, floor] = [7.5, -5.0, NAVE.floor + 0.08];
  build.box(0.62, 0.06, 0.62, churchPaint('#77706a'), X, floor, Z);
  build.box(0.46, 0.5, 0.46, iron, X, floor + 0.12, Z);
  build.box(0.54, 0.05, 0.54, iron, X, floor + 0.62, Z);
  build.box(0.38, 0.95, 0.38, iron, X, floor + 0.67, Z);
  build.box(0.46, 0.05, 0.46, iron, X, floor + 1.62, Z);
  build.add(
    flatWall('g', X - 0.235, archOutline(Z, 0.13, floor + 0.22, floor + 0.42, floor + 0.52)),
    iron,
    0,
    0,
    0,
  );
  build.add(flatWall('g', X - 0.2, rectangle(Z - 0.12, Z + 0.12, floor + 0.8, floor + 1.45)), iron, 0, 0, 0);
  build.add(new THREE.CylinderGeometry(0.075, 0.075, 0.7, 12), iron, X, floor + 2.0, Z);
  house.block(X, Z, 0.4, 0.4, 0, 1.6);
}
