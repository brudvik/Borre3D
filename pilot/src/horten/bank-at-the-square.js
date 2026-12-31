/**
 * @file What the file of Hortens Sparebank at Torget cannot tell: the oak above the neon letters on the roof, the arms
 * of the town on the front, the two columns in the entrance and the names in three of the windows. The walls are in
 * `data/horten/060.json`.
 *
 * The shapes are from Mittet's postcards of about 1964, and the colours from Widerøe's photo of 30 September 1964. The
 * colours of the arms are those that Joh. Beck gave in 1911: gold and black on blue, and a red rose on silver.
 */
import { whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { drawingBoard } from '../houses/front-board.js';
import { hangLetters } from '../houses/letters.js';
import { startHouse } from './drawn-house.js';

/** The middle of the oak, in metres from the left corner. */
const OAK_AT = 10.4;

/** The middle of the arms, in metres from the left corner. */
const ARMS_AT = 10;

/** The boughs of the oak in the picture: middle across and down, and half the width and height. */
const BOUGHS = [
  [128, 62, 62, 34],
  [70, 96, 48, 28],
  [186, 96, 48, 28],
  [46, 128, 40, 20],
  [210, 128, 40, 20],
  [128, 104, 66, 34],
];

/** Names in the windows of the third storey, by the number of the window from the left. */
const WINDOW_WORDS = [
  ['LIV', 3],
  ['FRAM', 4],
  ['BRANN', 5],
];

/**
 * Draws a filled shape.
 *
 * @param {CanvasRenderingContext2D} c - the picture
 * @param {string} colour - its colour
 * @param {number[][]} points - corners, across and down
 */
function fillCorners(c, colour, points) {
  c.fillStyle = colour;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.fill();
}

/** The oak: a pale green crown with holes between the leaves, and a brown trunk. */
function oakMaterial() {
  const map = canvasTexture(256, 224, (c) => {
    for (const [colour, grow] of [
      ['#4e6b4b', 5],
      ['#a9bf95', 0],
    ])
      for (const [x, y, wide, high] of BOUGHS) {
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(x, y, wide + grow, high + grow, 0, 0, 7);
        c.fill();
      }
    fillCorners(c, '#6b4030', [
      [112, 78],
      [144, 78],
      [142, 170],
      [172, 204],
      [84, 204],
      [114, 170],
    ]);
    for (const side of [-1, 1])
      fillCorners(c, '#6b4030', [
        [128, 150],
        [128, 128],
        [128 + side * 62, 92],
        [128 + side * 66, 100],
      ]);
  });
  return standardMaterial({ map, transparent: true, alphaTest: 0.4, side: 2, roughness: 0.5 });
}

/** The arms of the town: the fortress and the armoured ship, the rose, and a crown of walls on top. */
function armsMaterial() {
  const map = canvasTexture(160, 256, (c) => {
    c.fillStyle = '#c9a545';
    c.fillRect(28, 26, 104, 22);
    for (const x of [28, 70, 112]) c.fillRect(x, 8, 20, 20);
    const shield = [
      [18, 54],
      [142, 54],
      [142, 200],
      [80, 246],
      [18, 200],
    ];
    fillCorners(c, '#e8e8e2', shield);
    fillCorners(c, '#3f72a6', [shield[0], [142, 200], shield[3], shield[4]]);
    // the round tower and the wall, the ship, and the waves
    c.fillStyle = '#d0a93f';
    c.fillRect(24, 96, 26, 84);
    for (const x of [24, 34, 44]) c.fillRect(x, 88, 6, 9);
    c.fillRect(24, 146, 66, 34);
    fillCorners(c, '#23262a', [
      [40, 182],
      [122, 182],
      [112, 196],
      [48, 196],
    ]);
    for (const [x, high] of [
      [66, 26],
      [80, 34],
      [94, 24],
    ])
      c.fillRect(x, 184 - high, 5, high);
    c.strokeStyle = '#e8e8e2';
    c.lineWidth = 4;
    for (const y of [204, 216]) {
      c.beginPath();
      for (let x = 30; x < 131; x += 4) c.lineTo(x, y + Math.sin(x / 7) * 3);
      c.stroke();
    }
    c.fillStyle = '#b3292e';
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(112 + Math.sin(i * 1.257) * 13, 94 - Math.cos(i * 1.257) * 13, 10, 0, 7);
      c.fill();
    }
    c.fillStyle = '#d0a93f';
    c.beginPath();
    c.arc(112, 94, 6, 0, 7);
    c.fill();
  });
  return standardMaterial({ map, transparent: true, alphaTest: 0.4, side: 2, roughness: 0.55 });
}

/** Builds the oak, the arms, the columns and the names. */
export function buildBankAtTheSquare() {
  const house = startHouse('HORTEN-060');
  const board = drawingBoard(house, 'l1');
  const { build, eaves } = house;
  const steel = paint('#4a4f50', { roughness: 0.6 });
  const [, back, Z] = board.point(OAK_AT, eaves + 3.35, -1.1);
  build.add(new THREE.PlaneGeometry(2.4, 2.1), oakMaterial(), board.point(OAK_AT, 0, 0)[0], back, Z);
  for (const side of [-0.5, 0, 0.5])
    board.box(OAK_AT + side - 0.03, OAK_AT + side + 0.03, eaves, eaves + 2.7, 0.06, steel, -1.2);
  const [X, Y, face] = board.point(ARMS_AT, 6.93, 0.09);
  build.add(new THREE.PlaneGeometry(0.98, 1.56), armsMaterial(), X, Y, face);
  for (const at of [9.3, 11.8]) {
    const [U, , W] = board.point(at, 0, 0.18);
    build.add(new THREE.CylinderGeometry(0.17, 0.17, 3.3, 20), whitePaint, U, 1.55, W);
  }
  for (const [word, number] of WINDOW_WORDS) {
    const middle = ((number - 0.5) * house.length) / 13;
    const half = word.length * 0.085;
    hangLetters(board, [word, middle - half, middle + half, 11.15, 0.22, '#ece7d6', 'plain'], 0.075);
  }
}
