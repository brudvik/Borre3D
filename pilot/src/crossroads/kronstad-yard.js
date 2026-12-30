/**
 * @file The yard around Kronstad, Raveien 10: the van in front of the shop, the barrels by the back wall, and the posts
 * for the washing line. The gravel itself is in `data/plots.json`.
 *
 * The pale van stands there in the photo of about 1964, and in another picture from the 1960s. The barrels and the
 * posts are in the aerial photo of 1960. Whose van it was is not known.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { standCars } from '../outdoors/cars.js';

/** The van: metres east and north, kind, colour, and direction in degrees. */
const SHOP_VAN = [-73.9, -148.0, 'van', '#d5dcdb', 58];

/** Barrels by the back wall: metres east and north. */
const BARRELS = [
  [-69.9, -166.3],
  [-69.4, -165.6],
  [-68.9, -164.9],
  [-68.3, -164.1],
];

/** The two posts of the washing line. */
const LINE_POSTS = [
  [-61.6, -170.6],
  [-55.4, -174.1],
];

/**
 * Puts everything in its place.
 */
export function furnishKronstadYard() {
  const shared = new Map();
  standCars([SHOP_VAN], shared);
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
