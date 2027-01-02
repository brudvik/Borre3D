/**
 * @file Materials and textures. Paint is cached, so boxes of the same colour can be merged later.
 */
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Standard material with the patched shader; `kind` picks the surface relief.
 *
 * @param {Object} settings - for MeshStandardMaterial, with `kind`, and `glows` for things in lamplight, which the
 *   shadows of the clouds do not reach at night, and `mixed` for shapes that bring their own colours
 */
export function standardMaterial({ kind, glows, mixed, ...options }) {
  return patchMaterial(
    new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0, envMapIntensity: 0.35, ...options }),
    { ...(kind && { kind }), ...(glows && { glows }), ...(mixed && { mixed }) },
  );
}

/**
 * Material for leaves and grass.
 *
 * @param {Object} options - settings
 * @param {Object} shaderOptions - settings for patchMaterial
 */
export function foliageMaterial(options, shaderOptions) {
  return patchMaterial(new THREE.MeshLambertMaterial(options), shaderOptions);
}

/**
 * Colour from an sRGB string, converted to linear light.
 *
 * @param {string} colour - CSS colour
 */
export function linearColour(colour) {
  return new THREE.Color(colour).convertSRGBToLinear();
}

/** Materials by colour and settings. */
const materialCache = {};

/**
 * Cached material of one colour.
 *
 * @param {string} colour - CSS colour
 * @param {Object} [options] - settings
 */
export function paint(colour, options = {}) {
  const settings = JSON.stringify(options);
  const name = colour + settings;
  if (!materialCache[name]) {
    materialCache[name] = standardMaterial({ color: linearColour(colour), ...options });
    // what shines is switched on and off, and pictures have no single colour
    if (!/map|emissive|glows|transparent/i.test(settings)) materialCache[name].userData.settings = settings;
  }
  return materialCache[name];
}

/**
 * Texture drawn on a canvas.
 *
 * @param {number} width - width
 * @param {number} height - height
 * @param {Function} draw - draws on the 2D context
 */
export function canvasTexture(width, height, draw) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  draw(c.getContext('2d'), width, height);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4;
  return t;
}

/**
 * Texture from a loaded image.
 *
 * @param {HTMLImageElement} image - image
 */
export function imageTexture(image) {
  const t = new THREE.Texture(image);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/**
 * Colour from a string, without conversion.
 *
 * @param {string} colour - CSS colour
 */
export function srgb(colour) {
  return new THREE.Color(colour);
}
