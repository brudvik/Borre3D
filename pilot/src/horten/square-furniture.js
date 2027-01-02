/**
 * @file What stood about on the pavement by the fountain on Torget: flagpoles, a rail with bicycles, a case with
 * posters and a moped. All of it is in a postcard of the fountain from about 1964 in Nasjonalbiblioteket.
 *
 * The places are worked out from the postcard: the camera was found from the corners of the houses behind the fountain.
 * They are right within a metre or two. Colours are assumed, for the postcard is black and white.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { parkBicycleRows } from '../outdoors/bicycles.js';
import { parkMoped } from './moped.js';

/** The flagpoles: metres east and north, and height. The third stood before the police station. */
const SQUARE_POLES = [
  [1724, 3737.2, 8.2],
  [1728.3, 3734.3, 6.6],
  [1771.5, 3707.5, 9],
];

/**
 * The rails for bicycles along the kerb: both ends. The second, and the mopeds beside the fountain, are in a photo of
 * the savings bank from 1964, which the card HORTEN-063 names.
 */
const BICYCLE_RAILS = [
  [
    [1729.1, 3733.3],
    [1733.3, 3729.7],
  ],
  [
    [1708.6, 3749.1],
    [1713.9, 3744.7],
  ],
];

/** The mopeds: metres east and north, direction in radians, colour, and whether it is packed for a trip. */
const SQUARE_MOPEDS = [
  [1726.9, 3734.6, 0.75, '#7c2b26', true],
  [1716.4, 3739.9, 0.9, '#2f5546', false],
  [1717.05, 3739.4, 0.84, '#8f9a9c', false],
  [1717.7, 3738.9, 0.93, '#23272e', true],
];

/** Bicycles outside the shops by Torget: both ends of each row. */
const SHOP_BICYCLES = [
  [
    [1735.3, 3747.7],
    [1737.6, 3745.7],
  ],
  // on the side street by Alfred Berg, where a colour photo of 1964 shows some
  [
    [1629.3, 3736.3],
    [1630.4, 3735.3],
  ],
];

/**
 * Starts to build a loose thing on the square. Its parts go among those of the houses around.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction of its X in radians
 */
export const startOnSquare = (x, y, angle) =>
  createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));

/** Bare poles, painted white, with a button on top. */
function raiseSquarePoles() {
  const white = paint('#e8e6de', { roughness: 0.5 });
  for (const [x, y, high] of SQUARE_POLES) {
    const build = startOnSquare(x, y, 0);
    build.add(new THREE.CylinderGeometry(0.035, 0.065, high, 10), white, 0, high / 2 - 0.05, 0);
    build.add(new THREE.CylinderGeometry(0.09, 0.05, 0.09, 10), white, 0, high - 0.02, 0);
    build.add(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 12), white, 0, 0.04, 0);
    build.obstruct(0, 0, 0.14, 0.14);
  }
}

/**
 * A rail: two pipes on four legs.
 *
 * @param {number[][]} ends - metres east and north of both ends
 */
function raiseBicycleRail([from, to]) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy);
  const white = paint('#dddad0', { roughness: 0.5 });
  const aside = [-dy / long, dx / long].map((part) => part * -0.62);
  const stands = [from, to].map(([x, y]) => [x + aside[0], y + aside[1]]);
  const middle = [(stands[0][0] + stands[1][0]) / 2, (stands[0][1] + stands[1][1]) / 2];
  const build = startOnSquare(...middle, Math.atan2(dy, dx));
  const [cos, sin] = [dx / long, dy / long];
  for (const high of [0.28, 0.52]) {
    const pipe = new THREE.CylinderGeometry(0.024, 0.024, long + 0.3, 8).rotateZ(Math.PI / 2);
    build.add(pipe, white, 0, high, 0);
  }
  for (let i = 0; i < 4; i++) {
    const X = (i / 3 - 0.5) * (long + 0.2);
    const low = groundHeight(middle[0] + cos * X, middle[1] + sin * X) - groundHeight(...middle);
    build.add(new THREE.CylinderGeometry(0.028, 0.028, 0.8, 8), white, X, 0.14 + low / 2, 0);
  }
}

/** Three round labels above each other, as in the postcard. What they said cannot be read. */
const postedLabels = () =>
  standardMaterial({
    roughness: 0.6,
    map: canvasTexture(128, 256, (c) => {
      c.fillStyle = '#20332b';
      c.fillRect(0, 0, 128, 256);
      for (const [i, colour] of ['#e2ddcc', '#d9b24a', '#e2ddcc'].entries()) {
        const y = 46 + i * 80;
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(64, y, 48, 32, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#8e2b26';
        c.fillRect(30, y - 13, 68, 9);
        c.fillRect(38, y + 2, 52, 6);
      }
    }),
  });

/** The case on the second flagpole: a box with a sloping lid, and labels below it. */
function hangPostedCase() {
  const [x, y] = SQUARE_POLES[1];
  const build = startOnSquare(x, y, -0.3);
  const green = paint('#20332b', { roughness: 0.5 });
  for (const [side, turn] of [
    [1, 0],
    [-1, Math.PI],
  ]) {
    build.box(0.34, 0.76, 0.05, green, 0, 0.82, side * 0.1);
    build.add(new THREE.PlaneGeometry(0.31, 0.7), postedLabels(), 0, 1.2, side * 0.128, 0, turn);
  }
  build.box(0.4, 0.27, 0.3, green, 0, 1.6, 0);
  build.box(0.45, 0.03, 0.37, green, 0, 1.88, 0, 0.14);
  build.box(0.26, 0.035, 0.01, paint('#0e1512'), 0, 1.77, -0.152);
}

/**
 * Sets up all of it.
 */
export function furnishSquare() {
  raiseSquarePoles();
  BICYCLE_RAILS.forEach(raiseBicycleRail);
  parkBicycleRows([...BICYCLE_RAILS, ...SHOP_BICYCLES]);
  hangPostedCase();
  for (const [x, y, angle, colour, isPacked] of SQUARE_MOPEDS)
    parkMoped(startOnSquare(x, y, angle), colour, isPacked);
}
