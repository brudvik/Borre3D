/**
 * @file The house of Horten & Omegns Privatbank on the corner of Storgata and Skippergata. The streets meet at a blunt
 * angle, so the house has two wings, and a wall of its own across the corner. The walls are the three boxes in
 * `data/horten/051.json`, and the roof over them is drawn here, with its chimneys and the two flagpoles.
 *
 * The roof follows Widerøe's colour photos of 19 July 1960, and the outline the map of today: the house still stands.
 */
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { drawingBoard } from '../houses/front-board.js';
import { startHouse } from './drawn-house.js';

/** How far the eaves stand out, in metres. */
const BANK_EAVES = 0.35;

/** The two flagpoles: which building, and metres from the left end of its front. */
const LEANING_POLES = [
  [0, 6.2],
  [1, 2.2],
];

/**
 * Where two lines meet, each given by a point and a direction.
 *
 * @param {number[]} p - on the first line
 * @param {number[]} d - along it
 * @param {number[]} q - on the second line
 * @param {number[]} e - along it
 */
function crossing(p, d, q, e) {
  const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
  return [p[0] + d[0] * t, p[1] + d[1] * t];
}

/**
 * The lines of a wing in the ground of the first one: along the front, and out from it.
 *
 * @param {number[]} box - of the wing
 * @param {number[]} first - box of the wing that is drawn from
 */
function wingLines([x, y, angle, length, width], [x0, y0, turn]) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const [dx, dy] = [x - x0, y - y0];
  const middle = [dx * cos + dy * sin, dx * sin - dy * cos];
  const by = angle - turn;
  const along = [Math.cos(by), -Math.sin(by)];
  const out = [Math.sin(by), Math.cos(by)];
  const at = (X, Z) => [middle[0] + along[0] * X + out[0] * Z, middle[1] + along[1] * X + out[1] * Z];
  return { along, at, a: length / 2, b: width / 2 };
}

/**
 * A flagpole that leans out over the street from under the windows of the upper floor.
 *
 * @param {Object} house - from startHouse
 * @param {number} at - metres from the left end of the front
 */
function leanPole(house, at) {
  const board = drawingBoard(house, 'l1');
  const [foot, out, rise] = [3.7, 1.9, 3.4];
  const [X, Y, Z] = board.point(at, foot + rise / 2, 0.15 + out / 2);
  const pole = new THREE.CylinderGeometry(0.035, 0.05, Math.hypot(out, rise), 8);
  house.build.add(pole.rotateX(Math.atan2(out, rise)), whitePaint, X, Y, Z);
  board.box(at - 0.07, at + 0.07, foot - 0.1, foot + 0.12, 0.25, whitePaint, 0.12);
}

/** Builds the roof, the gable, the wall against the neighbour, the chimneys and the poles. */
export function buildPrivateBank() {
  const houses = [0, 1, 2].map((index) => startHouse('HORTEN-051', index));
  const [house] = houses;
  const { build, eaves, wallMat, roofMat } = house;
  const ridge = eaves + 3.7;
  const [side, main, corner] = houses.map(({ box }) => wingLines(box, house.box));
  const o = BANK_EAVES;
  const low = eaves + 0.05 - (o * 3.7) / side.b;
  const top = crossing(side.at(0, 0), side.along, main.at(0, 0), main.along);
  const valley = crossing(side.at(0, -side.b), side.along, main.at(0, -main.b), main.along);
  const front = (wing) => wing.at(0, wing.b + o);
  const right = crossing(front(side), side.along, front(corner), corner.along);
  const left = crossing(front(main), main.along, front(corner), corner.along);
  const [east, wall] = [-side.a - 0.2, main.a];
  const old = paint('#8a5a47', { kind: 3, side: 2 });
  const plane = (mat, ...points) => build.face(mat, ...points.map(([[X, Z], Y]) => [X, Y + 0.1, Z]));
  plane(roofMat, [right, low], [side.at(east, side.b + o), low], [side.at(east, 0), ridge], [top, ridge]);
  plane(roofMat, [left, low], [right, low], [top, ridge]);
  plane(roofMat, [main.at(wall, main.b + o), low], [left, low], [top, ridge], [main.at(wall, 0), ridge]);
  plane(old, [valley, eaves], [side.at(east, -side.b), eaves], [side.at(east, 0), ridge], [top, ridge]);
  plane(old, [valley, eaves], [main.at(wall, -main.b), eaves], [main.at(wall, 0), ridge], [top, ridge]);
  // the light gable to the east, and the brick wall that stands above the roof next to the neighbour
  const gable = (wing, X, mat, up) =>
    plane(
      mat,
      [wing.at(X, wing.b), eaves - 0.1],
      [wing.at(X, -wing.b), eaves - 0.1],
      [wing.at(X, 0), ridge + up],
    );
  gable(side, -side.a, wallMat, -0.15);
  const brick = paint('#8d5644', { kind: 6, side: 2 });
  const cap = paint('#b9b7ae');
  const rise = Math.atan2(3.7, main.b);
  const turnOf = ({ along }) => Math.atan2(-along[1], along[0]);
  for (const s of [-1, 1]) {
    const [X, Z] = main.at(wall - 0.1, (s * main.b) / 2);
    const long = Math.hypot(3.7, main.b);
    const slab = (w, h, mat, up) => {
      const shape = new THREE.BoxGeometry(w, h, long).rotateX(s * rise);
      build.add(shape, mat, X, (eaves + ridge) / 2 + up, Z, 0, turnOf(main), 0);
    };
    slab(0.3, 0.7, brick, 0.15);
    slab(0.4, 0.08, cap, 0.62);
  }
  // white tiles over the edges of the corner, and tiles along the ridges
  const strip = ([p, y], [q, z], mat, size) => {
    const [dx, dy, dz] = [q[0] - p[0], z - y, q[1] - p[1]];
    const flat = Math.hypot(dx, dz);
    const shape = new THREE.BoxGeometry(size, 0.12, Math.hypot(flat, dy)).rotateX(-Math.atan2(dy, flat));
    build.add(shape, mat, (p[0] + q[0]) / 2, (y + z) / 2 + 0.14, (p[1] + q[1]) / 2, 0, Math.atan2(dx, dz), 0);
  };
  for (const end of [left, right]) strip([end, low], [top, ridge], paint('#c9cac6'), 0.26);
  strip([top, ridge], [side.at(east, 0), ridge], roofMat, 0.24);
  strip([top, ridge], [main.at(wall, 0), ridge], roofMat, 0.24);
  const gutter = paint('#5d5850');
  for (const [p, q] of [
    [side.at(east, side.b + o), right],
    [right, left],
    [left, main.at(wall, main.b + o)],
  ])
    strip([p, low - 0.16], [q, low - 0.16], gutter, 0.14);
  // the flat dormer towards the yard, and the chimneys
  const put = (wing, X, Z, [w, h, d], y, mat) => {
    const [U, W] = wing.at(X, Z);
    build.box(w, h, d, mat, U, y, W, 0, turnOf(wing), 0);
  };
  put(side, 0.6, -1.9, [6.8, 2.1, 3.2], ridge - 2.2, wallMat);
  put(side, 0.6, -1.9, [7.1, 0.12, 3.5], ridge - 0.12, paint('#8f8f8b'));
  for (const [X, Z, up] of [
    [4.6, -0.9, 1.5],
    [-3.3, -3.3, 0.9],
  ]) {
    put(side, X, Z, [0.75, up + 1.2, 0.75], ridge - 1.2, brick);
    put(side, X, Z, [0.85, 0.12, 0.85], ridge + up, cap);
  }
  put(main, 2.6, -0.4, [0.7, 1.9, 0.7], ridge - 0.9, brick);
  for (const [index, at] of LEANING_POLES) leanPole(houses[index], at);
}
