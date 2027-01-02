/**
 * @file The coal yard on Fyllinga, HORTEN-348: heaps of coal and coke behind a wall of concrete.
 *
 * The wall and the heaps are drawn from the aerial photo of 18 May 1964, and the looks from Widerøe's colour photo
 * 162183 of 30 August 1965 (National Library of Norway, public domain). How high the heaps were is judged from their
 * shadows. The name on the wall is hard to read in the photo, but it begins with HORTENS and is as long as this one.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { lineBetween } from './canal-moorings.js';

/** The wall, in two parts, with gates between them. */
const COAL_WALL = [
  [
    [2177, 3618.4],
    [2190, 3621.2],
    [2203, 3623],
    [2222, 3623.4],
    [2240, 3622],
    [2258.6, 3619.6],
    [2261.4, 3606.6],
  ],
  [
    [2201.8, 3553.2],
    [2215, 3547.6],
    [2229.8, 3541.4],
    [2243, 3546.4],
    [2257.4, 3552.4],
  ],
];

/** Where the name stands on the wall by the harbour: the middle in metres east and north, and the angle. */
const NAME_ON_WALL = [2220.2, 3545.42, -0.4];

/** The heaps: metres east and north of both ends of the ridge, how high, and how far the flat top goes out from it. */
const COAL_HEAPS = [
  [2188, 3609.5, 2206, 3613.5, 5.2, 0.6],
  [2206, 3613.5, 2232, 3614, 5.6, 0.8],
  [2222, 3605.5, 2229, 3608, 3.4, 0.4],
  [2222, 3583, 2240, 3577, 4.2, 3.5],
  [2226, 3570, 2244, 3563, 4.6, 3.5],
  [2230, 3557, 2246, 3557, 3.8, 2],
  [2220, 3560, 2222, 3578, 3.6, 1.5],
];

/** How steep coal lies: metres down for each metre out. */
const REPOSE = 0.72;

/** Metres between the points of the heaps, and the area that they cover: west, south, east and north. */
const HEAP_GRID = { step: 0.9, area: [2178, 3543, 2258, 3622.4] };

/** Metres from a wall to where the coal is allowed to lie. */
const WALL_GAP = 0.6;

/**
 * Distance from a point to a line between two points.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number[]} line - metres east and north of both ends
 */
function distanceToRidge(x, y, [x0, y0, x1, y1]) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const along = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - along * dx, y - y0 - along * dy);
}

/**
 * Height of the coal above the ground, with hollows where it has been shovelled away.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 */
function coalHeight(x, y) {
  let high = -0.4;
  for (const [x0, y0, x1, y1, top, flat] of COAL_HEAPS) {
    const out = distanceToRidge(x, y, [x0, y0, x1, y1]);
    const furrows = 0.22 * Math.sin(x * 0.9 + y * 0.35) + 0.16 * Math.sin(y * 1.3 - x * 0.4);
    high = Math.max(high, top + furrows - Math.max(0, out - flat) * REPOSE);
  }
  for (const [number, line] of COAL_WALL.entries())
    for (let i = 1; i < line.length; i++) {
      const away = distanceToRidge(x, y, [...line[i - 1], ...line[i]]);
      high = Math.min(high, away < WALL_GAP ? -0.4 : 1.3 + (away - WALL_GAP) * REPOSE);
    }
  return high;
}

/**
 * Coal seen close: lumps in black and grey, some of them with a bright side. One picture covers two metres.
 *
 * @returns {THREE.Material} the surface of the heaps
 */
function coalMaterial() {
  const random = createRandom(348);
  const map = canvasTexture(512, 512, (c) => {
    c.fillStyle = '#26272a';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) {
      const [x, y, size] = [random() * 512, random() * 512, 2 + random() * 9];
      const light = random() < 0.06 ? 92 : 18 + random() * 42;
      c.fillStyle = `rgb(${light},${light},${light + 4})`;
      c.beginPath();
      for (let k = 0; k < 5; k++) c.lineTo(x + (random() - 0.5) * size * 2, y + (random() - 0.5) * size * 2);
      c.fill();
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, bumpMap: map, bumpScale: 0.05, roughness: 0.7, side: THREE.DoubleSide });
}

/**
 * The heaps as one surface.
 *
 * @param {Object} build - builder with its place in the corner of the area
 */
function heapCoal(build) {
  const { step, area } = HEAP_GRID;
  const [west, south, east, north] = area;
  const [columns, rows] = [Math.round((east - west) / step), Math.round((north - south) / step)];
  const [positions, uvs, normals] = [[], [], []];
  const level = groundHeight(2230, 3585);
  const corner = (i, j) => {
    const [x, y] = [west + i * step, south + j * step];
    const [eastOf, northOf] = [coalHeight(x + 0.8, y), coalHeight(x, y + 0.8)];
    const high = coalHeight(x, y);
    const tilt = new THREE.Vector3((high - eastOf) / 0.8, 1, (northOf - high) / 0.8).normalize();
    return [x - west, high + level, south - y, tilt.x, tilt.y, tilt.z];
  };
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const quad = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
      if (quad.every(([, high]) => high <= level - 0.3)) continue;
      for (const k of [0, 1, 2, 0, 2, 3]) {
        positions.push(...quad[k].slice(0, 3));
        normals.push(...quad[k].slice(3));
        uvs.push(quad[k][0] / 2, quad[k][2] / 2);
      }
    }
  const heaps = buildGeometry(positions, uvs);
  // round shapes, not one flat face beside another
  heaps.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  build.add(heaps, coalMaterial(), 0, 0, 0);
  for (const [x0, y0, x1, y1, top, flat] of COAL_HEAPS) {
    const half = [Math.abs(x1 - x0), Math.abs(y1 - y0)].map((long) => long / 2 + flat + top * 0.45);
    build.obstruct((x0 + x1) / 2 - west, south - (y0 + y1) / 2, ...half);
  }
}

/** Paints the name of the firm on the side of the wall that faces the harbour. */
function paintFirmName() {
  const [x, y, angle] = NAME_ON_WALL;
  const map = canvasTexture(2048, 96, (c) => {
    c.font = '700 92px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#211f1b';
    c.fillText('HORTENS BRÆNDSELFORRETNING', 1024, 81, 2020);
  });
  const letters = standardMaterial({ map, transparent: true, roughness: 0.9 });
  letters.userData.noShadow = true;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  build.add(new THREE.PlaneGeometry(17.5, 0.75), letters, 0, 1.6, 0.16);
  build.finish();
}

/**
 * Builds the wall and tips the coal.
 */
export function buildCoalYard() {
  const concrete = paint('#cfcabd', { kind: STONE.concrete });
  for (const [number, line] of COAL_WALL.entries())
    for (let i = 1; i < line.length; i++) {
      const { x, y, angle, long } = lineBetween([line[i - 1], line[i]]);
      const wall = createBuilder(x, y, groundHeight(x, y), angle);
      wall.box(long + 0.2, 2.6, 0.28, concrete, 0, -0.5, 0);
      // the wall by the harbour is smooth on the outside
      const deep = number ? 0.44 : 0.6;
      for (let X = -long / 2 + 1.5; X < long / 2; X += 3.4)
        wall.box(0.3, 2.2, deep, concrete, X, -0.5, deep / 2 - 0.3);
      wall.obstruct(0, 0, long / 2, 0.3);
      wall.finish();
    }
  const [west, south] = HEAP_GRID.area;
  const build = createBuilder(west, south, 0, 0);
  heapCoal(build);
  build.finish();
  paintFirmName();
}
