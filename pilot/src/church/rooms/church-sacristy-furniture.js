/**
 * @file The things in the sacristy: the large dark table with six chairs, where the priest gathers those who come to a
 * baptism, the old chest for the silver, and the silhouettes on the wall.
 *
 * The table and the number of chairs are remembered. The chairs look like those in the chancel in a photo from 1974.
 * The chest and the silhouettes are described in Øverland's text, and how they look is assumed.
 */
import { churchBrass, churchPaint, churchPattern } from './church-paint.js';
import { SACRISTY } from './church-plan.js';
import { archOutline, flatWall, reveal, turned } from './church-shapes.js';

/** The table: its middle, length, width and height. */
const TABLE = { X: 22.7, Z: 0.35, length: 2.1, width: 1.0, height: 0.78 };

/** The six chairs: where they stand, seen from the middle of the table, and the way they face in radians. */
const TABLE_CHAIRS = [
  [-0.5, -0.72, 0],
  [0.5, -0.72, 0],
  [-0.5, 0.72, Math.PI],
  [0.5, 0.72, Math.PI],
  [-1.27, 0, Math.PI / 2],
  [1.27, 0, -Math.PI / 2],
];

/** Dark, polished wood. */
const darkWood = () => churchPaint('#412719', { roughness: 0.4 });

/** A turned leg of a given height. */
const turnedLeg = (thick, height) =>
  turned(
    [
      [thick, 0],
      [thick, 0.05],
      [thick * 0.5, 0.09],
      [thick * 1.1, height * 0.3],
      [thick * 0.55, height * 0.42],
      [thick * 1.15, height * 0.62],
      [thick * 0.5, height * 0.8],
      [thick, height * 0.86],
      [thick, height],
    ],
    10,
  );

/**
 * A chair with a high back, leather and turned legs.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle along the church
 * @param {number} Z - its middle across the church
 * @param {number} turn - radians from south to the way it faces
 */
function leatherChair(build, X, Z, turn) {
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const { floor } = SACRISTY;
  const [wood, leather] = [darkWood(), churchPaint('#80522f', { roughness: 0.55 })];
  const at = (u, v) => [X + cos * u + sin * v, Z - sin * u + cos * v];
  const part = (w, h, d, material, u, y, v) => {
    const [x, z] = at(u, v);
    build.box(w, h, d, material, x, floor + y, z, 0, turn);
  };
  for (const u of [-0.2, 0.2])
    for (const v of [-0.19, 0.19]) {
      const [x, z] = at(u, v);
      build.add(turnedLeg(0.026, 0.42), wood, x, floor, z);
    }
  for (const u of [-0.2, 0.2]) part(0.025, 0.03, 0.38, wood, u, 0.1, 0);
  part(0.4, 0.03, 0.025, wood, 0, 0.2, 0.19);
  part(0.47, 0.045, 0.45, wood, 0, 0.41, 0);
  part(0.45, 0.05, 0.43, leather, 0, 0.45, 0.005);
  // the back is curved on top
  const outline = archOutline(0, 0.21, 0.6, 1.1, 1.24, 10);
  const inner = archOutline(0, 0.18, 0.63, 1.08, 1.2, 10);
  const [x, z] = at(0, -0.2);
  for (const [shape, from, to, material] of [
    [outline, -0.02, 0.02, wood],
    [inner, -0.03, 0.035, leather],
  ]) {
    material.side = THREE.DoubleSide;
    for (const face of [from, to]) build.add(flatWall('l', face, shape), material, x, floor, z, 0, turn);
    build.add(reveal('l', from, shape, to, shape), material, x, floor, z, 0, turn);
  }
  for (const u of [-0.19, 0.19]) part(0.035, 0.2, 0.035, wood, u, 0.42, -0.2);
}

/**
 * The large table.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildTable(build) {
  const { X, Z, length, width, height } = TABLE;
  const { floor } = SACRISTY;
  const wood = darkWood();
  build.box(length, 0.05, width, wood, X, floor + height - 0.05, Z);
  build.box(length - 0.03, 0.02, width - 0.03, wood, X, floor + height - 0.07, Z);
  const [u, v] = [length / 2 - 0.16, width / 2 - 0.13];
  for (const e of [-1, 1]) {
    build.box(2 * u, 0.1, 0.03, wood, X, floor + height - 0.17, Z + e * v);
    build.box(0.03, 0.1, 2 * v, wood, X + e * u, floor + height - 0.17, Z);
    build.box(0.05, 0.05, 2 * v, wood, X + e * u, floor + 0.1, Z);
    for (const k of [-1, 1]) build.add(turnedLeg(0.05, height - 0.07), wood, X + e * u, floor, Z + k * v);
  }
  build.box(2 * u, 0.05, 0.06, wood, X, floor + 0.1, Z);
}

/**
 * The very old chest with bands of iron and a forged lock, where the silver is kept.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle along the church
 * @param {number} Z - its middle across the church
 */
function buildChest(build, X, Z) {
  const { floor } = SACRISTY;
  const [oak, iron] = [
    churchPaint('#4b3523', { roughness: 0.75 }),
    churchPaint('#232426', { metalness: 0.5, roughness: 0.55 }),
  ];
  const [deep, long] = [0.52, 1.06];
  build.box(deep, 0.46, long, oak, X, floor + 0.06, Z);
  build.box(deep + 0.04, 0.07, long + 0.05, oak, X, floor + 0.52, Z);
  build.box(deep - 0.08, 0.04, long + 0.05, oak, X, floor + 0.59, Z);
  for (const e of [-1, 1]) build.box(deep, 0.06, 0.09, oak, X, floor, Z + e * (long / 2 - 0.06));
  for (const u of [-0.46, -0.23, 0, 0.23, 0.46]) {
    build.box(deep + 0.015, 0.465, 0.05, iron, X, floor + 0.06, Z + u);
    build.box(deep + 0.055, 0.075, 0.05, iron, X, floor + 0.52, Z + u);
    build.box(deep - 0.06, 0.045, 0.05, iron, X, floor + 0.59, Z + u);
  }
  build.box(0.02, 0.17, 0.15, iron, X - deep / 2 - 0.012, floor + 0.34, Z + 0.115);
  build.box(0.03, 0.2, 0.05, iron, X - deep / 2 - 0.03, floor + 0.42, Z + 0.115);
}

/** Black figures on white paper. Each gets a canvas of 200 by 260, with the ground already drawn. */
const SILHOUETTES = {
  shepherd: (c) => {
    c.fillRect(92, 96, 26, 74);
    c.beginPath();
    c.moveTo(105, 84);
    c.lineTo(136, 196);
    c.lineTo(76, 196);
    c.arc(105, 76, 13, 0, 7);
    c.fill();
    c.fillRect(143, 70, 4, 128);
    for (const [x, y] of [
      [42, 178],
      [170, 182],
    ]) {
      c.beginPath();
      c.ellipse(x, y, 19, 11, 0, 0, 7);
      c.ellipse(x - 19, y - 8, 7, 6, 0, 0, 7);
      c.fill();
      for (const u of [-12, -5, 7, 13]) c.fillRect(x + u, y + 6, 3, 14);
    }
  },
  stable: (c) => {
    c.beginPath();
    c.moveTo(30, 118);
    c.lineTo(100, 74);
    c.lineTo(170, 118);
    c.lineTo(164, 124);
    c.lineTo(100, 84);
    c.lineTo(36, 124);
    c.fill();
    for (const x of [42, 152]) c.fillRect(x, 114, 6, 84);
    for (const [x, y] of [
      [72, 140],
      [130, 134],
    ]) {
      c.beginPath();
      c.arc(x, y, 9, 0, 7);
      c.moveTo(x, y + 4);
      c.lineTo(x + 17, 197);
      c.lineTo(x - 17, 197);
      c.fill();
    }
    c.fillRect(88, 180, 26, 12);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const size = i % 2 ? 5 : 15;
      c.lineTo(100 + size * Math.sin(i * 0.6283), 44 - size * Math.cos(i * 0.6283));
    }
    c.fill();
  },
  crosses: (c) => {
    c.beginPath();
    c.ellipse(100, 204, 90, 34, 0, 0, 7);
    c.fill();
    for (const [x, y, size] of [
      [100, 62, 1],
      [48, 100, 0.74],
      [152, 100, 0.74],
    ]) {
      c.fillRect(x - 4 * size, y, 8 * size, 124 * size);
      c.fillRect(x - 27 * size, y + 26 * size, 54 * size, 8 * size);
    }
  },
  boat: (c) => {
    c.beginPath();
    c.moveTo(26, 160);
    c.quadraticCurveTo(100, 226, 176, 156);
    c.lineTo(166, 192);
    c.lineTo(40, 194);
    c.fill();
    c.fillRect(98, 56, 5, 120);
    c.beginPath();
    c.moveTo(106, 62);
    c.quadraticCurveTo(158, 104, 150, 146);
    c.lineTo(106, 146);
    c.fill();
    for (const x of [62, 82, 134]) {
      c.beginPath();
      c.arc(x, 150, 8, 0, 7);
      c.fill();
      c.fillRect(x - 8, 157, 16, 24);
    }
  },
};

/**
 * Hangs the silhouettes in a row on the north wall.
 *
 * @param {Object} build - builder from createBuilder
 */
function hangSilhouettes(build) {
  const { north, floor } = SACRISTY;
  const frame = churchPaint('#1d1512', { roughness: 0.45 });
  Object.entries(SILHOUETTES).forEach(([name, draw], i) => {
    const picture = churchPattern(`silhouette ${name}`, [200, 260], (c, w, h) => {
      c.fillStyle = '#ece5d3';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#17120f';
      c.fillRect(18, 196, w - 36, 9);
      draw(c);
    });
    const [X, Y] = [21.4 + i * 0.62, floor + 1.72];
    build.box(0.34, 0.43, 0.025, frame, X, Y - 0.215, north + 0.03);
    build.add(new THREE.PlaneGeometry(0.29, 0.38), picture, X, Y, north + 0.045);
  });
}

/**
 * Puts everything in its place.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishSacristy(house) {
  const build = house.inner;
  const { X, Z, length, width, height } = TABLE;
  const { east, north, floor } = SACRISTY;
  buildTable(build);
  for (const [u, v, turn] of TABLE_CHAIRS) leatherChair(build, X + u, Z + v, turn);
  // a book for those who are baptised, and a pen
  build.box(0.44, 0.03, 0.31, churchPaint('#ded5bf'), X - 0.62, floor + height, Z + 0.02);
  build.box(0.46, 0.012, 0.33, churchPaint('#3c2119'), X - 0.62, floor + height - 0.002, Z + 0.02);
  build.box(0.14, 0.012, 0.012, churchBrass(), X - 0.3, floor + height, Z + 0.1, 0, 0.5);
  buildChest(build, east - 0.31, north + 0.68);
  hangSilhouettes(build);
  house.block(X, Z, length / 2 + 0.32, width / 2 + 0.3, 0, 1.6);
  house.block(east - 0.31, north + 0.68, 0.34, 0.58, 0, 1.6);
}
