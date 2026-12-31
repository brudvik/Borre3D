/**
 * @file The figures that were shaped in Blender: they are unpacked here and put in their places. The shapes are in
 * `data/sculptures`, and what they are made from is in `pipeline/sculpture`.
 */
import { paint } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { keepStill } from '../core/still-things.js';

/** Bronze that has stood in the rain for some years. */
export const OLD_BRONZE = paint('#5d5945', { metalness: 0.35, roughness: 0.42 });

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
 * Puts a figure on its stone.
 *
 * @param {string} name - of the file in data/sculptures
 * @param {number[]} spot - metres east, metres north and height above the sea of its foot
 * @param {number} angle - radians, as in the box of a house: without a turn it looks south
 * @param {number} [size] - times the size it was made in
 * @param {THREE.Material} [material] - what it is made of
 * @param {boolean} [isMirrored] - with left and right the other way around, for the other one of a pair
 * @returns {THREE.Mesh} the figure
 */
export function raiseFigure(name, [x, y, z], angle, size = 1, material = OLD_BRONZE, isMirrored = false) {
  const figure = addMesh(figureShape(name), material);
  figure.position.set(x, z, -y);
  figure.rotation.y = angle;
  figure.scale.set(isMirrored ? -size : size, size, size);
  keepStill(figure);
  return figure;
}
