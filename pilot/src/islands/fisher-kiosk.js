/**
 * @file Vadfiskerstua on Løvøya: a low dark kiosk with its high side and a long sign to the north, a counter in a deep
 * opening, and a gravel yard with tables behind it.
 *
 * The place and the size are from the aerial photo of 18 May 1964. The shape, the sign and the window are from a photo
 * in Borreminne 2004, which has no year. X runs along the front towards the hill, and Z away from it, to the yard.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { layWalk } from '../church/flagstones.js';
import { turned } from '../church/rooms/church-shapes.js';

/** Where it stands: metres east and north, height of the floor, and direction in radians. */
const FISHER_KIOSK = [-554.6, 7231, 2.3, 0.4363];

/** Half its length and width, the height of the roof in front and behind, and the depth of the opening. */
const KIOSK_FORM = { long: 3.5, wide: 2.4, front: 3.3, back: 2.5, deep: 1.25 };

/** The hatch over the counter: from, to, lower and upper edge. Beside it is a closed shutter with posters. */
const SALES_HATCH = [-2.9, 0.9, 1.02, 2.1];

/** Tables with two benches each in the yard: metres east and north, and direction. */
const YARD_TABLES = [
  [-553, 7223.6, 0.5],
  [-549.6, 7219.5, 1.1],
  [-553.4, 7217, 0.1],
  [-548.4, 7213.6, 0.7],
];

/** The pale walk from the kiosk through the yard, as in the photo of 1964. */
const YARD_WALK = [
  [-549.2, 7230],
  [-546.5, 7224],
  [-543.4, 7215.6],
];

/** Bottles: the colour of the drink or the glass. */
const BOTTLE_TONES = ['#d98a1f', '#4a2a17', '#c9d8c6', '#3c5a37', '#b93a2a', '#e0c04a'];

/** Dark stained boards that stand upright, eight for each metre. */
function stainedBoards() {
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#6b4e38';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const x = (i * w) / 8;
      c.fillStyle = `rgba(40, 22, 12, ${0.06 + ((i * 5) % 7) * 0.035})`;
      c.fillRect(x, 0, w / 8, h);
      for (let k = 0; k < 5; k++) {
        c.fillStyle = `rgba(30, 16, 8, ${0.05 + ((i + k * 3) % 4) * 0.03})`;
        c.fillRect(x + 4 + ((i * 11 + k * 7) % 24), 0, 1, h);
      }
      c.fillStyle = '#2a1a10';
      c.fillRect(x, 0, 3, h);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, side: 2, roughness: 0.85 });
}

/** The long sign, with the name of the drink, the name of the place and an oval mark with a crown. */
function kioskSign() {
  return canvasTexture(1400, 160, (c, w, h) => {
    c.fillStyle = '#e9e3cf';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a3b2a';
    c.lineWidth = 5;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = '#1f2a33';
    c.textBaseline = 'middle';
    c.font = 'italic bold 88px Georgia,serif';
    c.fillText('Solo', 60, h / 2 + 8);
    c.font = 'bold 92px Arial,sans-serif';
    c.fillText('VADFISKERSTUA', 300, h / 2 + 6, 760);
    c.fillStyle = '#8a3b2a';
    c.beginPath();
    c.ellipse(1240, h / 2 + 14, 96, 48, 0, 0, 2 * Math.PI);
    c.fill();
    // the crown
    c.beginPath();
    c.moveTo(1206, 34);
    for (const [x, y] of [
      [1200, 12],
      [1222, 22],
      [1240, 8],
      [1258, 22],
      [1280, 12],
      [1274, 34],
    ])
      c.lineTo(x, y);
    c.fill();
  });
}

/**
 * A flat wall in any outline, with one metre of boards for each metre.
 *
 * @param {number[][]} outline - corners, metres along and up
 * @param {number[][]} [hole] - corners of an opening
 */
function boardedSheet(outline, hole) {
  const shape = new THREE.Shape(outline.map(([u, v]) => new THREE.Vector2(u, v)));
  if (hole) shape.holes.push(new THREE.Path(hole.map(([u, v]) => new THREE.Vector2(u, v))));
  return new THREE.ShapeGeometry(shape);
}

/**
 * The walls, the deep opening in front, the roof, and the low lattice below the floor.
 *
 * @param {Object} build - builder of the kiosk
 * @param {Object} looks - the materials
 */
function raiseKiosk(build, { boards, edge, felt, inside }) {
  const { long, wide, front, back, deep } = KIOSK_FORM;
  const side = [
    [-wide, -0.1],
    [wide, -0.1],
    [wide, back],
    [-wide, front],
  ];
  for (const e of [-1, 1]) {
    // u runs along Z
    const wall = boardedSheet(side).rotateY(-Math.PI / 2);
    build.add(wall, boards, e * long, 0, 0);
    build.box(0.1, front, 0.1, edge, e * (long - 0.03), 0, -wide + 0.02);
    build.box(0.1, back, 0.1, edge, e * (long - 0.03), 0, wide - 0.02);
  }
  const rear = [
    [-long, -0.1],
    [long, -0.1],
    [long, back],
    [-long, back],
  ];
  build.add(boardedSheet(rear), boards, 0, 0, wide);
  const [from, to, low, high] = SALES_HATCH;
  const wall = [
    [-long, 0],
    [long, 0],
    [long, 2.6],
    [-long, 2.6],
  ];
  const hatch = [
    [from, low],
    [from, high],
    [to, high],
    [to, low],
  ];
  build.add(boardedSheet(wall, hatch), boards, 0, 0, -wide + deep);
  build.box(2 * long, 0.08, 2 * wide, edge, 0, -0.08, 0);
  build.box(2 * long - 0.1, 0.04, deep, inside, 0, 2.5, -wide + deep / 2);
  for (let i = 0; i < 24; i++) build.box(0.1, 0.5, 0.03, edge, -long + 0.2 + i * 0.29, -0.56, -wide + 0.12);
  build.box(2 * long - 0.3, 1.5, 2 * wide - 0.5, paint('#1f1a16'), 0, -1.58, 0.06);
  const fall = Math.atan2(front - back, 2 * wide);
  const slope = Math.hypot(front - back, 2 * wide) + 0.5;
  build.box(2 * long + 0.4, 0.14, slope, edge, 0, (front + back) / 2 - 0.02, 0, fall);
  build.box(2 * long + 0.36, 0.03, slope - 0.04, felt, 0, (front + back) / 2 + 0.115, 0, fall);
  // a thin mast on the corner, and the lamp on the wall towards the road
  build.box(0.035, 1.7, 0.035, edge, -long + 0.15, front, -wide + 0.15, 0, 0, 0.08);
  build.box(0.16, 0.24, 0.12, paint('#d8d4c6'), -long - 0.07, 1.75, -wide + 0.55);
  // the window with its bars
  const pane = paint('#39454a', { roughness: 0.15 });
  build.box(0.05, 0.95, 1.15, pane, -long - 0.01, 1.15, 1.35);
  for (let i = 0; i < 5; i++) build.box(0.08, 0.05, 1.3, edge, -long - 0.03, 1.1 + i * 0.235, 1.35);
  for (const e of [-1, 1]) build.box(0.09, 1.04, 0.06, edge, -long - 0.03, 1.1, 1.35 + e * 0.62);
}

/**
 * Bottles in a row on a shelf.
 *
 * @param {Object} build - builder of the kiosk
 * @param {number[]} row - from, to, height of the shelf, distance behind the front, and a number that picks the kinds
 */
function standBottles(build, [from, to, y, Z, seed]) {
  const outline = [
    [0.03, 0],
    [0.031, 0.13],
    [0.013, 0.18],
    [0.013, 0.225],
    [0, 0.225],
  ];
  for (let i = 0; from + i * 0.085 < to; i++) {
    const tone = BOTTLE_TONES[(Math.floor(i / 6) + seed) % BOTTLE_TONES.length];
    build.add(turned(outline, 7), paint(tone, { roughness: 0.15 }), from + i * 0.085, y, Z);
  }
}

/**
 * The counter, the shelves behind it, the shutter with its posters, and the sign.
 *
 * @param {Object} build - builder of the kiosk
 * @param {Object} looks - the materials
 */
function stockFisherKiosk(build, { edge, inside, wood }) {
  const { long, wide, front, deep } = KIOSK_FORM;
  const [from, to, low, high] = SALES_HATCH;
  const [middle, broad] = [(from + to) / 2, to - from];
  const wall = -wide + deep;
  build.box(2 * long - 0.5, 0.05, 0.45, wood, 0.1, low - 0.05, wall - 0.16);
  // the lid is hooked up under the ceiling of the opening
  build.box(broad, 0.04, 0.5, edge, middle, high + 0.1, wall - 0.26, 0.25);
  const room = wall + 1.35;
  build.box(broad + 0.6, 2.4, 0.03, inside, middle, 0, room);
  for (const X of [from - 0.3, to + 0.3]) build.box(0.03, 2.4, 1.35, inside, X, 0, wall + 0.68);
  build.box(broad + 0.6, 0.03, 1.35, inside, middle, 2.35, wall + 0.68);
  for (const [i, y] of [1.05, 1.42, 1.79].entries()) {
    build.box(broad + 0.4, 0.025, 0.3, wood, middle, y - 0.025, room - 0.16);
    standBottles(build, [from, to, y, room - 0.2, i * 2]);
  }
  // crates with empty bottles by the wall, and packets on the counter
  for (let i = 0; i < 3; i++) build.box(0.46, 0.26, 0.32, wood, 2.6, i * 0.27, wall - 0.24, 0, i * 0.05);
  const packets = ['#b8352c', '#e2dccb', '#2f4f7d', '#c99a3a', '#5a3524'];
  for (let i = 0; i < 18; i++) {
    const height = 0.04 + ((i * 7) % 3) * 0.03;
    build.box(0.09, height, 0.14, paint(packets[(i * 3) % 5]), -2.7 + i * 0.1, low, wall + 0.02);
  }
  const poster = (X, y, w, h, tone) => build.box(w, h, 0.02, paint(tone), X, y, wall - 0.02);
  poster(1.45, 1.3, 0.34, 0.5, '#e6dfca');
  poster(2.75, 1.3, 0.34, 0.5, '#e6dfca');
  poster(1.45, 1.42, 0.2, 0.26, '#a8452f');
  poster(2.75, 1.42, 0.2, 0.26, '#2f5a4a');
  const round = new THREE.CylinderGeometry(0.3, 0.3, 0.03, 28).rotateX(Math.PI / 2);
  build.add(round, paint('#d9a63a', { roughness: 0.4 }), 2.1, 1.55, wall - 0.02);
  build.box(0.4, 0.1, 0.02, paint('#2a2f33'), 2.1, 1.5, wall - 0.045);
  const board = new THREE.PlaneGeometry(2 * long, 0.78).rotateY(Math.PI);
  build.box(2 * long + 0.04, 0.84, 0.06, edge, 0, front - 0.9, -wide - 0.01);
  build.add(board, standardMaterial({ map: kioskSign(), roughness: 0.5 }), 0, front - 0.48, -wide - 0.045);
}

/**
 * The tables with their benches, and the walk.
 *
 * @param {THREE.Material} wood - the wood of the tables
 */
function furnishFisherYard(wood) {
  const shared = new Map();
  for (const [x, y, angle] of YARD_TABLES) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, shared);
    for (const Z of [-0.24, 0, 0.24]) build.box(1.7, 0.04, 0.22, wood, 0, 0.7, Z);
    for (const e of [-1, 1]) {
      build.box(1.7, 0.04, 0.26, wood, 0, 0.42, e * 0.72);
      build.box(0.08, 0.06, 1.66, wood, e * 0.6, 0.36, 0);
      for (const q of [-1, 1]) build.box(0.08, 0.95, 0.06, wood, e * 0.6, -0.12, q * 0.42, q * 0.45);
    }
    obstacles.push([x, y, angle, 0.95, 0.95]);
  }
  const ground = createBuilder(0, 0, 0, 0, shared);
  const tones = ['#b6b2a6', '#aaa69a', '#c0bcb0'].map((tone) => paint(tone, { kind: 10 }));
  layWalk(ground, { line: YARD_WALK, half: () => 0.5, joint: 0.03, lift: 0.035, rows: 1, seed: 11 }, tones);
  ground.finish();
}

/**
 * Builds the kiosk and its yard.
 */
export function buildFisherKiosk() {
  const build = createBuilder(...FISHER_KIOSK);
  const looks = {
    boards: stainedBoards(),
    edge: paint('#3a2a20', { side: 2 }),
    felt: paint('#35363a', { kind: 1, roughness: 0.9 }),
    inside: paint('#cdbf9c', { side: 2 }),
    wood: paint('#7d6a50', { roughness: 0.7 }),
  };
  raiseKiosk(build, looks);
  stockFisherKiosk(build, looks);
  build.finish();
  furnishFisherYard(looks.wood);
}
