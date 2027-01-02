/**
 * @file What the file of Borre Sparebank in Storgata 26 cannot tell: the neon tree beside the name, and the two
 * flagpoles that lean out from the front. The walls are in `data/horten/021.json`.
 *
 * Both follow the photo in the bank's book from 1966, as printed in Borreminne 2016, page 17. The colours are assumed.
 */
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { drawingBoard } from '../houses/front-board.js';
import { startHouse } from './drawn-house.js';

/** Where the poles are fixed, in metres from the left corner. */
const BANK_POLES = [5.6, 12.35];

/** How high up they are fixed, in metres. */
const BANK_POLE_FOOT = 7.15;

/** The crown of the tree: circles as metres from its middle, height and radius. */
const TREE_CROWN = [
  [-0.42, 0.42, 0.27],
  [0.42, 0.42, 0.27],
  [-0.2, 0.62, 0.28],
  [0.22, 0.62, 0.28],
  [0, 0.46, 0.34],
];

/**
 * A white flagpole that leans out from a front.
 *
 * @param {Object} build - builder of the house
 * @param {Object} board - from drawingBoard
 * @param {number} at - metres from the left corner
 * @param {number} foot - how high up it is fixed
 * @param {number} ahead - how far in front of the wall
 */
export function leanFlagpole(build, board, at, foot, ahead) {
  const [out, rise] = [2.6, 5.1];
  const long = Math.hypot(out, rise);
  const [X, Y, Z] = board.point(at, foot + rise / 2, ahead + out / 2);
  const away = Math.sign(Z - board.point(at, 0, 0)[2]);
  const pole = new THREE.CylinderGeometry(0.035, 0.055, long, 8).rotateX(away * Math.atan2(out, rise));
  build.add(pole, whitePaint, X, Y, Z);
  const [U, V, W] = board.point(at, foot + rise, ahead + out);
  build.add(new THREE.SphereGeometry(0.09, 10, 8), whitePaint, U, V, W);
  board.box(at - 0.07, at + 0.07, foot - 0.12, foot + 0.12, 0.4, whitePaint, ahead - 0.15);
}

/** Builds the tree and the poles. */
export function buildBorreSavingsBank() {
  const house = startHouse('HORTEN-021');
  const board = drawingBoard(house, 'l-1');
  const { build } = house;
  const [green, edge] = [paint('#3f6b46', { roughness: 0.4 }), paint('#23262a')];
  const disc = (radius, mat, at, high, out) => {
    const [X, Y, Z] = board.point(at, high, out);
    build.add(new THREE.CylinderGeometry(radius, radius, 0.06, 20).rotateX(Math.PI / 2), mat, X, Y, Z);
  };
  const [middle, low] = [14.2, 3.72];
  for (const [side, high, radius] of TREE_CROWN) {
    disc(radius + 0.05, edge, middle + side, low + high, 0.48);
    disc(radius, green, middle + side, low + high, 0.54);
  }
  board.box(middle - 0.1, middle + 0.1, low - 0.04, low + 0.4, 0.06, green, 0.5);
  // each of the large windows has a rail near the top
  for (const sill of [4.9, 8.1]) board.box(9.7, 15, sill + 1.45, sill + 1.52, 0.05, paint('#4d4238'), 0.33);
  for (const at of BANK_POLES) leanFlagpole(build, board, at, BANK_POLE_FOOT, 0.35);
}
