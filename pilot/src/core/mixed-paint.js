/**
 * @file Lets shapes in different colours be drawn at once. Each material takes one call to the graphics card, and a
 * street has hundreds of colours. Where two paints only differ in colour, the colour is stored in the corners of the
 * shapes, and one material draws them all.
 */
import { standardMaterial } from './materials.js';
import { mergeGeometries } from './meshes.js';

/** The materials that take their colour from the shapes, by what the paints have in common. */
const mixedMaterials = new Map();

/**
 * What a paint must share with another for the two to be drawn at once.
 *
 * @param {THREE.Material} material - of some shapes
 * @returns {string|null} null when it is not plain paint
 */
function sharedTraits({ userData, emissive, map }) {
  if (!userData.settings || userData.isGlass || map || emissive?.getHex()) return null;
  return `${userData.settings}${userData.noShadow ? ' without shadow' : ''}`;
}

/**
 * The material for shapes in many colours.
 *
 * @param {string} traits - from `sharedTraits`
 * @param {THREE.Material} one - one of the paints
 * @returns {THREE.Material}
 */
function mixedMaterial(traits, { userData }) {
  if (!mixedMaterials.has(traits)) {
    const material = standardMaterial({ ...JSON.parse(userData.settings), mixed: 1 });
    if (userData.noShadow) material.userData.noShadow = 1;
    mixedMaterials.set(traits, material);
  }
  return mixedMaterials.get(traits);
}

/**
 * One shape from all parts that can be drawn at once.
 *
 * @param {Array[]} paints - the material and the parts of each colour
 * @returns {THREE.BufferGeometry} with the attribute `mixedPaint`
 */
function mixColours(paints) {
  const geometry = mergeGeometries(paints.flatMap(([, parts]) => parts));
  const colours = new Uint8Array(geometry.attributes.position.count * 4);
  let at = 0;
  for (const [{ color }, parts] of paints) {
    // dark colours need finer steps than light ones, so the square roots are stored
    const [r, g, b] = color.toArray().map((value) => Math.round(Math.sqrt(value) * 255));
    const count = parts.reduce((sum, part) => sum + part.attributes.position.count, 0);
    for (const end = at + count * 4; at < end; at += 4) colours.set([r, g, b, 255], at);
  }
  geometry.setAttribute('mixedPaint', new THREE.BufferAttribute(colours, 4, true));
  return geometry;
}

/**
 * Merges the parts of something that stands still into as few shapes as possible.
 *
 * @param {Map} collected - the parts, by material
 * @returns {Generator<Array>} the shapes, one at a time: geometry and material
 */
export function* mergeByPaint(collected) {
  const alike = new Map();
  for (const entry of collected) {
    const key = sharedTraits(entry[0]) ?? entry[0];
    if (!alike.has(key)) alike.set(key, []);
    alike.get(key).push(entry);
  }
  for (const [key, paints] of alike)
    if (paints.length == 1) yield [mergeGeometries(paints[0][1]), paints[0][0]];
    else yield [mixColours(paints), mixedMaterial(key, paints[0][0])];
}
