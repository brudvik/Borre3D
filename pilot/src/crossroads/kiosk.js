/**
 * @file The kiosk in Raveien (BORRE-010), called Kirkebakken kiosk: a small yellow house with a hatch towards the road,
 * posters on its wall, a round sign on a pole, and white tables beside it.
 *
 * The place, the shape and the tables are from the aerial photo of 18 May 1964. The wall with the posters, the sign and
 * the heights are measured in the photo of 14 July 1964. That it sold tobacco and chocolate, and that there was a pane
 * in its door, is told in the newspapers of 9 June 1964, after somebody broke in. X runs along the wall with the
 * posters, and Z towards those who come from Skoppum.
 */
import { foundationStone, specialBox } from '../core/building-parts.js';
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { oneWayPane } from '../core/open-walls.js';
import { groundHeight } from '../core/terrain.js';
import { hangLamp, layFloorAndCeiling, standHere } from '../indoors/furniture.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { fillShelf } from './grocery-goods.js';

/** Yellow boards, white woodwork, and the red roof. */
const KIOSK_PAINT = {
  wall: paint('#eadd9f', { kind: 1, side: 2 }),
  trim: paint('#f1efe6', { side: 2 }),
  roof: paint('#8d4a58', { kind: 5, side: 2 }),
  door: paint('#8c3b34', { kind: 1 }),
};

/** The window in the wall with the posters, and the hatch towards the road: from, to, lower and upper edge. */
const [KIOSK_WINDOW, KIOSK_HATCH] = [
  [0.56, 1.5, 1.3, 1.88],
  [-0.4, 2.2, 1, 1.85],
];

/**
 * The posters on the wall: from, to, lower and upper edge, colour, and shapes on it in another colour, `[colour, x, y,
 * width, height]` in parts of the poster. What they said cannot be read.
 */
const KIOSK_POSTERS = [
  [-1.75, -1.3, 0.72, 1.74, '#f0ede2', [['#3c3f4a', 0.5, 0.5, 0.22, 0.42]]],
  [-0.4, 0.22, 1.02, 1.74, '#c3d6cf', [['#e6ece4', 0.5, 0.36, 0.7, 0.3]]],
  [-1.2, -0.92, 1.62, 1.84, '#f0ede2', []],
  [0.56, 0.84, 0.72, 1.2, '#e4d9ae', [['#d8a33c', 0.5, 0.6, 0.5, 0.4]]],
  [
    0.86,
    1.5,
    0.6,
    1.24,
    '#d9c4a4',
    [
      ['#b4392f', 0.3, 0.6, 0.45, 0.6],
      ['#6e3a30', 0.76, 0.5, 0.36, 0.8],
    ],
  ],
  [1.62, 1.95, 1.3, 1.82, '#b9d0d3', [['#7fa3ab', 0.5, 0.4, 0.6, 0.35]]],
  [1.56, 1.95, 0.72, 1.18, '#b23a35', [['#ecd9c8', 0.5, 0.5, 0.6, 0.26]]],
];

/** The tables with white tops: metres east and north, and direction. */
const KIOSK_TABLES = [
  [-142.9, -217.7, 0.4],
  [-141.7, -216.9, -0.3],
  [-140.1, -217.3, 0.9],
  [-141.3, -218.7, 0.1],
];

/** The two low benches by the tables. */
const KIOSK_BENCHES = [
  [-139.7, -220.1, -0.8],
  [-143.6, -219.2, 0.5],
];

/** The pole with the round sign: metres east and north. */
const SIGN_POLE = [-137.3, -209.2];

/**
 * A poster on the wall.
 *
 * @param {Object} build - builder of the kiosk
 * @param {number} wall - the face of the wall
 * @param {Array} poster - from KIOSK_POSTERS
 */
function pasteUp(build, wall, [from, to, low, high, ground, shapes]) {
  const map = canvasTexture(128, 128, (c, width, height) => {
    c.fillStyle = ground;
    c.fillRect(0, 0, width, height);
    for (const [colour, x, y, w, h] of shapes) {
      c.fillStyle = colour;
      c.fillRect((x - w / 2) * width, (y - h / 2) * height, w * width, h * height);
    }
  });
  const [wide, tall] = [to - from, high - low];
  build.box(wide, tall, 0.02, KIOSK_PAINT.trim, (from + to) / 2, low, wall + 0.012);
  const sheet = new THREE.PlaneGeometry(wide - 0.03, tall - 0.03);
  build.add(
    sheet,
    standardMaterial({ map, roughness: 0.6 }),
    (from + to) / 2,
    (low + high) / 2,
    wall + 0.024,
  );
}

/**
 * The gables and the roof, with bargeboards.
 *
 * @param {Object} build - builder of the kiosk
 * @param {number[]} half - half its length and half its width
 * @param {number[]} heights - top of the walls, and ridge
 */
function roofKiosk(build, [long, wide], [eaves, ridge]) {
  const { wall, trim, roof } = KIOSK_PAINT;
  for (const X of [-long, long]) build.face(wall, [X, eaves, -wide], [X, eaves, wide], [X, ridge, 0]);
  build.gableRoof(roof, -long, long, 0, wide, eaves, ridge, 0.35, 0.35);
  const slope = (ridge - eaves) / wide;
  for (const e of [-1, 1]) {
    build.bargeboards(trim, e * (long + 0.35), 0, wide, eaves + 0.05, ridge + 0.05, 0.35);
    build.box(2 * long + 0.7, 0.12, 0.03, trim, 0, eaves - 0.35 * slope - 0.03, e * (wide + 0.35));
    for (const X of [-long, long]) build.box(0.1, eaves, 0.1, trim, X, 0, e * wide);
  }
}

/**
 * The hatch with its counter and the white lid that is held up over it, the window, the door and the posters.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} half - half its length and half its width
 */
function fitKiosk({ outer, look }, [long, wide]) {
  const { trim, door } = KIOSK_PAINT;
  const [from, to, low, high] = KIOSK_HATCH;
  const [middle, broad] = [(from + to) / 2, to - from];
  for (const Z of [from - 0.05, middle, to + 0.05])
    outer.box(0.08, high - low, 0.08, trim, long + 0.01, low, Z);
  outer.box(0.4, 0.05, broad + 0.3, trim, long + 0.14, low - 0.05, middle);
  outer.box(0.62, 0.035, broad + 0.2, trim, long + 0.32, high - 0.02, middle, 0, 0, 0.22);
  outer.box(0.03, 0.75, broad, door, long + 0.02, 0.15, middle);
  const [a, b, y0, y1] = KIOSK_WINDOW;
  oneWayPane(outer, 'l', (a + b) / 2, y0, [b - a, y1 - y0], wide - 0.05, 1, look.glass);
  for (const X of [a - 0.04, b + 0.04])
    outer.box(0.08, y1 - y0 + 0.12, 0.05, trim, X, y0 - 0.06, wide + 0.01);
  for (const y of [y0 - 0.07, y1]) outer.box(b - a + 0.16, 0.07, 0.06, trim, (a + b) / 2, y, wide + 0.01);
  for (const poster of KIOSK_POSTERS) pasteUp(outer, wide, poster);
  // the door at the back, with a pane
  outer.box(0.86, 1.98, 0.05, door, -1, 0, -wide - 0.02);
  outer.box(0.5, 0.6, 0.03, paint('#46525a', { roughness: 0.2 }), -1, 1.15, -wide - 0.04);
  for (const X of [-1.48, -0.52]) outer.box(0.1, 2.05, 0.07, trim, X, 0, -wide - 0.02);
  outer.box(1.06, 0.1, 0.07, trim, -1, 1.98, -wide - 0.02);
  outer.box(1, 0.3, 0.5, foundationStone, -1, -0.32, -wide - 0.25);
}

/**
 * Shelves with tobacco, chocolate and other small things, and the counter inside the hatch.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} half - half its length and half its width
 */
function stockKiosk(house, [long, wide]) {
  const area = [-long + 0.2, long - 0.2, -wide + 0.2, wide - 0.2];
  layFloorAndCeiling(house, area, { colour: '#7a6a55' }, { colour: '#e9e2cc' });
  const shelves = standHere(house, -long + 0.24, 0, Math.PI / 2);
  const wood = house.paint('#c9b083');
  for (const [row, y] of [0.4, 0.75, 1.05, 1.35, 1.65].entries()) {
    shelves.box(2 * wide - 0.6, 0.02, 0.26, wood, 0, y - 0.02, 0.13);
    fillShelf(shelves, house.name, {
      from: -wide + 0.4,
      to: wide - 0.4,
      y,
      v: 0.15,
      high: 0.28,
      seed: 21 + row * 7,
    });
  }
  const counter = standHere(house, long - 0.5, 0.9, Math.PI / 2);
  counter.box(2.6, 0.9, 0.42, wood, 0, 0, 0);
  const packets = ['#b8352c', '#e2dccb', '#2f4f7d', '#c99a3a', '#5a3524'];
  for (let i = 0; i < 26; i++) {
    const height = 0.04 + ((i * 7) % 3) * 0.03;
    counter.box(0.08, height, 0.12, house.paint(packets[i % 5]), -1.2 + i * 0.095, 0.9, -0.05);
  }
  hangLamp(house, 0, 0, { drop: 0.3, radius: 0.12 });
}

/**
 * The tables and benches beside the kiosk, and the pole with the round yellow sign.
 */
function furnishKioskYard() {
  const shared = new Map();
  const { trim } = KIOSK_PAINT;
  for (const [x, y, angle] of KIOSK_TABLES) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, shared);
    build.box(1, 0.04, 0.8, trim, 0, 0.68, 0);
    for (const X of [-0.4, 0.4]) for (const Z of [-0.3, 0.3]) build.box(0.05, 0.74, 0.05, trim, X, -0.05, Z);
    obstacles.push([x, y, angle, 0.65, 0.55]);
  }
  for (const [x, y, angle] of KIOSK_BENCHES) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, shared);
    build.box(1.3, 0.04, 0.3, trim, 0, 0.42, 0);
    for (const X of [-0.5, 0.5]) build.box(0.05, 0.47, 0.26, trim, X, -0.05, 0);
    obstacles.push([x, y, angle, 0.75, 0.3]);
  }
  const [x, y] = SIGN_POLE;
  const pole = createBuilder(x, y, groundHeight(x, y), specialBox('kiosk')[2], shared);
  pole.box(0.09, 3.7, 0.09, paint('#4b4136'), 0, -0.2, 0);
  const plate = new THREE.CylinderGeometry(0.4, 0.4, 0.07, 32).rotateX(Math.PI / 2);
  pole.add(plate, paint('#ecd873', { roughness: 0.4 }), 0.44, 3.05, 0);
  obstacles.push([x, y, 0, 0.25, 0.25]);
  createBuilder(0, 0, 0, 0, shared).finish();
}

/**
 * Builds the kiosk and what stands around it.
 */
export function buildKiosk() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('kiosk');
  const half = [length / 2, width / 2];
  const { wall, trim } = KIOSK_PAINT;
  const look = {
    panel: '#e3d8b4',
    paint: '#e6dcbc',
    trim: '#d8cda9',
    door: '#8c3b34',
    dado: 0,
    height: eaves,
  };
  const house = createOpenHouse('kiosk', [x, y, base, angle], { ...look, wall, frame: trim }, () => false);
  // nobody can go in, but there is light in the hatch in the evening
  house.lampsAreLit = () => true;
  house.outer.box(length + 0.06, 0.9, width + 0.06, foundationStone, 0, -0.95, 0);
  const pane = ([from, to, y0, y1]) => ({ at: (from + to) / 2, width: to - from, y0, y1, kind: 'pane' });
  const [X, Z] = half.map((far) => far - 0.11);
  const line = { bottom: -0.06, top: eaves };
  house.walls([
    { side: 'l', at: Z, from: -X, to: X, out: 1, ...line, openings: [pane(KIOSK_WINDOW)] },
    { side: 'l', at: -Z, from: -X, to: X, out: -1, ...line },
    { side: 'g', at: X, from: -Z, to: Z, out: 1, ...line, openings: [pane(KIOSK_HATCH)] },
    { side: 'g', at: -X, from: -Z, to: Z, out: -1, ...line },
  ]);
  roofKiosk(house.outer, half, [eaves, ridge]);
  fitKiosk(house, half);
  stockKiosk(house, half);
  house.finish();
  furnishKioskYard();
}
