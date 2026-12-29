/**
 * @file Horten kino from 1936, in brick with a flat roof: the drawing of the architect Kristofer Lange from 1935.
 *
 * The round pillars and the cases with posters by the doors are from a colour film of the 1960s. The posters are made
 * up. Sizes are from the aerial photo of 1954.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { drawTownWindow, drawingBoard } from '../houses/front-board.js';
import { DOOR_GLASS } from '../houses/street-shops.js';
import { boxHouse, startHouse } from './drawn-house.js';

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
 * A single letter of metal in front of the bricks.
 *
 * @param {string} letter - the letter
 */
function letterMaterial(letter) {
  const map = canvasTexture(64, 64, (c) => {
    c.font = '700 60px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#f3ecd6';
    c.fillText(letter, 32, 35);
  });
  return standardMaterial({ map, transparent: true, alphaTest: 0.4, roughness: 0.5 });
}

/**
 * The front towards Torget: pillars, doors and posters below the canopy, and a ribbon of windows above it.
 *
 * @param {Object} house - from startHouse
 * @param {Object} colours - brick, concrete and plaster
 */
function drawEntrance(house, { concrete, plaster }) {
  const { build, length } = house;
  const board = drawingBoard(house, 'l1');
  const { box, point, turn } = board;
  const steel = paint('#3a3f42', { roughness: 0.5 });
  box(0.02, length - 0.02, 0.05, 3.2, 0.06, plaster, 0.02);
  box(-0.3, length + 0.3, 3.2, 3.5, 2.3, concrete, 1.15);
  for (let i = 0; i < 6; i++) {
    const [X, , Z] = point(1.4 + i * ((length - 2.8) / 5), 0, 1.9);
    build.add(new THREE.CylinderGeometry(0.23, 0.23, 4, 18), plaster, X, 1.25, Z);
  }
  box(0, length, -0.5, 0.05, 2.2, concrete, 1.1);
  for (const at of [7.2, 9.1, 11, 12.9]) {
    box(at, at + 1.7, 0.1, 2.75, 0.08, steel, 0.06);
    for (const side of [0.12, 0.92]) box(at + side, at + side + 0.66, 0.35, 2.62, 0.06, DOOR_GLASS, 0.09);
  }
  for (const at of [1.2, 16.2]) {
    const [X, Y, Z] = point(at + 2, 1.65, 0.17);
    box(at, at + 4, 0.65, 2.65, 0.12, steel, 0.08);
    build.add(new THREE.PlaneGeometry(3.8, 1.8), posterCase(), X, Y, Z, 0, turn, 0);
  }
  // the ribbon of windows
  box(1, length - 1, 4.5, 6.1, 0.08, concrete, 0.03);
  for (let i = 0; i < 12; i++) {
    const at = 1.2 + i * 1.6;
    box(at, at + 1.46, 4.65, 5.95, 0.06, DOOR_GLASS, 0.06);
  }
  for (const [i, letter] of [...'KINO'].entries()) {
    const [X, Y, Z] = point(1.2 + i * 1.05, 4, 2.2);
    build.add(new THREE.PlaneGeometry(1, 1), letterMaterial(letter), X, Y, Z, 0, turn, 0);
  }
}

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
  drawEntrance(front, { concrete, plaster });
  // small square vents high up on the hall, and the doors out
  for (const key of ['g1', 'g-1', 'l-1']) {
    const board = drawingBoard(hall, key);
    for (let at = 2; at < board.long - 1; at += 2.4)
      board.box(at, at + 0.45, hall.eaves - 1.3, hall.eaves - 0.85, 0.05, hall.darkMat, 0.02);
  }
  const side = drawingBoard(hall, 'g1');
  for (const at of [5, 18]) side.box(at, at + 1.7, 0.05, 2.4, 0.08, paint('#5a3a28', { kind: 1 }), 0.03);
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
