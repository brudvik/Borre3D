/**
 * @file Rough timber of quays and boats: the grain follows each plank, and the wood is wet and green along the sea.
 */
import { linearColour } from '../core/materials.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { patchMaterial } from '../shading/patch-material.js';

/** Darkens what the sea reaches. `c` is the colour, and `rough` 0..1 makes the edge uneven. */
export const TIDE_GLSL = `
  vec3 tideMark(vec3 c, vec3 P, float rough) {
    float up = P.y - ${SEA_LEVEL.toFixed(2)} + (rough - .5) * .2;
    float wet = 1. - smoothstep(.12, .5, up), slime = 1. - smoothstep(.06, .26, up);
    c *= mix(vec3(1.), vec3(.50, .50, .44), wet);
    return mix(c, vec3(.030, .040, .016), slime * .75);
  }
`;

/** Timber by colour and direction. */
const TIMBER = new Map();

/**
 * Material for a beam or a post.
 *
 * @param {string} css - CSS colour
 * @param {boolean} [isUpright] - the grain runs upwards, and not along the first side of a box
 */
export function timber(css, isUpright = false) {
  const key = css + isUpright;
  if (TIMBER.has(key)) return TIMBER.get(key);
  const material = patchMaterial(
    new THREE.MeshStandardMaterial({ color: linearColour(css), roughness: 0.88, envMapIntensity: 0.35 }),
    {
      vertexHead: 'varying vec2 vPlank;',
      vertexBody: 'vPlank = uv;',
      fragmentHead: `varying vec2 vPlank;${TIDE_GLSL}`,
      mapCode: `
  {
    vec2 p = ${isUpright ? 'vec2(vWorld.y, dot(vWorld.xz, vec2(.8, .6)))' : 'vPlank'};
    float own = fract(sin(dot(floor(vWorld.xz * .4), vec2(12.99, 78.23))) * 437.5);
    float grain = texture2D(noiseMap, p * vec2(.045, 1.9) + own).g;
    float lines = texture2D(noiseMap, p * vec2(.09, 7.) + own).g;
    float worn = texture2D(noiseMap, vWorld.xz * .13).r;
    float near = 1. - smoothstep(6., 40., distance(vWorld, cameraPosition));
    diffuseColor.rgb *= .62 + .42 * grain + .34 * worn;
    // cracks along the grain
    diffuseColor.rgb *= 1. - .5 * near * smoothstep(.66, .82, lines);
    diffuseColor.rgb = tideMark(diffuseColor.rgb, vWorld, lines);
  }`,
    },
  );
  TIMBER.set(key, material);
  return material;
}
