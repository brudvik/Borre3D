/**
 * @file The quays of Horten: the steamship quay with the ferry berth, the north quay, the wooden piers and the rubble
 * along the promenade.
 *
 * Measured in the aerial photos of 14 June 1954 and 18 May 1964.
 * A postcard from 1965 (Normann) shows the wooden pier with tar on top.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { randomBetween } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { scatterStones } from '../outdoors/stones.js';
import { BERTHS, QUAY_HEIGHT } from './berths.js';
import { FOIL_JETTY, furnishFoilJetty } from './hydrofoil-jetty.js';
import { buildNorthBerth } from './north-berth.js';
import { buildBerth } from './ramp.js';
import { TARRED_TIMBER, buildQuayEdge, buildTimberPier, placeBollard } from './quay-parts.js';

/** The steamship quay, from the ramp around the outer end and back to the land. */
const STEAMSHIP_FRONT = [
  [1890.9, 3297.5],
  [1890.5, 3294],
  [1929, 3275],
  [1932.5, 3272],
  [1930, 3264],
  [1921.5, 3250.5],
  [1937, 3243],
  [1949, 3254],
  [1985, 3242.5],
  [1970, 3202],
  [1947, 3218],
  [1935, 3227.5],
  [1916, 3234.5],
];

/** The corner between the ramp and the promenade. */
const RAMP_CORNER = [
  [1877.8, 3320.5],
  [1878, 3315],
  [1885.6, 3308.2],
];

/** The railing by the ramp goes on to the wall of the promenade: metres out from the ship, and to the side. */
const RAIL_ON_LAND = [
  [-19.9, 6.25],
  [-22.4, 11],
];

/** Asphalt between the ramp, the street and the corner of the promenade, up to the edge of the quay. */
const CORNER_PAVING = [
  [1878.2, 3320.6],
  [1873.4, 3324.2],
  [1871, 3321],
  [1873.6, 3313.5],
  [1880, 3306.5],
  [1885.4, 3308.1],
  [1878.2, 3314.9],
];

/** The north quay. */
const NORTH_FRONT = [
  [2007, 3349.2],
  [1953.4, 3390.3],
  [1948.4, 3391.4],
];

/** Felt with tar, on top of the wooden pier where small boats lay. */
const TAR_FELT = paint('#474542', { kind: 5 });

/**
 * The wooden piers, as in the aerial photo of 1964: the small boats' pier with its arm towards the north and the ledge
 * where the kiosk stands, the new jetty for the hydrofoil boats at its end, and the one at the end of the north quay.
 */
const TIMBER_PIERS = [
  { at: [1914.5, 3343.7], angle: -0.635, half: [16.75, 5.45], sides: [1], cover: TAR_FELT },
  { at: [1930.3, 3344.8], angle: -0.635, half: [5.2, 4.7], sides: [-1], cover: TAR_FELT },
  { at: [1901.5, 3346.3], angle: -0.65, half: [3.6, 2], sides: [1] },
  FOIL_JETTY,
  { at: [2028.2, 3338.6], angle: -0.664, half: [23.6, 5] },
];

/** Where ships were made fast. */
const BOLLARDS = [
  [1935.5, 3245.6],
  [1953, 3251.2],
  [1966, 3247],
  [1979, 3242.9],
  [1980.6, 3233],
  [1974.6, 3216.8],
  [1999, 3356.8],
  [1984, 3368.3],
  [1968, 3380.6],
  [1953, 3392],
];

/** The slopes of rubble below the promenade, on both sides of the pier. */
const PROMENADE_RUBBLE = [
  [
    [1879.5, 3322.8],
    [1886, 3332],
    [1895.5, 3345.3],
  ],
  [
    [1905, 3355.5],
    [1925, 3380],
    [1930.5, 3387],
  ],
];

/**
 * The fence between the quay and the railway station, with an opening for the track, and the one around the plot with
 * the yellow huts.
 */
const HARBOUR_FENCES = [
  [
    [1805, 3290],
    [1811.5, 3287],
  ],
  [
    [1820.5, 3282.9],
    [1842, 3273],
    [1875, 3257.5],
    [1893, 3249],
  ],
  [
    [1905, 3202.5],
    [1861.5, 3218.5],
    [1864.5, 3232],
    [1873, 3256],
  ],
];

/** Shores with a slope of blasted stone, with the sea to the right: by the north quay, and by the factory. */
const STONE_SHORES = [
  [
    [2012, 3357],
    [2019, 3361.5],
    [2032, 3377],
    [2044, 3397],
    [2056, 3422],
    [2064, 3441],
  ],
  [
    [1850, 3024],
    [1862, 3053],
    [1872, 3087],
    [1880, 3097],
    [1887, 3113],
    [1891, 3138],
    [1894, 3165],
    [1899, 3195],
    [1904, 3211],
    [1905, 3222],
  ],
];

/** Covers the shores with stones, down into the water. */
function coverStoneShores() {
  const stones = [];
  const cover = (x, y, long, angle) => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    for (let i = 0; i < 13; i++) {
      const [out, along] = [randomBetween(-1.2, 5), randomBetween(-long / 2, long / 2)];
      const place = [x + cos * along + sin * out, y + sin * along - cos * out];
      const size = randomBetween(0.6, 1.5);
      const height = Math.max(groundHeight(...place), -0.5) + size * 0.1;
      stones.push([...place, height, size * 1.3, size * 0.8, size]);
    }
  };
  for (const shore of STONE_SHORES) walkAlong(shore, cover, 2);
  scatterStones(stones, '#aaa294');
}

/**
 * Heaps stones along the rubble slope.
 */
function placeRubble() {
  const stones = [];
  const heap = (x, y, long, angle) => {
    for (let i = 0; i < 12; i++) {
      const out = randomBetween(0.8, 4.4);
      const along = randomBetween(-long / 2, long / 2);
      const size = randomBetween(0.6, 1.4);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const height = 1.75 - Math.max(0, out) * 0.5;
      stones.push([
        x + cos * along + sin * out,
        y + sin * along - cos * out,
        height,
        size * 1.3,
        size * 0.8,
        size,
      ]);
    }
  };
  for (const line of PROMENADE_RUBBLE) walkAlong(line, heap, 2);
  scatterStones(stones, '#a29b90');
}

/**
 * Paves the corner between the ramp and the promenade.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function paveCorner(parts) {
  const shape = new THREE.Shape(CORNER_PAVING.map(([x, y]) => new THREE.Vector2(x - 1878, y - 3314)));
  const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: false });
  const build = createBuilder(1878, 3314, 0, 0, parts);
  build.add(slab, paint('#67635e', { kind: 5 }), 0, QUAY_HEIGHT - 0.82, 0, -Math.PI / 2);
  for (const [at, half] of [
    [
      [1876, 3318.5],
      [2.4, 4.8],
    ],
    [
      [1880, 3310.5],
      [3.4, 2.8],
    ],
  ])
    addFloor({ at, angle: 0, half, heights: [QUAY_HEIGHT - 0.02, QUAY_HEIGHT - 0.02], along: 'x' });
}

/**
 * Puts up the fence of the station: dark posts with wire mesh between two pipes, as in a photo from 1966.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function fenceStation(parts) {
  const wire = paint('#6f726d', { roughness: 0.6 });
  const putUp = (x, y, long, angle) => {
    const build = createBuilder(x, y, groundHeight(x, y), angle, parts);
    build.box(0.13, 2.1, 0.13, TARRED_TIMBER, -long / 2, -0.15, 0);
    for (let i = 0; i < 7; i++) build.box(long, 0.014, 0.014, wire, 0, 0.2 + i * 0.26, 0.07);
    obstacles.push([x, y, angle, long / 2, 0.15]);
  };
  for (const fence of HARBOUR_FENCES) walkAlong(fence, putUp, 3);
}

/**
 * Builds the quays.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildHortenQuays(parts) {
  buildQuayEdge(STEAMSHIP_FRONT.slice(1), parts);
  buildQuayEdge(STEAMSHIP_FRONT.slice(0, 2), parts, { depth: 2.2, hasBeam: false, hasPosts: false });
  buildQuayEdge(RAMP_CORNER, parts, { depth: 0.9, hasBeam: false, hasPosts: false });
  paveCorner(parts);
  buildQuayEdge(NORTH_FRONT, parts);
  for (const { cover, ...pier } of TIMBER_PIERS) buildTimberPier(pier, parts, cover);
  furnishFoilJetty(parts);
  for (const at of BOLLARDS) placeBollard(at, parts);
  placeRubble();
  coverStoneShores();
  fenceStation(parts);
  buildBerth(BERTHS[0], parts, { text: 'HORTEN – MOSS', beyond: RAIL_ON_LAND });
  buildNorthBerth(parts);
  // the small shed at the end of the north pier
  const shed = createBuilder(2043.4, 3329, 1.95, -0.664, parts);
  shed.box(4.6, 2.3, 3, paint('#8a3a2e', { kind: 1 }), 0, 0, -2.6);
  shed.box(5, 0.12, 3.5, TARRED_TIMBER, 0, 2.3, -2.6, 0.06);
  shed.obstruct(0, -2.6, 2.5, 1.7);
}
