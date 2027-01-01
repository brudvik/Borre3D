/**
 * @file The open square in the naval yard and the yard behind the main office: the roofs for bicycles, and the great
 * anchor of the steam frigate KONG SVERRE. The roofs are in the aerial photo of 18 May 1964, and their shape is in the
 * colour photos Widerøe 181760 and 181761 of 1967. Stamsø (1968) tells of the anchor.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { parkBicycleRows } from '../../outdoors/bicycles.js';
import { sharedTile } from '../../houses/house-types.js';

/** The bicycle roofs: the middle in metres east and north, the length, and the direction in degrees. */
const BICYCLE_ROOFS = [
  [1956.4, 4889.4, 13.4, 83],
  [1961.1, 4890.2, 17.2, 83],
  [1965.4, 4887, 16, 83],
  [1970, 4882.6, 8, 83],
  [1985, 4884.2, 7, 83],
];

/** The small ones behind the main office, in the same way: the northern row is green, and the southern is grey. */
const SMALL_BICYCLE_ROOFS = {
  sheets: [
    [1987.3, 4827.4, 4, 90],
    [1992.4, 4827.3, 4, 90],
    [1997.7, 4826.7, 4, 90],
    [2002, 4826.5, 4, 90],
    [2006.7, 4826.4, 4, 90],
  ],
  zinc: [
    [1976.7, 4818.1, 4, 90],
    [1980.8, 4817.6, 4, 90],
    [1984.5, 4817.1, 4, 90],
    [1988.5, 4816.7, 4, 90],
    [1998.4, 4815.4, 3.8, 90],
  ],
};

/** Where the anchor lies, its direction in degrees, and the length of its shank in metres. */
const GREAT_ANCHOR = { at: [1953.6, 4865.4], degrees: 8, shank: 4.6 };

/** Paint of the square: green and grey sheets, posts, iron and oak. */
const SQUARE_LOOKS = {
  sheets: paint('#9aa990', { kind: 1 }),
  zinc: paint('#bcc3c2', { kind: 1 }),
  posts: paint('#6f7067', { roughness: 0.8 }),
  iron: paint('#2b2c2d', { roughness: 0.6, metalness: 0.4 }),
  oak: paint('#6a5139', { roughness: 0.9 }),
};

/**
 * Builds one roof on a row of posts.
 *
 * @param {number[]} roof - as in BICYCLE_ROOFS
 * @param {number} half - from the ridge to the edge, in metres
 * @param {THREE.Material} look - of the sheets
 * @returns {number[][][]} the two rows of bicycles under it
 */
function buildBicycleRoof([x, y, long, degrees], half, look) {
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const { posts } = SQUARE_LOOKS;
  for (const e of [-1, 1]) build.box(long + 0.3, 0.06, half + 0.04, look, 0, 2.16, (e * half) / 2, e * 0.14);
  const bays = Math.round(long / 2.6);
  for (let i = 0; i <= bays; i++) {
    const X = -long / 2 + (long * i) / bays;
    build.box(0.08, 2.2, 0.08, posts, X, -0.1, 0);
    build.box(0.06, 0.08, 2 * half - 0.26, posts, X, 2.02, 0);
    build.obstruct(X, 0, 0.1, 0.1);
  }
  build.box(long, 0.08, 0.06, posts, 0, 0.75, 0);
  const reach = long / 2 - (long > 5 ? 0.8 : 0.25);
  const [dx, dy] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
  return [-0.75, 0.75].map((e) => {
    const [ox, oy] = [Math.sin(angle) * e, -Math.cos(angle) * e];
    return [
      [x - dx + ox, y - dy + oy],
      [x + dx + ox, y + dy + oy],
    ];
  });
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
  const rows = BICYCLE_ROOFS.flatMap((roof) => buildBicycleRoof(roof, 1.28, SQUARE_LOOKS.sheets));
  for (const [look, roofs] of Object.entries(SMALL_BICYCLE_ROOFS))
    rows.push(...roofs.flatMap((roof) => buildBicycleRoof(roof, 1.6, SQUARE_LOOKS[look])));
  parkBicycleRows(rows);
  layGreatAnchor();
}
