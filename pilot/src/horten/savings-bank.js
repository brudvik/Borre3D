/**
 * @file Hortens Sparebank on the corner of Storgata and Lystlundveien, with its door in the cut corner.
 *
 * It follows a photo from 1935, which is in the public domain, and the house as it still stands.
 */
import { paint } from '../core/materials.js';
import { addHippedRoof } from '../houses/roofs.js';
import { addStreetFront } from '../houses/street-front.js';
import { DOOR_GLASS, hangShopSign } from '../houses/street-shops.js';
import { startHouse } from './drawn-house.js';
import { STONE } from '../shading/masonry.js';

/** How much of the corner is cut, in metres along both walls. */
const CUT = 3;

/**
 * Builds the bank.
 */
export function buildSavingsBank() {
  const house = startHouse('HORTEN-049');
  const { build, length, width, eaves, ridge, wallMat, deep } = house;
  const [a, b] = [length / 2, width / 2];
  const stone = paint('#8f8c86', { kind: STONE.hewn });
  const outline = [
    [-a + CUT, -b],
    [a, -b],
    [a, b],
    [-a, b],
    [-a, -b + CUT],
  ];
  for (const [i, [X, Z]] of outline.entries()) {
    const [U, W] = outline[(i + 1) % outline.length];
    build.face(wallMat, [X, 0, Z], [U, 0, W], [U, eaves, W], [X, eaves, Z]);
    build.face(stone, [X, -deep, Z], [U, -deep, W], [U, 0.5, W], [X, 0.5, Z]);
  }
  addHippedRoof({ ...house, overhang: 0.45, slope: (ridge - eaves) / b, gutterMat: paint('#5b534b') });
  // the street and the end wall, each from the cut corner
  const side = (long, X, Z) => ({ ...house, length: long[0], width: long[1], halfWidth: long[1] / 2, X, Z });
  const front = { cornice: true, bands: [3.7], frame: '#efece2' };
  const street = side([length - CUT, width], CUT / 2, 0);
  const shifted = (part) => ({
    ...part,
    build: {
      ...build,
      box: (w, h, d, mat, X, Y, Z, ...turn) => build.box(w, h, d, mat, X + part.X, Y, Z + part.Z, ...turn),
    },
  });
  addStreetFront(shifted(street), 'l-1', {
    ...front,
    floors: [
      [4.5, 1.9, 1.15, 6, 'hood'],
      [1.2, 1.7, 1.15, 6],
    ],
  });
  addStreetFront(shifted(side([length, width - CUT], 0, CUT / 2)), 'g-1', {
    ...front,
    floors: [
      [4.5, 1.9, 1.15, 2, 'hood'],
      [1.2, 1.7, 1.15, 2],
    ],
  });
  // the corner itself, as a wall of its own
  const wide = CUT * Math.SQRT2;
  const middle = [-a + CUT / 2, -b + CUT / 2];
  const turn = Math.PI * 1.25;
  const at = (X, Z) => [
    middle[0] + Math.cos(turn) * X + Math.sin(turn) * Z,
    middle[1] - Math.sin(turn) * X + Math.cos(turn) * Z,
  ];
  const corner = {
    ...house,
    length: wide,
    width: 0,
    halfWidth: 0,
    build: {
      box: (w, h, d, mat, X, Y, Z) => {
        const [U, W] = at(X, Z);
        build.box(w, h, d, mat, U, Y, W, 0, turn, 0);
      },
      add: (geometry, mat, X, Y, Z) => {
        const [U, W] = at(X, Z);
        build.add(geometry, mat, U, Y, W, 0, turn, 0);
      },
    },
  };
  const { box } = corner.build;
  addStreetFront(corner, 'l1', { ...front, floors: [[4.5, 1.9, 1.2, 1, 'hood']] });
  for (const X of [-1.25, 1.25]) {
    build.add(new THREE.CylinderGeometry(0.2, 0.24, 2.7, 14), stone, at(X, 0.75)[0], 1.85, at(X, 0.75)[1]);
    box(0.62, 0.3, 0.62, stone, X, 0.3, 0.75);
    box(0.56, 0.2, 0.56, stone, X, 3.1, 0.75);
  }
  box(3.3, 0.5, 1.25, stone, 0, 3.3, 0.55);
  box(1.5, 2.6, 0.08, paint('#5a3524', { kind: 1 }), 0, 0.45, 0.05);
  box(1.1, 0.9, 0.06, DOOR_GLASS, 0, 2, 0.09);
  for (let i = 0; i < 4; i++) box(3.1, 0.9, 0.34, stone, 0, -0.45 - i * 0.16, 1.05 + i * 0.32);
  box(3.3, 0.9, 1.1, stone, 0, -0.45, 0.45);
  const board = { house: corner, box: null, point: null, turn: 0 };
  board.box = (from, to, low, high, depth, mat, out) =>
    box(to - from, high - low, depth, mat, (from + to) / 2 - wide / 2, low, out);
  board.point = (X, Y, out) => [X - wide / 2, Y, out];
  hangShopSign(board, ['BANK', wide / 2 - 1.1, wide / 2 + 1.1, eaves - 0.62, 0.5, '#e9e5d8', '#2b2927']);
  build.obstruct(0, 0, a + 0.2, b + 0.2);
}
