/**
 * @file What stands on a building site: the frame of a house without a roof, stacks of planks and logs, and heaps of
 * earth. The places are read off the aerial photo of 18 May 1964, and the looks are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from './house-types.js';

/** New timber that no rain has turned grey. */
const FRESH_WOOD = paint('#cdb384', { kind: 1 });

/** The boards behind the panel, which are a little darker. */
const ROUGH_BOARDS = paint('#b89a6c', { kind: 1 });

/** Bark, and the cut ends of the logs. */
const [LOG_BARK, LOG_ENDS] = [paint('#6b5442', { kind: 1 }), paint('#c6a676')];

/** Earth and clay from the cellars. */
const SITE_EARTH = paint('#77624c', { kind: 4, side: 2 });

/** Concrete that has just set. */
const NEW_CONCRETE = paint('#b5b1a6', { kind: 5 });

/** Metres between the studs and between the rafters. */
const STUD_STEP = 0.6;

/** A builder that stands on the ground at a point. */
const siteBuilder = (x, y, angle) => createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));

/**
 * Raises the frame of a house: floor, studs, rafters, and the first boards.
 *
 * @param {number[]} frame - metres east and north, angle, length, width, heights of the eaves and the ridge, and the
 *   share of the walls that has boards
 */
function raiseHouseFrame([x, y, angle, length, width, eaves, ridge, boarded]) {
  const build = siteBuilder(x, y, angle);
  const [floor, deep] = [0.75, width / 2];
  build.box(length, floor + 1.2, width, NEW_CONCRETE, 0, -1.2, 0);
  build.box(length - 0.1, 0.05, width - 0.1, ROUGH_BOARDS, 0, floor, 0);
  const bays = Math.round(length / STUD_STEP);
  for (const side of [-1, 1]) {
    const Z = side * (deep - 0.06);
    build.box(length, 0.1, 0.12, FRESH_WOOD, 0, eaves - 0.1, Z);
    for (let i = 0; i <= bays; i++)
      build.box(0.06, eaves - floor, 0.1, FRESH_WOOD, (i / bays - 0.5) * (length - 0.06), floor, Z);
    // the boards come from the left, and leave the last bays open
    const long = length * boarded;
    build.box(long, eaves - floor - 0.2, 0.03, ROUGH_BOARDS, (long - length) / 2, floor, side * deep);
  }
  const slope = Math.atan2(ridge - eaves, deep);
  const rafter = Math.hypot(ridge - eaves, deep) + 0.5;
  for (let i = 0; i <= bays; i++) {
    const X = (i / bays - 0.5) * (length - 0.06);
    for (const side of [-1, 1]) {
      const [Y, Z] = [(eaves + ridge) / 2 - 0.13, side * (deep / 2 + 0.2)];
      build.box(0.05, 0.16, rafter, FRESH_WOOD, X, Y, Z, side * slope);
    }
    if (i % 2 == 0) build.box(0.04, 0.12, width, FRESH_WOOD, X, eaves, 0);
  }
  build.box(length + 0.3, 0.2, 0.06, FRESH_WOOD, 0, ridge - 0.12, 0);
  // the battens lie on the slope towards the road only
  for (let t = 0.08; t < 0.98; t += 0.13)
    build.box(length + 0.3, 0.05, 0.05, FRESH_WOOD, 0, ridge + 0.06 - (ridge - eaves) * t, deep * t);
  for (const end of [-1, 1]) {
    const X = end * (length / 2 - 0.05);
    for (let k = 0; k <= Math.round(width / STUD_STEP); k++) {
      const Z = (k * STUD_STEP - deep) * (1 - 0.12 / width) + 0.06;
      if (Math.abs(Z) > deep) continue;
      const top = ridge - (Math.abs(Z) / deep) * (ridge - eaves);
      build.box(0.1, top - floor - 0.1, 0.06, FRESH_WOOD, X, floor, Z);
    }
  }
  obstacles.push([x, y, angle, length / 2, deep]);
}

/**
 * Lays a stack of planks on bearers.
 *
 * @param {number[]} stack - metres east and north, angle, length, width and height
 */
function layPlankStack([x, y, angle, long, wide, high]) {
  const build = siteBuilder(x, y, angle);
  const random = createRandom(Math.abs(Math.round(x * 10 + y)) + 3);
  for (const at of [-0.35, 0.35]) build.box(0.14, 0.85, wide, ROUGH_BOARDS, long * at, -0.7, 0);
  for (let Y = 0.15; Y < high; Y += 0.2) {
    const shift = (random() - 0.5) * 0.16;
    build.box(long - random() * 0.3, 0.17, wide - 0.04, FRESH_WOOD, shift, Y, 0);
  }
  obstacles.push([x, y, angle, long / 2, wide / 2]);
}

/**
 * Lays logs beside each other in a low pile.
 *
 * @param {number[]} pile - metres east and north, angle of the logs, how long they are, and how many
 */
function layLogs([x, y, angle, long, count]) {
  const build = siteBuilder(x, y, angle);
  const random = createRandom(Math.abs(Math.round(x * 10 + y)) + 5);
  let wide = 0;
  for (let i = 0; i < count; i++) {
    const thick = 0.18 + random() * 0.16;
    const [X, Z] = [(random() - 0.5) * 0.5, wide + thick / 2 - (count * 0.27) / 2];
    const turn = (random() - 0.5) * 0.05;
    const log = new THREE.CylinderGeometry(thick * 0.42, thick * 0.56, long, 7, 1, true);
    build.add(log.rotateZ(Math.PI / 2), LOG_BARK, X, thick * 0.42, Z, 0, turn);
    for (const end of [-1, 1]) {
      const cut = new THREE.CircleGeometry(thick * (end < 0 ? 0.56 : 0.42), 7).rotateY((end * Math.PI) / 2);
      build.add(cut, LOG_ENDS, X + (end * long) / 2, thick * 0.42, Z);
    }
    wide += thick + 0.03;
  }
  obstacles.push([x, y, angle, long / 2, wide / 2]);
}

/**
 * Throws up a heap of earth, with an uneven back.
 *
 * @param {number[]} heap - metres east and north, angle, length, width and height
 */
function heapEarth([x, y, angle, long, wide, high]) {
  const build = siteBuilder(x, y, angle);
  const random = createRandom(Math.abs(Math.round(x * 10 + y)) + 11);
  const [columns, rows] = [Math.max(5, Math.round(long / 1.1)), 6];
  const [cos, sin, foot] = [Math.cos(angle), Math.sin(angle), groundHeight(x, y)];
  const points = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= columns; i++) {
      const [u, v] = [(i / columns) * 2 - 1, (j / rows) * 2 - 1];
      const isEdge = Math.abs(u) == 1 || Math.abs(v) == 1;
      const rise = Math.max(0, 1 - Math.abs(v) ** 1.5) * Math.min(1, (1 - Math.abs(u) ** 3) * 1.3);
      const X = (u * long) / 2 + (isEdge ? 0 : (random() - 0.5) * 0.4);
      const Z = (v * wide) / 2 + (isEdge ? 0 : (random() - 0.5) * 0.3);
      // the edge goes into the ground there, also on a slope
      const ground = groundHeight(x + cos * X + sin * Z, y + sin * X - cos * Z) - foot;
      points.push([X, ground + (isEdge ? -0.2 : rise * high * (0.75 + random() * 0.5)), Z]);
    }
  const corners = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const [a, d] = [j * (columns + 1) + i, (j + 1) * (columns + 1) + i];
      corners.push(a, d + 1, a + 1, a, d, d + 1);
    }
  // the corners are shared, so that the light goes softly over the heap
  const heap = new THREE.BufferGeometry();
  heap.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  heap.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(
      points.flatMap(([X, , Z]) => [X, Z]),
      2,
    ),
  );
  heap.setIndex(corners);
  heap.computeVertexNormals();
  build.add(heap, SITE_EARTH, 0, 0, 0);
  if (high > 0.7) obstacles.push([x, y, angle, long * 0.4, wide * 0.3]);
}

/**
 * Builds everything on one site.
 *
 * @param {Object} site - from the file of the house: `frames`, `planks`, `logs` and `heaps`
 */
export function buildSite({ frames = [], planks = [], logs = [], heaps = [] }) {
  frames.forEach(raiseHouseFrame);
  planks.forEach(layPlankStack);
  logs.forEach(layLogs);
  heaps.forEach(heapEarth);
}
