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
import { PLAIN_PANE } from './phone-boxes.js';

/** The flagpoles: metres east and north, and height. The third stood before the police station. */
const SQUARE_POLES = [
  [1724, 3737.2, 8.2],
  [1728.3, 3734.3, 6.6],
  [1771.5, 3707.5, 9],
];

/** The rail for bicycles along the kerb: both ends. */
const BICYCLE_RAIL = [
  [1729.1, 3733.3],
  [1733.3, 3729.7],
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

/** The rail: a pipe on four legs, with bicycles on both sides of it. */
function parkByTheRail() {
  const [from, to] = BICYCLE_RAIL;
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy);
  const white = paint('#dddad0', { roughness: 0.5 });
  const aside = [-dy / long, dx / long].map((part) => part * -0.62);
  const ends = [from, to].map(([x, y]) => [x + aside[0], y + aside[1]]);
  const middle = [(ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2];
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
  parkBicycleRows([BICYCLE_RAIL, ...SHOP_BICYCLES]);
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

/** The moped, with a tall windscreen, a cover for the legs and bags at the back. */
function parkMoped() {
  const build = startOnSquare(1726.9, 3734.6, 0.75);
  const rubber = paint('#1b1b1b', { roughness: 0.8 });
  const red = paint('#7c2b26', { roughness: 0.35 });
  const steel = paint('#b9bcbd', { roughness: 0.3, metalness: 0.6 });
  const canvas = paint('#4f5148', { roughness: 0.9, side: 2 });
  const rod = (from, to, radius, material) => {
    const [a, b] = [from, to].map((point) => new THREE.Vector3(...point));
    const along = b.clone().sub(a);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      along.clone().normalize(),
    );
    const shape = new THREE.CylinderGeometry(radius, radius, along.length(), 8);
    const [X, Y, Z] = a.add(b).multiplyScalar(0.5).toArray();
    build.add(shape.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn)), material, X, Y, Z);
  };
  for (const X of [-0.58, 0.58]) {
    build.add(new THREE.TorusGeometry(0.26, 0.035, 8, 24), rubber, X, 0.3, 0);
    build.add(new THREE.TorusGeometry(0.225, 0.012, 6, 24), steel, X, 0.3, 0);
    build.add(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 12).rotateX(Math.PI / 2), steel, X, 0.3, 0);
    for (let i = 0; i < 6; i++) build.box(0.006, 0.44, 0.006, steel, X, 0.08, 0, 0, 0, (i * Math.PI) / 6);
    build.add(new THREE.TorusGeometry(0.31, 0.03, 5, 14, Math.PI * 0.75).rotateZ(0.4), red, X, 0.3, 0);
  }
  for (const side of [-0.055, 0.055]) {
    rod([0.58, 0.3, side], [0.4, 0.86, side], 0.018, steel);
    rod([-0.58, 0.3, side], [-0.2, 0.42, side], 0.018, red);
    rod([-0.58, 0.3, side], [-0.34, 0.7, side], 0.014, red);
  }
  rod([0.41, 0.8, 0], [-0.02, 0.4, 0], 0.035, red);
  rod([-0.02, 0.4, 0], [-0.3, 0.72, 0], 0.03, red);
  rod([0.4, 0.84, 0], [0.34, 1, 0], 0.02, steel);
  rod([0.3, 1, -0.3], [0.3, 1, 0.3], 0.014, steel);
  build.add(new THREE.SphereGeometry(0.14, 14, 10).scale(1.5, 0.75, 0.75), red, 0.14, 0.72, 0);
  build.add(new THREE.SphereGeometry(0.075, 12, 8), steel, 0.47, 0.88, 0);
  build.box(0.2, 0.2, 0.17, steel, -0.05, 0.24, 0);
  build.add(new THREE.SphereGeometry(0.13, 12, 8).scale(1.25, 0.45, 1), rubber, -0.3, 0.8, 0);
  build.box(0.36, 0.02, 0.2, steel, -0.62, 0.66, 0);
  for (const side of [-1, 1]) {
    build.box(0.38, 0.3, 0.13, canvas, -0.62, 0.38, side * 0.18);
    build.box(0.4, 0.09, 0.15, paint('#5f6156'), -0.62, 0.62, side * 0.18);
    // the cover for the legs, and the grips
    build.box(0.02, 0.46, 0.3, canvas, 0.41, 0.52, side * 0.2, 0, side * 0.35, 0.22);
    build.add(
      new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8).rotateX(Math.PI / 2),
      rubber,
      0.3,
      1,
      side * 0.3,
    );
  }
  // the windscreen, clear above and canvas below
  build.box(0.014, 0.42, 0.56, PLAIN_PANE, 0.33, 1.1, 0, 0, 0, 0.16);
  build.box(0.02, 0.24, 0.6, canvas, 0.39, 0.88, 0, 0, 0, 0.16);
  rod([0.1, 0.26, 0.08], [0, 0.01, 0.24], 0.012, steel);
  build.obstruct(0, 0, 0.95, 0.4);
}

/**
 * Sets up all of it.
 */
export function furnishSquare() {
  raiseSquarePoles();
  parkByTheRail();
  hangPostedCase();
  parkMoped();
}
