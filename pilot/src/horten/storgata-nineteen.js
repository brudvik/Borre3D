/**
 * @file Storgata 19: smooth plaster, a flat roof, a tower with the number 19 and a tall field of glass bricks.
 *
 * It was being roofed when the aerial photo was taken in June 1954, and stands finished in the film from 1958. The
 * front follows the house as it still is. The pale plaster, the awnings, the low number on the tower and the yellow
 * curtains of the café Fylkingen are from Widerøe's colour photo of July 1960.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import { shopGlass } from '../houses/shop-display.js';
import { drawTownWindow, drawingBoard } from '../houses/front-board.js';
import { addStreetFront } from '../houses/street-front.js';
import { DOOR_GLASS, drawAwning, hangShopSign } from '../houses/street-shops.js';
import { boxHouse, startHouse } from './drawn-house.js';

/** The tower: from and to in metres from the left corner, how far it stands out, and its height. */
const TOWER = { from: 14.2, to: 19.4, out: 0.45, high: 12.6 };

/** Glass bricks with their joints. */
function glassBricks() {
  const map = canvasTexture(64, 256, (c, w, h) => {
    c.fillStyle = '#c9cbc2';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 4; x++) {
        c.fillStyle = (x + y) % 3 ? '#7d9896' : '#91aaa6';
        c.fillRect(x * 16 + 1.5, y * 16 + 1.5, 13, 13);
      }
  });
  const bricks = standardMaterial({ map, roughness: 0.25, envMapIntensity: 0.9 });
  bricks.userData.isGlass = 1;
  return bricks;
}

/** The big number on the tower: strokes as [from the left, up, width, height] for the 1, and rings for the 9. */
function raiseNumber({ house, box, point }) {
  const metal = paint('#4d4c49', { roughness: 0.6 });
  const [left, low] = [TOWER.from + 0.9, 3.75];
  const out = TOWER.out + 0.08;
  box(left + 0.3, left + 0.5, low, low + 1.7, 0.1, metal, out);
  box(left + 0.08, left + 0.32, low + 1.3, low + 1.48, 0.1, metal, out);
  const [X, Y, Z] = point(left + 1.15, low + 1.2, out);
  house.build.add(new THREE.TorusGeometry(0.4, 0.1, 8, 24), metal, X, Y, Z);
  box(left + 1.45, left + 1.65, low + 0.2, low + 1.2, 0.1, metal, out);
  box(left + 0.85, left + 1.6, low, low + 0.2, 0.1, metal, out);
}

/**
 * Builds the house.
 */
export function buildStorgataNineteen() {
  const house = startHouse('HORTEN-014');
  const { build, length, width, eaves, wallMat } = house;
  const slab = paint('#b3b0a6', { kind: 5 });
  boxHouse(house, slab);
  const board = drawingBoard(house, 'l1');
  const { box } = board;
  const steel = paint('#3b4146', { roughness: 0.6 });
  const curtain = paint('#c9a94e');
  // left of the tower: two rows of square windows
  for (const sill of [4.6, 7.5])
    for (let i = 0; i < 6; i++) drawTownWindow(board, [1.7 + i * 2.2, sill, 1.35, 1.4], 'plain', slab);
  // the tower
  const { from, to, out, high } = TOWER;
  box(from, to, 3.4, high, 5, wallMat, out - 2.5);
  box(from - 0.1, to + 0.1, high, high + 0.14, 5.2, slab, out - 2.5);
  box(to - 2.05, to - 0.55, 5.9, 10.4, 0.06, slab, out + 0.02);
  box(to - 1.9, to - 0.7, 6.05, 10.25, 0.05, glassBricks(), out + 0.05);
  raiseNumber(board);
  // right of the tower: a ribbon of windows, and the terrace above it
  box(to + 0.5, length - 0.7, 4.4, 6.5, 0.1, steel, 0.03);
  for (let i = 0; i < 6; i++) {
    const at = to + 0.65 + i * 1.42;
    box(at, at + 1.28, 4.55, 6.35, 0.06, windowMaterial(), 0.07);
    // the yellow curtains, drawn to one side
    box(at + (i % 2 ? 0.05 : 0.8), at + (i % 2 ? 0.48 : 1.23), 4.6, 6.3, 0.03, curtain, 0.1);
  }
  box(to + 0.2, length, 7.5, 7.62, 0.5, slab, 0.2);
  box(to + 0.2, length, 8.45, 8.5, 0.05, steel, 0.4);
  for (let at = to + 0.4; at < length; at += 0.9) box(at, at + 0.04, 7.6, 8.5, 0.04, steel, 0.4);
  for (let i = 0; i < 3; i++) drawTownWindow(board, [to + 2.2 + i * 2.8, 8, 1.6, 1.4], 'plain', slab);
  // the canopy and the shops
  box(-0.1, length + 0.1, 3.15, 3.42, 0.3, slab, 0.15);
  const stone = paint('#4b4a48', { roughness: 0.5 });
  box(0.02, length - 0.02, 0.05, 3.15, 0.06, stone, 0.02);
  for (const [a, b, goods] of [
    [0.7, 3.8, 'clothes'],
    [5.3, 9.2, 'clothes'],
    [9.6, 12.8, 'clothes'],
    [19.4, 23, 'books'],
    [23.4, 26.4, 'books'],
  ]) {
    box(a - 0.1, b + 0.1, 0.45, 2.95, 0.07, steel, 0.05);
    box(a, b, 0.55, 2.85, 0.06, shopGlass(goods), 0.08);
  }
  for (const at of [4.55, 14.6, 17.6, 27.4]) {
    box(at - 0.55, at + 0.55, 0.05, 2.9, 0.08, paint('#5a3a24', { kind: 1 }), 0.05);
    box(at - 0.36, at + 0.36, 0.5, 2.7, 0.05, DOOR_GLASS, 0.09);
  }
  hangShopSign(board, ['BLUE MASTER', 5.4, 10.4, 3.46, 0.55, '#243d63', '#f1ecdc']);
  hangShopSign(board, ['Fylkingen', 19.8, 23.6, 3.46, 0.7, '#8fb0c4', '#26354a']);
  for (const [a, b] of [
    [0.5, 4.1],
    [4.4, 9.4],
    [19.4, 23.1],
    [23.5, 26.5],
  ])
    drawAwning(board, [a, b, 3.1, '#e6e0cc']);
  const plain = (places) => ({
    frame: '#b3b0a6',
    floors: [1, 4.6, 7.5].map((sill) => [sill, 1.4, 1.35, places]),
  });
  addStreetFront(house, 'l-1', plain(9));
  addStreetFront(house, 'g1', { frame: '#b3b0a6', floors: [[4.6, 1.4, 1.35, 5]] });
  build.box(length * 0.32, 2.4, width * 0.5, wallMat, length * 0.3, eaves - 0.3, -width * 0.1);
}
