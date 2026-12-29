/**
 * @file GLSL for the ground where the land meets the sea: a strip of sand and pebbles, dark and wet beside the water.
 */
import { SEA_LEVEL } from '../ferry/berths.js';

/** Heights in metres where the grass begins to give way, and where nothing grows. */
const GRASS_LINE = [SEA_LEVEL + 0.85, SEA_LEVEL + 0.35].map((height) => height.toFixed(2));

/**
 * Paints the shore in the shader of the terrain. It is found by the height, for no other ground lies so low.
 *
 * @param {boolean} isDetailed - true for ground that has `gravelNormal`
 */
export const shoreGlsl = (isDetailed) => `
  if (vWorld.y < ${GRASS_LINE[0]} + .3) {
    float uneven = (texture2D(noiseMap, vWorld.xz * .083).g - .5) * .5 + (a3 - .5) * .2;
    float bare = 1. - smoothstep(${GRASS_LINE[1]}, ${GRASS_LINE[0]}, vWorld.y + uneven);
    vec3 pebbles = photo(7., vWorld.xz / 2.7), coarse = photo(7., mat2(.8, .6, -.6, .8) * vWorld.xz / 9.);
    float far = smoothstep(20., 120., kd);
    vec3 shore = mix(vec3(.235, .205, .160), vec3(.180, .165, .140), a2) * mix(.5 + pebbles.r, .6 + .8 * coarse.r, far);
    // weed and sticks that the sea has left in a line
    float left = 1. - smoothstep(.03, .10, abs(vWorld.y - ${(SEA_LEVEL + 0.34).toFixed(2)} + uneven * .35));
    shore = mix(shore, vec3(.060, .048, .030), left * smoothstep(.45, .65, a1 * .5 + a3 * .5) * .8);
    // wet as far up as the waves run
    float wet = 1. - smoothstep(${(SEA_LEVEL + 0.06).toFixed(2)}, ${(SEA_LEVEL + 0.24).toFixed(2)}, 
      vWorld.y + uneven * .16);
    shore *= mix(1., .46, wet);
    diffuseColor.rgb = mix(diffuseColor.rgb, shore, bare);
    ${isDetailed ? 'gravelNormal += vec3(pebbles.g - .5, 0., pebbles.b - .5) * 1.3 * (1. - far) * bare;' : ''}
    greenness *= 1. - bare;
  }
`;

/** How much of the grass that grows at a height, for the shader of the grass. */
export const SHORE_GRASS_GLSL = `
  float growsAt(float height) {
    return smoothstep(${GRASS_LINE[1]}, ${GRASS_LINE[0]}, height);
  }
`;
