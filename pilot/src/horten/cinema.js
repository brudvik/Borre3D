/**
 * @file Horten kino from 1936, in brick with a flat roof, by the architect Kristofer Lange.
 *
 * The front is from two photographs of Torget from about 1964: nine windows, a clock without a face, the name on
 * the canopy, and a tobacconist nearest the bank. The cases with posters are from a colour film of the 1960s, and the
 * posters are made up. Sizes are from the aerial photo of 1954.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { drawTownWindow, drawingBoard } from '../houses/front-board.js';
import { hangLetters } from '../houses/letters.js';
import { DOOR_GLASS, drawAwning, drawShop, hangShopSign } from '../houses/street-shops.js';
import { boxHouse, startHouse } from './drawn-house.js';
import { growClimber } from '../semb/manor-climbers.js';
import { standIceCreamBoy } from './ice-cream-sign.js';

/** Sky, hill or figure, and lettering of the posters. */
const FILM_POSTERS = [
  ['#27415f', '#c9563a', '#efe2b8', 'I KVELD'],
  ['#8a2f28', '#e2b04a', '#f4ead0', 'NESTE FILM'],
  ['#35503f', '#d8c48a', '#f1ead6', 'KOMMER'],
];

/** The posters side by side, as one picture for each case. */
function posterCase() {
  const map = canvasTexture(384, 192, (c) => {
    c.fillStyle = '#1f1c1a';
    c.fillRect(0, 0, 384, 192);
    for (const [i, [sky, shape, letters, text]] of FILM_POSTERS.entries()) {
      const x = 10 + i * 124;
      c.fillStyle = sky;
      c.fillRect(x, 10, 116, 172);
      c.fillStyle = shape;
      c.beginPath();
      if (i == 0) c.arc(x + 58, 100, 36, 0, 7);
      else if (i == 1) c.rect(x + 34, 58, 48, 84);
      else c.ellipse(x + 58, 118, 48, 26, 0, 0, 7);
      c.fill();
      c.fillStyle = letters;
      c.font = '700 19px Arial,sans-serif';
      c.textAlign = 'center';
      c.fillText(text, x + 58, 36, 106);
      c.fillRect(x + 16, 160, 84, 4);
      c.fillRect(x + 28, 169, 60, 3);
    }
  });
  return standardMaterial({ map, roughness: 0.5 });
}

/**
 * The clock on the bricks: twelve strokes in a ring, and two hands.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} at - metres from the left corner to the middle
 * @param {number} high - metres above the floor to the middle
 */
function hangCinemaClock({ house, point, turn }, at, high) {
  const metal = paint('#e4e1d6', { roughness: 0.5 });
  const stroke = (angle, from, to, wide) => {
    const [a, b] = [from, to].map((r) => [at + Math.sin(angle) * r, high + Math.cos(angle) * r]);
    const [X, Y, Z] = point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.36);
    const bar = new THREE.BoxGeometry(wide, to - from, 0.03).applyMatrix4(
      new THREE.Matrix4().makeRotationZ(-angle),
    );
    house.build.add(bar, metal, X, Y, Z, 0, turn, 0);
  };
  for (let hour = 0; hour < 12; hour++) stroke((hour * Math.PI) / 6, 0.66, 0.8, 0.07);
  stroke(4.0, 0, 0.62, 0.05);
  stroke(0.9, 0, 0.44, 0.07);
}

/**
 * The tobacconist nearest the bank, with a striped awning.
 *
 * @param {Object} board - from drawingBoard
 */
function drawTobacconist(board) {
  const openings = [
    ['D', 3.6, 4.5],
    ['W', 4.7, 7.2],
  ];
  drawShop(board, { high: 2.9, wood: '#4a3a2c', openings });
  hangShopSign(board, ['TIEDEMANNS TOBAK', 3.6, 7.5, 2.74, 0.42, '#e9e3d2', '#7c2a22', null, 0.25]);
  drawAwning(board, [4.5, 7.4, 2.7, '#efe9da', '#9a4a3a']);
}

/**
 * The front towards Torget: gate, tobacconist, doors, posters and shop windows below the canopy, bricks above it.
 *
 * @param {Object} house - from startHouse
 * @param {Object} colours - brick, concrete and plaster
 */
function drawEntrance(house, { brick, concrete, plaster }) {
  const { build, length } = house;
  const board = drawingBoard(house, 'l1');
  const { box, point, turn } = board;
  const steel = paint('#3a3f42', { roughness: 0.5 });
  const dark = paint('#1d1b1a');
  // the wall stands a little further out than the part above the gate
  box(3.4, length, 3.3, house.eaves - 0.02, 0.3, brick, 0.15);
  box(3.3, length + 0.15, house.eaves - 0.2, house.eaves + 0.06, 0.5, concrete, 0.2);
  box(-0.1, length + 0.1, 3.18, 3.36, 1.5, concrete, 0.75);
  box(0, length, -0.5, 0.05, 1.2, concrete, 0.6);
  // the gate to the yard
  box(0.3, 3.1, -0.4, 3, 0.06, dark, 0.02);
  for (let at = 0.4; at < 3.1; at += 0.18) box(at, at + 0.03, -0.2, 1.5, 0.03, steel, 0.1);
  box(3.35, length, 0.05, 3.2, 0.06, plaster, 0.02);
  drawTobacconist(board);
  standIceCreamBoy(board, 3.15);
  box(7.8, 11.8, 0.05, 3.1, 0.05, dark, 0.05);
  for (const at of [8, 9.9]) {
    box(at, at + 1.7, 0.1, 2.75, 0.06, steel, 0.08);
    for (const side of [0.12, 0.92]) box(at + side, at + side + 0.66, 0.35, 2.62, 0.05, DOOR_GLASS, 0.1);
  }
  const [caseX, caseY, caseZ] = point(13.2, 1.7, 0.17);
  box(11.95, 14.45, 0.6, 2.8, 0.12, steel, 0.08);
  build.add(new THREE.PlaneGeometry(2.36, 1.9), posterCase(), caseX, caseY, caseZ, 0, turn, 0);
  drawShop(board, {
    ...{ high: 3, wood: '#6b665c', goods: 'books' },
    openings: [
      ['W', 15, 17.8],
      ['W', 18.5, 21.1],
    ],
  });
  const wall = outerBoard(board, 0.3);
  for (let i = 0; i < 9; i++) drawTownWindow(wall, [5 + i * 1.83, 4.6, 1.45, 1.4], 'pane', concrete);
  for (const at of [7, 10.7, 14.4, 18.1]) {
    box(at, at + 0.5, 8.85, 9.45, 0.04, dark, 0.31);
    box(at - 0.06, at + 0.56, 8.78, 8.85, 0.12, concrete, 0.34);
  }
  drawTownWindow(board, [1.7, 4.6, 1.5, 1.4], 'pane', concrete);
  drawTownWindow(board, [1.7, 8.7, 1.6, 0.7], 'pane', concrete);
  hangCinemaClock(board, 11.8, 7.1);
  hangLetters(board, ['KINO', 12.1, 14.9, 3.4, 0.75, '#2b2b2c', 'plain'], 1.2);
}

/**
 * The same board for a wall that stands further out.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} out - metres
 */
function outerBoard({ box, point, ...board }, out) {
  return {
    ...board,
    point: (at, high, from) => point(at, high, from + out),
    box: (from, to, low, high, thick, material, middle = 0) =>
      box(from, to, low, high, thick, material, middle + out),
  };
}

/** The plants on the wall to the south-east: metres from its middle, width and height. */
const CINEMA_CREEPER = [
  [10.4, 5.4, 9.6],
  [7.6, 5.8, 10.2],
  [4.9, 6, 9.9],
  [2.2, 5.8, 10.3],
  [-0.4, 6, 9.7],
  [-3.2, 6.2, 10.1],
  [-5.8, 5.6, 9.2],
  [-8.6, 5, 7.6],
];

/**
 * Builds the cinema.
 */
export function buildCinema() {
  const brick = paint('#8c5644', { kind: 6, side: 2 });
  const concrete = paint('#cbc6b8', { kind: 5 });
  const plaster = paint('#b9b5a9', { kind: 5 });
  const hall = { ...startHouse('HORTEN-054'), wallMat: brick };
  const front = { ...startHouse('HORTEN-054', 1), wallMat: brick };
  boxHouse(hall, concrete);
  boxHouse(front, concrete);
  drawEntrance(front, { brick, concrete, plaster });
  // small square vents high up on the hall, and the doors out
  for (const key of ['g1', 'g-1', 'l-1']) {
    const board = drawingBoard(hall, key);
    for (let at = 2; at < board.long - 1; at += 2.4)
      board.box(at, at + 0.45, hall.eaves - 1.3, hall.eaves - 0.85, 0.05, hall.darkMat, 0.02);
  }
  const side = drawingBoard(hall, 'g1');
  for (const at of [5, 18]) side.box(at, at + 1.7, 0.05, 2.4, 0.08, paint('#5a3a28', { kind: 1 }), 0.03);
  // Virginia creeper covers nearly all of the wall towards the monument. In May the leaves are small
  for (const [at, wide, high] of CINEMA_CREEPER)
    growClimber(hall.build, 'g', [at, 0, hall.length / 2], [wide, high], 1);
  for (const sill of [1.1, 4.5])
    drawTownWindow(drawingBoard(front, 'g-1'), [4.7, sill, 1.6, 1.4], 'plain', concrete);
  front.build.add(
    new THREE.CylinderGeometry(0.05, 0.07, 6, 8),
    concrete,
    -front.length / 2 + 1,
    front.eaves + 3,
    0,
  );
}
