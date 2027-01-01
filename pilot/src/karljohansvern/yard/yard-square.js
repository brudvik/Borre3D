/**
 * @file The open square in the naval yard: the roofs for bicycles and the great anchor of the steam
 * frigate KONG SVERRE. The roofs are in the aerial photo of 18 May 1964. Stamsø (1968) tells of the anchor.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { parkBicycles } from '../../outdoors/bicycles.js';
import { sharedTile } from '../../houses/house-types.js';

/** The bicycle roofs: the middle in metres east and north, the length, and the direction in degrees. */
const BICYCLE_ROOFS = [
  [1956.4, 4889.4, 13.4, 83],
  [1961.1, 4890.2, 17.2, 83],
  [1965.4, 4887, 16, 83],
  [1970, 4882.6, 8, 83],
  [1985, 4884.2, 7, 83],
];

/** Where the anchor lies, its direction in degrees, and the length of its shank in metres. */
const GREAT_ANCHOR = { at: [1953.6, 4865.4], degrees: 8, shank: 4.6 };

/** Paint of the square: green sheets, posts, iron and oak. */
const SQUARE_LOOKS = {
  sheets: paint('#9aa990', { kind: 1 }),
  posts: paint('#6f7067', { roughness: 0.8 }),
  iron: paint('#2b2c2d', { roughness: 0.6, metalness: 0.4 }),
  oak: paint('#6a5139', { roughness: 0.9 }),
};

/** Builds one roof on two rows of posts, with bicycles under it. */
function buildBicycleRoof([x, y, long, degrees]) {
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const { sheets, posts } = SQUARE_LOOKS;
  for (const e of [-1, 1]) build.box(long + 0.3, 0.06, 1.32, sheets, 0, 2.16, e * 0.64, e * 0.14);
  const bays = Math.round(long / 2.6);
  for (let i = 0; i <= bays; i++) {
    const X = -long / 2 + (long * i) / bays;
    build.box(0.08, 2.2, 0.08, posts, X, -0.1, 0);
    build.box(0.06, 0.08, 2.3, posts, X, 2.02, 0);
    build.obstruct(X, 0, 0.1, 0.1);
  }
  build.box(long, 0.08, 0.06, posts, 0, 0.75, 0);
  const reach = long / 2 - 0.8;
  const [dx, dy] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
  for (const e of [-0.75, 0.75]) {
    const [ox, oy] = [Math.sin(angle) * e, -Math.cos(angle) * e];
    parkBicycles([x - dx + ox, y - dy + oy], [x + dx + ox, y + dy + oy]);
  }
}

/** Lays the anchor: a shank with a ring, two curved arms with flukes, and a stock of oak across it. */
function layGreatAnchor() {
  const {
    at: [x, y],
    degrees,
    shank,
  } = GREAT_ANCHOR;
  const build = createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, sharedTile(x, y));
  const { iron, oak } = SQUARE_LOOKS;
  const tilt = 0.24;
  const along = (far, up = 0) => [far, 0.16 + (far + shank / 2) * tilt + up, 0];
  build.box(shank, 0.3, 0.28, iron, ...along(0), 0, 0, Math.atan(tilt));
  build.add(new THREE.TorusGeometry(0.34, 0.06, 8, 20), iron, ...along(-shank / 2 - 0.3, 0.15));
  // the stock stands across the shank, and the arms lie with one fluke in the ground
  build.box(0.34, 0.36, shank * 0.95, oak, ...along(-shank / 2 + 0.5));
  for (const Z of [-1.5, -0.5, 0.5, 1.5])
    build.box(0.37, 0.39, 0.07, iron, -shank / 2 + 0.5, along(-shank / 2 + 0.5)[1] - 0.015, Z);
  const arms = new THREE.TorusGeometry(1.9, 0.16, 8, 24, Math.PI * 0.7);
  arms.rotateZ(-Math.PI * 0.35);
  build.add(arms, iron, shank / 2 - 1.9, 1.42, 0);
  for (const e of [-1, 1]) {
    const turn = e * Math.PI * 0.33;
    const fluke = [shank / 2 - 1.9 + Math.cos(turn) * 1.75, 1.42 + Math.sin(turn) * 1.75];
    build.box(0.75, 0.1, 0.8, iron, fluke[0], fluke[1] - 0.05, 0, 0, 0, turn + Math.PI / 2);
  }
  build.obstruct(0, 0, shank / 2, 0.5);
  build.obstruct(-shank / 2 + 0.5, 0, 0.3, shank / 2);
}

/**
 * Builds the bicycle roofs and lays the anchor.
 */
export function furnishYardSquare() {
  BICYCLE_ROOFS.forEach(buildBicycleRoof);
  layGreatAnchor();
}
