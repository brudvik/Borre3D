/**
 * @file Divides a terrain mesh into blocks, so that the ground behind the visitor is not drawn. Far away, a block is
 * drawn with every second or every fourth point of the grid, and farther still the whole grid is drawn in one piece.
 * All blocks share the same points.
 */
import { addMesh } from '../core/meshes.js';
import { keepStill } from '../core/still-things.js';

/** Squares of the grid along the side of a block. */
const BLOCK = 128;

/** Grids with more metres than this between the points are only drawn far away, and have no simpler blocks. */
const COARSE_GRID = 5;

/** Metres from the middle of a grid to where it is drawn in one piece. */
const ONE_PIECE = 1800;

/** Ground that is lowered at least this much, in metres, lies hidden below finer ground. */
const HIDDEN_BELOW = 4;

/**
 * How far from the visitor each step between the points is used.
 *
 * @param {number} d - metres between the points of the grid
 * @returns {{step: number, nearer: number, farther: number}[]} distances to the middle of the block
 */
function detailSteps(d) {
  if (d > COARSE_GRID) return [{ step: 1, nearer: Infinity, farther: 0 }];
  const [first, second] = [Math.max(350, 270 * d), Math.max(800, 640 * d)];
  return [
    { step: 1, nearer: first, farther: 0 },
    { step: 2, nearer: second, farther: first },
    { step: 4, nearer: Infinity, farther: second },
  ];
}

/**
 * The points around a square of the grid. On the edge of a block all points are there, so that no gap opens to a
 * neighbour that is drawn with more of them.
 *
 * @param {number[]} square - first column and row
 * @param {number} step - points along the side
 * @param {number[]} edges - first column and row of the block, and the last ones
 * @param {number} across - points in a row of the grid
 */
function pointsAround([i, j], step, [west, north, east, south], across) {
  const ring = [];
  const side = (di, dj, i0, j0, isEdge) => {
    for (let k = 0; k < step; k += isEdge ? 1 : step) ring.push((j0 + dj * k) * across + i0 + di * k);
  };
  side(0, 1, i, j, i == west);
  side(1, 0, i, j + step, j + step == south);
  side(0, -1, i + step, j + step, i + step == east);
  side(-1, 0, i + step, j, j == north);
  return ring;
}

/**
 * The triangles of a block.
 *
 * @param {number[]} indices - receives the numbers of the points
 * @param {number[]} edges - first column and row of the block, and the last ones
 * @param {number} step - 1, 2 or 4
 * @param {number} across - points in a row of the grid
 * @param {Uint8Array} isHidden - for every point, whether it lies hidden
 */
function layTriangles(indices, edges, step, across, isHidden) {
  const [west, north, east, south] = edges;
  // where the block does not divide evenly, the rest is laid with all points
  const whole = (from, to) => from + Math.floor((to - from) / step) * step;
  const last = [whole(west, east), whole(north, south)];
  const isAllHidden = (i, j, size) => {
    for (let b = j; b <= j + size; b++)
      for (let a = i; a <= i + size; a++) if (!isHidden[b * across + a]) return false;
    return true;
  };
  const inner = [west, north, ...last];
  for (let j = north; j < last[1]; j += step)
    for (let i = west; i < last[0]; i += step) {
      if (isAllHidden(i, j, step)) continue;
      const ring = pointsAround([i, j], step, inner, across);
      if (ring.length == 4) indices.push(ring[0], ring[1], ring[3], ring[3], ring[1], ring[2]);
      else {
        const middle = (j + step / 2) * across + i + step / 2;
        ring.forEach((point, k) => indices.push(middle, point, ring[(k + 1) % ring.length]));
      }
    }
  if (step == 1) return;
  if (last[0] < east) layTriangles(indices, [last[0], north, east, south], 1, across, isHidden);
  if (last[1] < south) layTriangles(indices, [west, last[1], last[0], south], 1, across, isHidden);
}

/**
 * A ball around the points of a block.
 *
 * @param {Float32Array} at - places of all points
 * @param {number[]} edges - first column and row of the block, and the last ones
 * @param {number} across - points in a row of the grid
 */
function ballAroundBlock(at, [west, north, east, south], across) {
  const [box, point] = [new THREE.Box3(), new THREE.Vector3()];
  for (let j = north; j <= south; j++)
    for (let i = west; i <= east; i++) box.expandByPoint(point.fromArray(at, (j * across + i) * 3));
  return box.getBoundingSphere(new THREE.Sphere());
}

/**
 * Adds the ground to the scene, block by block.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.BufferGeometry} points - places, normals and texture coordinates of all points of the grid
 * @param {THREE.Material} material - of the ground
 * @param {Float32Array} lowered - how far each point is lowered, in metres
 */
export function layBlocks({ nx, ny, d }, points, material, lowered) {
  const isHidden = Uint8Array.from(lowered, (depth) => (depth >= HIDDEN_BELOW ? 1 : 0));
  const [indices, blocks] = [[], []];
  const all = [0, 0, nx - 1, ny - 1];
  const { center: middle, radius } = ballAroundBlock(points.attributes.position.array, all, nx);
  const isMany = d <= COARSE_GRID && Math.max(nx, ny) > BLOCK + 1;
  const group = isMany ? { middle, reach: ONE_PIECE + radius } : undefined;
  const addBlock = (edges, step, range) => {
    const start = indices.length;
    layTriangles(indices, edges, step, nx, isHidden);
    if (indices.length > start) blocks.push({ edges, range, start, count: indices.length - start });
  };
  for (let j = 0; j < ny - 1; j += BLOCK)
    for (let i = 0; i < nx - 1; i += BLOCK) {
      const edges = [i, j, Math.min(i + BLOCK, nx - 1), Math.min(j + BLOCK, ny - 1)];
      for (const { step, ...range } of detailSteps(d)) addBlock(edges, step, { ...range, group });
    }
  if (group) addBlock(all, 4, { middle, farther: group.reach });
  const index = new THREE.BufferAttribute(new Uint32Array(indices), 1);
  for (const { edges, range, start, count } of blocks) {
    const shape = new THREE.BufferGeometry();
    for (const name in points.attributes) shape.setAttribute(name, points.attributes[name]);
    shape.setIndex(index);
    shape.setDrawRange(start, count);
    shape.boundingSphere = ballAroundBlock(points.attributes.position.array, edges, nx);
    keepStill(addMesh(shape, material, false), range);
  }
}
