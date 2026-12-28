/**
 * @file The basement of the town hall: the library, the lunch room, cloakrooms, archives and the boiler room.
 *
 * The library opened on 17 November 1959. The papers told of about 125 square metres, light walls and blue curtains.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangBasin, placeChair, placeShelves, placeTable, standHere } from './furniture.js';
import { placeCounter, placeDesk, placeOpalLamp, placeToilet } from './office-furniture.js';

/** Backs of books. */
const BOOKS = ['#6b2f2a', '#2f4a5a', '#7d6a3a', '#3f5640', '#8d4a32', '#c9bd9a', '#4a3d52'];

/** Folders in the archives. */
const FOLDERS = ['#8b7a58', '#a8996f', '#6d6a5c', '#7d4b38'];

/**
 * Shelves full of books, on one side or both.
 *
 * @param {Object} house - the basement
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 * @param {number} width - metres
 * @param {number} [height] - metres
 */
function placeBooks(house, X, Z, turn, width, height = 1.9) {
  const wood = indoorPaint(house.name, '#9a6d45', { roughness: 0.6 });
  const { box, block } = standHere(house, X, Z, turn);
  const rows = Math.round(height / 0.32);
  box(width, height, 0.03, wood, 0, 0, 0.02);
  for (const e of [-1, 1]) box(0.03, height, 0.26, wood, (e * width) / 2, 0, 0.13);
  for (let row = 0; row <= rows; row++) box(width, 0.025, 0.26, wood, 0, (row * height) / rows, 0.13);
  for (let row = 0; row < rows; row++)
    for (let u = -width / 2 + 0.04, i = row * 5; u < width / 2 - 0.1; i++) {
      const thick = 0.05 + 0.05 * ((i * 7) % 4);
      if ((i * 5 + row) % 13 != 0)
        box(
          Math.min(thick, width / 2 - u - 0.02) - 0.004,
          0.19 + 0.02 * ((i * 3) % 4),
          0.16,
          indoorPaint(house.name, BOOKS[(i * 3 + row) % BOOKS.length]),
          u + thick / 2,
          (row * height) / rows + 0.025,
          0.13,
        );
      u += thick;
    }
  block(width / 2 + 0.1, 0.35, 0, 0.13);
}

/**
 * The library, with the counter by the door and the reading room behind a wall of glass.
 *
 * @param {Object} house - the basement
 */
function furnishLibrary(house) {
  const [north, south, back] = [Math.PI / 2, -Math.PI / 2, Math.PI];
  for (const Z of [6, 4.4, 2.8]) placeBooks(house, 11.1, Z, north, 1.4);
  for (const X of [13.6, 15.2]) for (const turn of [north, south]) placeBooks(house, X - 0.25, 5, turn, 2.6);
  for (const X of [7.2, 8.9]) placeBooks(house, X, 1.2, back, 1.5);
  placeBooks(house, 15.6, -3.75, 0, 1.2, 1.2);
  for (const X of [8.2, 10.2]) placeBooks(house, X, -3.72, 0, 1.7, 0.95);
  // the desk where books are lent out, seen from the door
  placeCounter(house, [7.2, 9.4, -1.9, -1.35]);
  placeChair(house, 8.3, -2.45, 0, { seat: '#4c5a52' });
  house.inner.box(0.5, 0.18, 0.3, indoorPaint(house.name, '#8b5e3a'), 7.7, house.look.floor + 1.05, -1.6);
  placeTable(house, 13.4, 0, 0, [1.4, 0.8, 0.72], { colour: '#b08a5c' });
  for (const e of [-1, 1]) placeChair(house, 13.4, e * 0.75, e > 0 ? back : 0, { seat: '#3f5a78' });
  // the reading room
  for (const X of [9.2, 11.8]) {
    placeTable(house, X, -5.6, 0, [1.7, 0.9, 0.73], { colour: '#b08a5c' });
    for (const u of [-0.42, 0.42])
      for (const e of [-1, 1])
        placeChair(house, X + u, -5.6 + e * 0.75, e > 0 ? back : 0, { seat: '#3f5a78' });
  }
  placeDesk(house, 6, -6, 0, { width: 1.3 });
  for (const Z of [-5.8, -4.4]) placeBooks(house, 2.68, Z, north, 1.2);
  for (const [X, Z] of [
    [8.3, -1.6],
    [13.4, 0],
    [14.4, 5],
    [12.2, 4],
    [9.2, -5.4],
    [11.8, -5.4],
  ])
    placeOpalLamp(house, X, Z, 0.2);
}

/**
 * Lunch room, cloakrooms and toilets.
 *
 * @param {Object} house - the basement
 */
function furnishStaffRooms(house) {
  const [north, south, back] = [Math.PI / 2, -Math.PI / 2, Math.PI];
  for (const X of [7.6, 9.6]) {
    placeTable(house, X, 4.9, 0, [1.4, 0.8, 0.73], { colour: '#c9b58f' });
    for (const u of [-0.35, 0.35])
      for (const e of [-1, 1]) placeChair(house, X + u, 4.9 + e * 0.7, e > 0 ? back : 0, { seat: '#a8563a' });
  }
  const steel = indoorPaint(house.name, '#a9aaa4', { metalness: 0.6, roughness: 0.3 });
  house.inner.box(1.6, 0.88, 0.5, indoorPaint(house.name, '#d9d5c8'), 6.85, house.look.floor, 1.5);
  house.inner.box(1.66, 0.04, 0.54, steel, 6.85, house.look.floor + 0.88, 1.5);
  house.block(6.85, 1.5, 0.95, 0.4, house.look.floor);
  // men and ladies, with coat hooks along the wall
  for (const Z of [5.35, 6.35]) placeToilet(house, -0.55, Z, north);
  placeToilet(house, -0.55, 4.15, north);
  for (const Z of [2.45, 3.05]) {
    hangBasin(house, 0.8, Z, north);
    hangBasin(house, -0.7, Z, south);
  }
  const white = indoorPaint(house.name, '#efede4', { roughness: 0.2 });
  for (let i = 0; i < 4; i++)
    house.inner.box(0.26, 0.75, 0.4, white, 2.36, house.look.floor + 0.45, 4 + i * 0.75);
  for (const [X, Z] of [
    [4.2, 0],
    [0, 0],
    [-6, 0],
    [-12, 0],
    [8.4, 4.6],
    [1.7, 4],
    [-1.6, 4],
  ])
    placeOpalLamp(house, X, Z, 0.25);
}

/**
 * Archives, the boiler room and the spare room.
 *
 * @param {Object} house - the basement
 */
function furnishCellar(house) {
  const [north, south] = [Math.PI / 2, -Math.PI / 2];
  const steel = { colour: '#5f6a66', papers: FOLDERS };
  for (const X of [-5.72, -9.36, -11.07, -12.7, -14.42])
    for (const Z of [3.9, 5.9])
      placeShelves(house, X, Z, south, [1.8, 2.1, 0.36], { columns: 3, rows: 6, ...steel });
  for (const Z of [3.9, 5.9]) {
    placeShelves(house, -9.28, Z, north, [1.8, 2.1, 0.36], { columns: 3, rows: 6, ...steel });
    placeShelves(house, -2.6, Z, south, [1.8, 2.1, 0.36], { columns: 3, rows: 6, ...steel });
  }
  const boiler = indoorPaint(house.name, '#4f6b5e', { roughness: 0.6, metalness: 0.2 });
  const iron = indoorPaint(house.name, '#2a2b2a', { roughness: 0.5, metalness: 0.4 });
  const pipe = indoorPaint(house.name, '#b7b2a4');
  const { floor, height } = house.look;
  for (const Z of [-4.9, -3.6]) {
    house.inner.box(1.5, 1.7, 0.95, boiler, -14.2, floor + 0.1, Z);
    house.inner.box(1.6, 0.1, 1.05, iron, -14.2, floor, Z);
    house.inner.box(0.05, 0.5, 0.45, iron, -13.42, floor + 0.35, Z);
    house.inner.box(0.05, 0.16, 0.16, pipe, -13.42, floor + 1.35, Z);
    house.inner.box(0.12, height - floor - 1.8, 0.12, pipe, -13.9, floor + 1.8, Z);
    house.inner.box(1.4, 0.22, 0.22, iron, -15.1, floor + 1.35, Z);
  }
  house.inner.box(6.2, 0.12, 0.12, pipe, -10.8, height - 0.3, -3.6);
  house.block(-14.4, -4.25, 1.35, 1.4, floor);
  house.inner.add(
    new THREE.CylinderGeometry(0.75, 0.75, 2.6, 24).rotateZ(Math.PI / 2),
    iron,
    -9.4,
    floor + 1,
    -6,
  );
  house.block(-9.4, -6, 1.6, 1, floor);
  placeTable(house, 0, -5, 0, [1.8, 0.8, 0.74]);
  for (let i = 0; i < 6; i++) placeChair(house, -1.9 + i * 0.5, -2, 0);
  placeOpalLamp(house, 0, -4, 0.2);
  placeOpalLamp(house, -11, -4, 0.2);
}

/**
 * Furnishes the basement.
 *
 * @param {Object} house - the basement
 */
export function furnishBasement(house) {
  furnishLibrary(house);
  furnishStaffRooms(house);
  furnishCellar(house);
}
