/**
 * @file Divides a terrain mesh into blocks, so that the ground behind the visitor is not drawn. Far away, a block is
 * drawn with every second or every fourth point of the grid, and farther still the whole grid is drawn in one piece.
 * Each block has its own points, so that small numbers are enough to tell which of them make a triangle.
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
 * The numbers of the points of a block, by its size and step. Most blocks are alike, and use the same ones.
 */
const BLOCK_PATTERNS = new Map();

/**
 * The triangles of a block that has its own points.
 *
 * @param {number} wide - points from west to east
 * @param {number} deep - points from north to south
 * @param {number} step - 1, 2 or 4
 * @param {Uint8Array} isHidden - for every point of the block, whether it lies hidden
 * @returns {THREE.BufferAttribute} the numbers of the points, none when all lie hidden
 */
function patternOf(wide, deep, step, isHidden) {
  const key = `${wide},${deep},${step}`;
  const isPlain = !isHidden.includes(1);
  if (isPlain && BLOCK_PATTERNS.has(key)) return BLOCK_PATTERNS.get(key);
  const indices = [];
  layTriangles(indices, [0, 0, wide - 1, deep - 1], step, wide, isHidden);
  const pattern = new THREE.BufferAttribute(new Uint16Array(indices), 1);
  if (isPlain) BLOCK_PATTERNS.set(key, pattern);
  return pattern;
}

/**
 * Some of the points of a grid.
 *
 * @param {THREE.BufferGeometry} points - all points
 * @param {ArrayLike<number>} chosen - the numbers of those to take
 * @returns {THREE.BufferGeometry} with the same kinds of numbers for each point
 */
function takePoints(points, chosen) {
  const taken = new THREE.BufferGeometry();
  for (const [name, { array, itemSize }] of Object.entries(points.attributes)) {
    const values = new array.constructor(chosen.length * itemSize);
    for (let i = 0; i < chosen.length; i++)
      for (let k = 0; k < itemSize; k++) values[i * itemSize + k] = array[chosen[i] * itemSize + k];
    taken.setAttribute(name, new THREE.BufferAttribute(values, itemSize));
  }
  taken.computeBoundingBox();
  taken.boundingSphere = taken.boundingBox.getBoundingSphere(new THREE.Sphere());
  return taken;
}

/**
 * The whole grid with every fourth point, as one shape with only the points that it uses.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.BufferGeometry} points - all points of the grid
 * @param {Uint8Array} isHidden - for every point, whether it lies hidden
 * @returns {THREE.BufferGeometry}
 */
function wholeGrid({ nx, ny }, points, isHidden) {
  const indices = [];
  layTriangles(indices, [0, 0, nx - 1, ny - 1], 4, nx, isHidden);
  const numbers = new Map();
  const renumbered = indices.map((point) => {
    if (!numbers.has(point)) numbers.set(point, numbers.size);
    return numbers.get(point);
  });
  const shape = takePoints(points, [...numbers.keys()]);
  const Numbers = numbers.size > 65535 ? Uint32Array : Uint16Array;
  shape.setIndex(new THREE.BufferAttribute(new Numbers(renumbered), 1));
  return shape;
}

/**
 * Adds the ground to the scene, block by block.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.BufferGeometry} points - places, normals and texture coordinates of all points of the grid
 * @param {THREE.Material} material - of the ground
 * @param {Float32Array} lowered - how far each point is lowered, in metres
 */
export function layBlocks(grid, points, material, lowered) {
  const { nx, ny, d } = grid;
  const isHidden = Uint8Array.from(lowered, (depth) => (depth >= HIDDEN_BELOW ? 1 : 0));
  points.computeBoundingBox();
  const { center: middle, radius } = points.boundingBox.getBoundingSphere(new THREE.Sphere());
  const isMany = d <= COARSE_GRID && Math.max(nx, ny) > BLOCK + 1;
  const group = isMany ? { middle, reach: ONE_PIECE + radius } : undefined;
  const lay = (shape, range) => keepStill(addMesh(shape, material, false), range);
  for (let j = 0; j < ny - 1; j += BLOCK)
    for (let i = 0; i < nx - 1; i += BLOCK) {
      const [wide, deep] = [Math.min(BLOCK, nx - 1 - i) + 1, Math.min(BLOCK, ny - 1 - j) + 1];
      const chosen = Array.from(
        { length: wide * deep },
        (_, k) => (j + Math.floor(k / wide)) * nx + i + (k % wide),
      );
      const hidden = Uint8Array.from(chosen, (point) => isHidden[point]);
      if (!hidden.includes(0)) continue;
      const own = takePoints(points, chosen);
      for (const { step, ...range } of detailSteps(d)) {
        const pattern = patternOf(wide, deep, step, hidden);
        if (!pattern.count) continue;
        const shape = new THREE.BufferGeometry();
        for (const name in own.attributes) shape.setAttribute(name, own.attributes[name]);
        shape.setIndex(pattern);
        shape.boundingSphere = own.boundingSphere;
        lay(shape, { ...range, group });
      }
    }
  if (group) lay(wholeGrid(grid, points, isHidden), { middle, farther: group.reach });
}
