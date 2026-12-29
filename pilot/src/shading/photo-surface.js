/**
 * @file Photographed surfaces: wood, flaking paint, roof tiles, brick, stone, plaster, asphalt, gravel and bark.
 *
 * All of them are layers of one texture. Red is the brightness, where .5 is the mean, so that the colours of the houses
 * stay as they are. Green and blue are the slope to the right and upwards. The pictures are from Poly Haven (CC0).
 */
import { loadImage } from '../core/load-image.js';

/** Texture arrays need WebGL 2. Without it, the surfaces are plain. */
const HAS_LAYERS = typeof WebGL2RenderingContext != 'undefined';

/**
 * Loads the pictures into the layers of one texture.
 *
 * @param {number} size - width and height of a layer in pixels
 * @returns {Promise<?THREE.DataTexture2DArray>}
 */
export async function loadSurfaces(size) {
  if (!HAS_LAYERS) return null;
  const pictures = await Promise.all(DATA.surfaces.map(loadImage));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const draw = canvas.getContext('2d', { willReadFrequently: true });
  // the first row of a texture is at the bottom
  draw.setTransform(1, 0, 0, -1, 0, size);
  const pixels = new Uint8Array(size * size * 4 * pictures.length);
  pictures.forEach((picture, layer) => {
    draw.drawImage(picture, 0, 0, size, size);
    pixels.set(draw.getImageData(0, 0, size, size).data, layer * size * size * 4);
  });
  const texture = new THREE.DataTexture2DArray(pixels, size, size, pictures.length);
  texture.format = THREE.RGBAFormat;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  // the graphics card has its own copy now
  texture.onUpdate = () => (texture.image.data = null);
  return texture;
}

/** Looks up one layer, with or without given derivatives. */
const LOOKUP_GLSL = HAS_LAYERS
  ? `
  uniform highp sampler2DArray surfaceMap;
  vec3 photo(float layer, vec2 uv) {
    return texture(surfaceMap, vec3(uv, layer)).rgb;
  }
  vec3 photoGrad(float layer, vec2 uv, vec2 dx, vec2 dy) {
    return textureGrad(surfaceMap, vec3(uv, layer), dx, dy).rgb;
  }
`
  : `
  vec3 photo(float layer, vec2 uv) {
    return vec3(.5);
  }
  vec3 photoGrad(float layer, vec2 uv, vec2 dx, vec2 dy) {
    return vec3(.5, .5, .5);
  }
`;

/**
 * `photoSurface` gives the tilt of a wall or a roof, and changes its colour and roughness. The kinds are boards (1),
 * cladding (2), roof tiles (3), stone (4), plaster (5) and brick (6). From 7 on they are in `masonry.js`.
 * `barkSurface` does the same for stems.
 */
export const PHOTO_GLSL = `
  ${LOOKUP_GLSL}
  vec3 photoSurface(float k, inout vec3 c, inout float rough, vec3 P, vec3 N, float h, float d) {
    if (k < .5) return vec3(0.);
    vec3 T = abs(N.y) > .98 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), N)), B = cross(N, T);
    vec2 q = vec2(dot(P, T), dot(P, B));
    if (k < 2.5) {
      // each board is cut from another place in the wood, and the grain runs along it
      bool upright = k < 1.5;
      vec2 a = upright ? q : q.yx, dx = dFdx(a), dy = dFdy(a);
      float board = floor(a.x / (upright ? .17 : .145));
      vec2 cut = fract(sin(board * vec2(12.9898, 78.233)) * 43758.5);
      // cladding is laid in lengths of some four metres, and no two boards took the paint alike
      float piece = a.y / 4.3 + cut.y, joint = abs(fract(piece) - .5) * 4.3, wide = max(fwidth(a.y), .004);
      float own = fract(sin(dot(vec2(board, floor(piece + .5)), vec2(39.35, 11.13))) * 43758.5);
      c *= mix(1., .90 + .17 * own, 1. - smoothstep(25., 90., d));
      if (!upright) c *= 1. - .5 * (.004 / wide) * (1. - smoothstep(wide * .5, wide, joint));
      vec3 grain = photoGrad(0., a / .6 + cut, dx / .6, dy / .6);
      vec3 flakes = photoGrad(1., a.yx / .9 + cut.yx, dx.yx / .9, dy.yx / .9);
      vec3 along = upright ? B : T, across = upright ? T : B;
      c *= .55 + .9 * grain.r;
      // the paint comes off low on the walls of the houses that were painted long ago
      float age = smoothstep(.15, .85, texture2D(noiseMap, P.xz * .0083).r);
      float place = texture2D(noiseMap, q * .23).r * .55 + age * .38 - smoothstep(.2, 3.2, h) * .28;
      float bare = smoothstep(.62, .8, flakes.r) * smoothstep(.56, .8, place);
      c = mix(c, vec3(.235, .212, .180) * (.4 + 1.2 * grain.r), bare * .85);
      rough = mix(rough, 1., bare);
      return (across * (grain.g - .5) + along * (grain.b - .5)) * .9
        + (along * (flakes.g - .5) + across * (flakes.b - .5)) * .55 * smoothstep(.52, .8, place);
    }
    float layer = k < 3.5 ? 2. : k < 4.5 ? 4. : k < 5.5 ? 5. : k < 6.5 ? 3. : 4.;
    float size = k < 3.5 ? 3.9 : k < 4.5 ? 1.6 : k < 5.5 ? 1.7 : k < 6.5 ? 1. : 1.6;
    float contrast = k < 3.5 ? .9 : k < 4.5 ? .8 : k < 5.5 ? .45 : k < 6.5 ? 1. : .7;
    vec3 s = photo(layer, q / size);
    c *= 1. + (2. * s.r - 1.) * contrast;
    // light mortar between the bricks
    if (k > 5.5 && k < 6.5) c = mix(c, vec3(.30, .28, .25), smoothstep(.72, .95, s.r) * .6);
    rough *= mix(1.06, .9, s.r);
    return (T * (s.g - .5) + B * (s.b - .5)) * (k < 3.5 ? 2.1 : 1.6);
  }
  vec3 barkSurface(inout vec3 c, vec3 P, vec3 N, vec2 uv, float layer, float strength) {
    vec3 s = photo(layer, uv);
    c *= 1. + (2. * s.r - 1.) * strength;
    // the directions in which the picture runs, found from how it changes over the screen
    vec3 px = dFdx(P), py = dFdy(P);
    vec2 ux = dFdx(uv), uy = dFdy(uv);
    vec3 a = cross(py, N), b = cross(N, px);
    vec3 U = a * ux.x + b * uy.x, V = a * ux.y + b * uy.y;
    float scale = inversesqrt(max(max(dot(U, U), dot(V, V)), 1e-12));
    return (U * (s.g - .5) + V * (s.b - .5)) * scale * 1.8 * strength;
  }
`;
