/**
 * @file The figures that were shaped in Blender: they are unpacked here and put in their places. The shapes are in
 * `data/sculptures`, and what they are made from is in `pipeline/sculpture`.
 */
import { paint } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { keepStill } from '../core/still-things.js';

/** Bronze that has stood in the rain for some years. */
export const OLD_BRONZE = paint('#5d5945', {
  metalness: 0.5,
  roughness: 0.4,
  envMapIntensity: 0.8,
  vertexColors: true,
});

/** The shapes that are unpacked, by name. Some figures stand in more than one place. */
const unpackedFigures = new Map();

/**
 * Numbers from the letters that they are stored as.
 *
 * @param {string} letters - base64
 * @param {Function} Numbers - kind of array
 */
function readNumbers(letters, Numbers) {
  const bytes = Uint8Array.from(atob(letters), (letter) => letter.charCodeAt(0));
  return new Numbers(bytes.buffer);
}

/**
 * The shape of a figure, with y up and its face along +Z.
 *
 * @param {string} name - of the file
 */
export function figureShape(name) {
  if (!unpackedFigures.has(name)) {
    const { low, step, points, directions, corners } = DATA.sculptures[name];
    const places = Float32Array.from(
      readNumbers(points, Uint16Array),
      (value, i) => value * step + low[i % 3],
    );
    const looks = Float32Array.from(readNumbers(directions, Int8Array), (value) => value / 127);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.BufferAttribute(places, 3));
    shape.setAttribute('normal', new THREE.BufferAttribute(looks, 3));
    shape.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((places.length / 3) * 2), 2));
    shape.setIndex(new THREE.BufferAttribute(readNumbers(corners, Uint16Array), 1));
    unpackedFigures.set(name, shape);
  }
  return unpackedFigures.get(name);
}

/**
 * Gives a figure its wear: dark in the hollows, where dirt and oxide gather, and light on what stands out, which the
 * rain and the hands keep clean. Without it the folds and the faces cannot be seen in the shade of the trees.
 *
 * @param {THREE.BufferGeometry} shape - as from `figureShape`
 */
function wearFigure(shape) {
  const { position, normal } = shape.attributes;
  const [p, n, corners] = [position.array, normal.array, shape.index.array];
  const count = position.count;
  /** Goes through the sides of all triangles, each from one corner to the next. */
  const alongEdges = (use) => {
    for (let i = 0; i < corners.length; i++) use(corners[i], corners[i % 3 == 2 ? i - 2 : i + 1]);
  };
  // how much the surface falls away from each point towards its neighbours
  const [bends, even, near] = [0, 1, 2].map(() => new Float32Array(count));
  alongEdges((a, b) => {
    const [i, j] = [a * 3, b * 3];
    const X = p[j] - p[i];
    const Y = p[j + 1] - p[i + 1];
    const Z = p[j + 2] - p[i + 2];
    const long = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
    bends[a] -= (X * n[i] + Y * n[i + 1] + Z * n[i + 2]) / long;
    bends[b] += (X * n[j] + Y * n[j + 1] + Z * n[j + 2]) / long;
    near[a]++;
    near[b]++;
  });
  for (let i = 0; i < count; i++) bends[i] /= near[i] || 1;
  // evened out between neighbours, so that only what is broad enough to be seen is left
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < count; i++) even[i] = bends[i] * near[i];
    alongEdges((a, b) => {
      even[a] += bends[b];
      even[b] += bends[a];
    });
    for (let i = 0; i < count; i++) bends[i] = even[i] / (2 * near[i] || 1);
  }
  const tones = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const worn = Math.max(-0.62, Math.min(0.5, bends[i] * 4.5 - 0.15));
    const tone = (1 + worn) * (0.92 + 0.1 * n[i * 3 + 1]);
    tones.set([tone, tone, tone * (tone > 1 ? 0.96 : 1)], i * 3);
  }
  shape.setAttribute('color', new THREE.BufferAttribute(tones, 3));
  return shape;
}

/**
 * Puts a figure on its stone.
 *
 * @param {string} name - of the file in data/sculptures
 * @param {number[]} spot - metres east, metres north and height above the sea of its foot
 * @param {number} angle - radians, as in the box of a house: without a turn it looks south
 * @param {number} [size] - times the size it was made in
 * @param {THREE.Material} [material] - what it is made of, with `vertexColors` for the wear
 * @param {boolean} [isMirrored] - with left and right the other way around, for the other one of a pair
 * @returns {THREE.Mesh} the figure
 */
export function raiseFigure(name, [x, y, z], angle, size = 1, material = OLD_BRONZE, isMirrored = false) {
  const shape = figureShape(name);
  const figure = addMesh(shape.attributes.color ? shape : wearFigure(shape), material);
  figure.position.set(x, z, -y);
  figure.rotation.y = angle;
  figure.scale.set(isMirrored ? -size : size, size, size);
  keepStill(figure);
  return figure;
}
