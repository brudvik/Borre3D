/**
 * @file The yard around Kronstad, Raveien 10: the van in front of the shop, the barrels by the back wall, the posts for
 * the washing line, and the pole with a street lamp by the lane. The gravel itself is in `data/plots.json`.
 *
 * The pale van is in the photo of about 1964, and in another picture from the 1960s. It stands where the aerial photo
 * of 18 May 1964 shows a car. The barrels and the posts are in the aerial photo of 1960, and so is the pole, which an
 * undated photo from the lane shows close by. Whose van it was is not known.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { standCars } from '../outdoors/cars.js';

/** The van: metres east and north, kind, colour, and direction in degrees. */
const SHOP_VAN = [-79.4, -153.1, 'van', '#d5dcdb', 58];

/** Barrels by the back wall: metres east and north. */
const BARRELS = [
  [-70.7, -165.8],
  [-70.2, -165.1],
  [-69.7, -164.4],
  [-69.1, -163.6],
];

/** The two posts of the washing line. */
const LINE_POSTS = [
  [-61.6, -170.6],
  [-55.4, -174.1],
];

/** The pole with the lamp: metres east and north, height, and the direction of the arm in radians. */
const LAMP_POLE = [-71.7, -142.5, 9.4, 3.36];

/**
 * A tarred pole with insulators, and a lamp with a white shade on a long arm over the road.
 *
 * @param {Map} shared - parts of the yard
 */
function raiseLampPole(shared) {
  const [x, y, high, angle] = LAMP_POLE;
  const build = createBuilder(x, y, groundHeight(x, y), angle, shared);
  const [tar, iron, white] = [paint('#5b4637'), paint('#8b8f8e'), paint('#eceae0')];
  build.add(new THREE.CylinderGeometry(0.1, 0.15, high + 0.4, 10), tar, 0, high / 2 - 0.2, 0);
  for (const [i, side] of [-1, 1, -1, 1].entries()) {
    const up = high - 0.25 - i * 0.24;
    build.box(0.03, 0.03, 0.2, iron, 0, up, side * 0.16);
    build.add(new THREE.CylinderGeometry(0.04, 0.06, 0.13, 8), white, 0, up + 0.08, side * 0.24);
  }
  const rise = 0.09;
  build.box(3.4, 0.045, 0.045, iron, 1.7, 7.05, 0, 0, 0, rise);
  build.box(0.04, 0.34, 0.04, iron, 3.38, 6.9, 0);
  build.add(new THREE.CylinderGeometry(0.06, 0.09, 0.2, 10), iron, 3.38, 6.84, 0);
  build.add(
    new THREE.CylinderGeometry(0.08, 0.24, 0.16, 16, 1, true),
    paint('#e2e0d6', { side: 2 }),
    3.38,
    6.66,
    0,
  );
  build.add(new THREE.SphereGeometry(0.075, 10, 8), white, 3.38, 6.64, 0);
  obstacles.push([x, y, 0, 0.25, 0.25]);
}

/**
 * Puts everything in its place.
 */
export function furnishKronstadYard() {
  const shared = new Map();
  standCars([SHOP_VAN], shared);
  raiseLampPole(shared);
  const drum = [paint('#3f4a44', { roughness: 0.6 }), paint('#5a4a3f', { roughness: 0.7 })];
  for (const [i, [x, y]] of BARRELS.entries()) {
    const build = createBuilder(x, y, groundHeight(x, y), i, shared);
    build.add(new THREE.CylinderGeometry(0.29, 0.29, 0.86, 20), drum[i % 2], 0, 0.42, 0);
    for (const high of [0.02, 0.3, 0.56, 0.84])
      build.add(new THREE.CylinderGeometry(0.305, 0.305, 0.025, 20), drum[i % 2], 0, high, 0);
    obstacles.push([x, y, 0, 0.4, 0.4]);
  }
  const [[ax, ay], [bx, by]] = LINE_POSTS;
  const angle = Math.atan2(by - ay, bx - ax);
  const white = paint('#e4e3da');
  const heights = LINE_POSTS.map(([x, y]) => groundHeight(x, y) + 1.95);
  for (const [x, y] of LINE_POSTS) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, shared);
    build.box(0.1, 2.2, 0.1, white, 0, -0.2, 0);
    build.box(0.08, 0.1, 1.5, white, 0, 1.92, 0);
    obstacles.push([x, y, angle, 0.25, 0.25]);
  }
  const long = Math.hypot(bx - ax, by - ay);
  const middle = createBuilder((ax + bx) / 2, (ay + by) / 2, (heights[0] + heights[1]) / 2, angle, shared);
  const fall = Math.atan2(heights[1] - heights[0], long);
  for (const across of [-0.6, 0, 0.6])
    middle.box(long, 0.012, 0.012, paint('#c9c6bc'), 0, 0.02, across, 0, 0, fall);
  createBuilder(0, 0, 0, 0, shared).finish();
}
