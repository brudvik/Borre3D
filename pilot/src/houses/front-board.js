/**
 * @file One side of a town house as a drawing board, and the windows with moulded frames that are put on it.
 */
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';
import { place, wallPoint } from './wall-geometry.js';

/**
 * Where a front begins and ends, in metres from the left. A cut corner takes some of it.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} face - `l` or `g`
 * @param {number} side - 1 or -1
 * @param {number} long - the length of the whole wall
 */
function frontSpan({ cut }, face, side, long) {
  if (!cut || cut[face == 'l' ? 1 : 0] != side) return [0, long];
  const isRight = face == 'l' ? cut[0] == side : cut[1] != side;
  return isRight ? [0, long - cut[2]] : [cut[2], long];
}

/**
 * One side of a house as a drawing board: metres from the left corner seen from the street, height, and distance out.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} key - `l1`, `l-1`, `g1` or `g-1`
 */
export function drawingBoard(house, key) {
  const [face, side] = [key[0], Number(key.slice(1))];
  const long = face == 'l' ? house.length : house.width;
  const turn = face == 'l' ? (side > 0 ? 0 : Math.PI) : (side * Math.PI) / 2;
  const [x, y, angle] = house.box;
  return {
    house,
    long,
    span: frontSpan(house, face, side, long),
    turn,
    box: (from, to, low, high, depth, mat, out = 0) =>
      place(house, face, side, (from + to) / 2 / long, to - from, high - low, depth, mat, low, out),
    point: (at, Y, out) => {
      const [X, Z] = wallPoint(house, face, side, at / long, out);
      return [X, Y, Z];
    },
    // the pavement in front of the wall, seen from the ground floor
    pavement: (at) => {
      const [X, Z] = wallPoint(house, face, side, at / long, 0.8);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      return groundHeight(x + cos * X + sin * Z, y + sin * X - cos * Z) + 0.1 - house.box[5];
    },
  };
}

/**
 * A window with its frame. The styles are `plain`, `hood` with a cornice above, `pediment`, `arch`,
 * `pane`: one large pane in a thin frame, as in the houses of the 1950s, and `sliding`: the same with a narrow part to
 * the right that has a small pane on top.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} hole - middle, sill, width and height in metres
 * @param {string} style - how the frame is made
 * @param {THREE.Material} frame - colour of the frame
 * @param {THREE.Material} [glass] - another kind of glass than in a home
 */
export function drawTownWindow(
  { house, box, point },
  [at, sill, wide, high],
  style,
  frame,
  glass = windowMaterial(),
) {
  const { frameMat, build } = house;
  const [a, b, top] = [at - wide / 2, at + wide / 2, sill + high];
  if (style == 'pane' || style == 'sliding') {
    box(a - 0.05, b + 0.05, sill - 0.05, top + 0.05, 0.05, frame, 0.01);
    box(a - 0.08, b + 0.08, sill - 0.1, sill - 0.05, 0.12, frame, 0.05);
    box(a + 0.03, b - 0.03, sill + 0.03, top - 0.03, 0.05, glass, 0.02);
    if (style == 'sliding') {
      const bar = a + wide * 0.7;
      box(bar - 0.04, bar + 0.04, sill, top, 0.04, frame, 0.05);
      box(bar, b, top - high * 0.3, top - high * 0.3 + 0.06, 0.04, frame, 0.05);
    }
    return;
  }
  const edge = style == 'plain' ? 0.1 : 0.17;
  box(a - edge, b + edge, sill - 0.05, top + edge, 0.07, frame, 0.03);
  box(a - edge - 0.08, b + edge + 0.08, sill - 0.15, sill - 0.04, 0.2, frame, 0.09);
  if (style == 'hood' || style == 'pediment') {
    box(a - 0.24, b + 0.24, top + 0.2, top + 0.42, 0.1, frame, 0.05);
    box(a - 0.32, b + 0.32, top + 0.42, top + 0.52, 0.24, frame, 0.12);
  }
  if (style == 'pediment')
    build.face(
      frame,
      point(a - 0.32, top + 0.52, 0.16),
      point(b + 0.32, top + 0.52, 0.16),
      point(at, top + 0.94, 0.16),
    );
  if (style == 'arch')
    for (let i = 0; i < 4; i++) {
      const half = (wide / 2 + 0.17) * Math.sqrt(1 - ((i + 0.5) / 4) ** 2);
      box(at - half, at + half, top + 0.17 + i * 0.09, top + 0.26 + i * 0.09, 0.07, frame, 0.03);
    }
  box(a, b, sill, top, 0.05, glass, 0.06);
  box(at - 0.045, at + 0.045, sill, top, 0.05, frameMat, 0.075);
  box(a, b, sill + high * 0.68, sill + high * 0.68 + 0.07, 0.05, frameMat, 0.075);
}
