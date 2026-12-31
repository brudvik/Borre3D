/**
 * @file The memorial to the fallen at Kirkebakken, after a design by Erik Bryn Hesselberg: a stone as it was split from
 * the rock, with a kneeling man in relief, and a slab with 24 names in the slope in front of it.
 *
 * The shapes are measured in three photographs of 2021 at Wikimedia Commons, and the height is from Borreminne 2022.
 */
import { createBuilder } from '../core/builder.js';
import { smoothstep } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { TOWN } from '../houses/town-records.js';
import { writeOnStone } from '../monuments/stone-letters.js';
import { layWreath } from '../monuments/wreaths.js';
import { STONE } from '../shading/masonry.js';
import { FALLEN_WORDS, NAME_FIELD, NAME_LINES } from './war-memorial-names.js';

/** The standing stone: metres above the ground, the left and the right edge of the front, and the depth. */
const BAUTA_EDGES = [
  [-0.4, -0.46, 0.49, 0.71],
  [0, -0.46, 0.49, 0.71],
  [0.45, -0.48, 0.49, 0.69],
  [0.87, -0.49, 0.51, 0.6],
  [1.16, -0.5, 0.49, 0.65],
  [1.5, -0.49, 0.49, 0.6],
  [1.8, -0.47, 0.49, 0.5],
  [1.9, -0.42, 0.46, 0.47],
  [2.02, -0.41, 0.38, 0.45],
  [2.15, -0.4, 0.29, 0.42],
  [2.28, -0.32, 0.14, 0.42],
  [2.42, -0.25, 0.02, 0.4],
  [2.5, -0.15, -0.05, 0.3],
];

/** Where the front of the standing stone is, in metres from its middle. */
const BAUTA_FRONT = 0.33;

/** The kneeling man: the ends of each part of him, X and Y, and the radius at each end. */
const KNEELING_MAN = [
  [-0.28, 1.115, 0.012, -0.14, 1.075, 0.03],
  [-0.14, 1.08, 0.032, -0.07, 1.23, 0.045],
  [-0.05, 1.075, 0.022, 0.02, 1.065, 0.014],
  [-0.05, 1.085, 0.026, -0.03, 1.21, 0.04],
  [-0.06, 1.245, 0.052, 0.04, 1.27, 0.055],
  [0.04, 1.27, 0.055, 0.16, 1.255, 0.06],
  [0.16, 1.255, 0.06, 0.235, 1.205, 0.045],
  [0.232, 1.17, 0.042, 0.225, 1.14, 0.036],
  [0.13, 1.225, 0.034, 0.155, 1.14, 0.025],
  [0.155, 1.14, 0.024, 0.205, 1.07, 0.018],
];

/** The slab with the names: the middle in metres in front of the stone, half the width and the length, and the tilt. */
const NAME_SLAB = { out: 3.45, half: 0.9, long: 0.82, thick: 0.34, tilt: 0.3 };

/** A number from 0 to 1 that is always the same at the same whole numbers. */
const latticeValue = (i, j) => {
  const value = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * Hills and hollows from -1 to 1 that run on without steps.
 *
 * @param {number} u - across
 * @param {number} v - along
 */
function hewnNoise(u, v) {
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [a, b] = [smoothstep(0, 1, u - i), smoothstep(0, 1, v - j)];
  const low = latticeValue(i, j) * (1 - a) + latticeValue(i + 1, j) * a;
  const high = latticeValue(i, j + 1) * (1 - a) + latticeValue(i + 1, j + 1) * a;
  return (low * (1 - b) + high * b) * 2 - 1;
}

/** Rough stone in two sizes, in shares of the deepest marks. */
const splitMarks = (u, v) => hewnNoise(u * 7, v * 9) * 0.55 + hewnNoise(u * 24, v * 27) * 0.45;

/** Where the rock let go in steps: broad hollows with sharper edges, in shares of the deepest. */
const brokenSteps = (u, v) => Math.round(hewnNoise(u * 3.1 + 5, v * 2.6 + v * u * 0.4) * 2.4) / 2.4;

/**
 * A stone of rings that lie on top of each other, all with the same number of points.
 *
 * @param {Object} build - builder of the monument
 * @param {THREE.Material} material - of the stone
 * @param {number[][][]} rings - from the lowest, counterclockwise from above, with X, Y and Z of each point
 */
function stackRings(build, material, rings) {
  const around = rings[0].length;
  const index = [];
  for (let row = 0; row + 1 < rings.length; row++)
    for (let i = 0; i < around; i++) {
      const [a, b] = [row * around + i, row * around + ((i + 1) % around)];
      index.push(a, b, b + around, a, b + around, a + around);
    }
  const top = rings.at(-1);
  const middle = [0, 1, 2].map((axis) => top.reduce((sum, point) => sum + point[axis], 0) / around);
  const last = (rings.length - 1) * around;
  for (let i = 0; i < around; i++) index.push(last + i, last + ((i + 1) % around), rings.length * around);
  const points = [...rings.flat(), middle];
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  const places = points.flatMap(([X, Y, Z]) => [X + Z, Y]);
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(places, 2));
  shape.setIndex(index);
  shape.computeVertexNormals();
  build.add(shape, material, 0, 0, 0);
}

/**
 * The edges of the standing stone at a height.
 *
 * @param {number} Y - metres above the ground
 * @returns {number[]} left, right and depth
 */
function bautaEdges(Y) {
  const above = Math.max(
    1,
    BAUTA_EDGES.findIndex(([height]) => height >= Y),
  );
  const [low, high] = [BAUTA_EDGES[above - 1], BAUTA_EDGES[above]];
  const share = (Y - low[0]) / (high[0] - low[0]);
  return [1, 2, 3].map((k) => low[k] + (high[k] - low[k]) * share);
}

/**
 * How far the kneeling man stands out from the bottom of the hollow.
 *
 * @param {number} X - metres to the right on the front
 * @param {number} Y - metres above the ground
 */
function manRelief(X, Y) {
  let out = 0;
  for (const [x0, y0, r0, x1, y1, r1] of KNEELING_MAN) {
    const [dx, dy] = [x1 - x0, y1 - y0];
    const along = Math.min(1, Math.max(0, ((X - x0) * dx + (Y - y0) * dy) / (dx * dx + dy * dy)));
    const radius = r0 + (r1 - r0) * along;
    const far = Math.hypot(X - x0 - dx * along, Y - y0 - dy * along);
    if (far < radius)
      out = Math.max(out, Math.sqrt(1 - (far / radius) ** 2) * Math.min(0.065, radius * 1.35));
  }
  return out;
}

/**
 * How far the front of the stone is from flat: the marks, the arched hollow, and the man in it.
 *
 * @param {number} X - metres to the right on the front
 * @param {number} Y - metres above the ground
 */
function frontRelief(X, Y) {
  // the hollow is deepest under the arch, and runs out into the front below the man
  const arch = Math.hypot((X - 0.01) / 0.33, (Y - 1.1) / 0.3);
  const hollow = 0.075 * (1 - smoothstep(0.86, 1, arch)) * smoothstep(0.98, 1.22, Y);
  const man = manRelief(X, Y);
  // the marks are shallow by the words and the man, so that both can be read
  const isWorked = Y > 0.45 && Y < 1.45;
  return splitMarks(X, Y) * (man ? 0.002 : isWorked ? 0.004 : 0.015) - hollow + man;
}

/**
 * The standing stone.
 *
 * @param {Object} build - builder of the monument
 * @param {THREE.Material} material - of the stone
 */
function splitBauta(build, material) {
  const heights = [];
  for (let Y = -0.4; Y < 2.5; Y += Y > 1 && Y < 1.42 ? 0.011 : 0.032) heights.push(Y);
  const [across, deep] = [78, 20];
  const rings = heights.map((Y) => {
    const [left, right, depth] = bautaEdges(Y);
    const [front, back] = [BAUTA_FRONT, BAUTA_FRONT - depth];
    const wave = (u) => splitMarks(u, Y) * 0.028 + brokenSteps(u, Y) * 0.03;
    const ring = [];
    for (let i = 0; i < across; i++) {
      const X = left + ((right - left) * i) / across;
      ring.push([X + (i ? 0 : wave(3)), Y, front + frontRelief(X, Y)]);
    }
    for (let i = 0; i < deep; i++)
      ring.push([right + wave(7 + (depth * i) / deep), Y, front - (depth * i) / deep]);
    for (let i = 0; i < deep; i++) {
      const X = right + ((left - right) * i) / deep;
      ring.push([X, Y, back + wave(13 + X)]);
    }
    for (let i = 0; i < deep; i++)
      ring.push([left + wave(3 - (depth * (deep - i)) / deep), Y, back + (depth * i) / deep]);
    return ring;
  });
  stackRings(build, material, rings);
}

/**
 * The slab with the names, flat above and broken along the edges.
 *
 * @param {Object} build - builder of the slab, which stands in the middle of it
 * @param {THREE.Material} material - of the stone
 */
function layNameSlab(build, material) {
  const { half, long, thick, tilt } = NAME_SLAB;
  const [cos, sin, each] = [Math.cos(tilt), Math.sin(tilt), 22];
  const corners = [
    [-half, long],
    [half, long * 0.96],
    [half * 0.97, -long],
    [-half * 0.96, -long * 0.94],
  ];
  /** A ring around the slab, `down` from the upper side, and `out` from its edge. */
  const ringAt = (down, out, rough) =>
    corners.flatMap(([X0, Z0], side) => {
      const [X1, Z1] = corners[(side + 1) % 4];
      return Array.from({ length: each }, (_, i) => {
        const [X, Z] = [X0 + ((X1 - X0) * i) / each, Z0 + ((Z1 - Z0) * i) / each];
        const bulge = 1 + out + splitMarks(X * 1.3 + side * 7, Z * 1.3 + down * 3) * rough;
        const [across, along] = [X * bulge, Z * bulge];
        const Y = -down;
        return [across, Y * cos - along * sin, along * cos + Y * sin];
      });
    });
  const rings = [
    ringAt(thick + 0.3, 0.06, 0.05),
    ringAt(thick, 0.08, 0.07),
    ringAt(thick * 0.6, 0.07, 0.08),
    ringAt(thick * 0.25, 0.045, 0.06),
    ringAt(0.03, 0.01, 0.03),
    ringAt(0, -0.02, 0.03),
  ];
  stackRings(build, material, rings);
  const at = [0, 0.004, 0];
  // the plane of the letters is turned from standing to lying, and a little less, for the slab leans towards the reader
  writeOnStone(
    build,
    { ...NAME_FIELD, at, tilt: Math.PI / 2 - tilt, dots: 1000, colour: '#24262c', font: MEMORIAL_FONT },
    NAME_LINES,
  );
}

/** Capitals with small feet, as on both stones. */
const MEMORIAL_FONT = '500 # "Book Antiqua","Palatino Linotype",Georgia,serif';

/**
 * Raises the memorial, which was unveiled on 17 May 1948.
 */
export function buildWarMemorial() {
  const [x, y, angle] = TOWN.find((house) => house.id == 'BORRE-012').buildings[0].box;
  const build = createBuilder(x, y, groundHeight(x, y) - 0.03, angle, sharedTile(x, y));
  const material = paint('#a19c90', { kind: STONE.granite });
  splitBauta(build, material);
  const field = { wide: 0.86, high: 0.33, at: [0, 0.66, BAUTA_FRONT + 0.005], dots: 1200 };
  writeOnStone(build, { ...field, colour: '#26241f', font: MEMORIAL_FONT }, FALLEN_WORDS);
  build.obstruct(0, 0, 0.55, 0.45);
  // the wreath of 17 May leans against the corner, clear of the words
  const [side, out] = [-0.66, 0.6];
  const [east, north] = [
    x + Math.cos(angle) * side + Math.sin(angle) * out,
    y + Math.sin(angle) * side - Math.cos(angle) * out,
  ];
  layWreath(build, [side, groundHeight(east, north) - groundHeight(x, y) + 0.03, out], -0.2);
  const [slabX, slabY] = [x + Math.sin(angle) * NAME_SLAB.out, y - Math.cos(angle) * NAME_SLAB.out];
  const level = groundHeight(slabX, slabY) + 0.16;
  layNameSlab(createBuilder(slabX, slabY, level, angle, sharedTile(slabX, slabY)), material);
}
