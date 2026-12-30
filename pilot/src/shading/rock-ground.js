/**
 * @file GLSL for bare rock that the ice has polished, as on Østenskjær and Rødskjær: long cracks from west to east,
 * lichen, and a dark band where the sea reaches.
 */
import { SEA_LEVEL } from '../ferry/berths.js';

/**
 * Paints rock where the picture of the ground has bare places, and on steep shores. It belongs after the shore in the
 * shader of the terrain. The cracks follow the direction that the aerial photo of 1964 shows on Østenskjær.
 */
export const ROCK_GLSL = `
  {
    float level = normalize(vWorldNormal).y;
    // beaches of sand and shells are low and flat
    float beach = smoothstep(.965, .990, level) * (1. - smoothstep(1.15, 1.7, vWorld.y + (a3 - .5) * .5));
    // three pieces of noise turned away from each other, so that no pattern repeats
    vec2 w1 = mat2(.8, .6, -.6, .8) * vWorld.xz, w2 = mat2(.28, .96, -.96, .28) * vWorld.xz;
    float n1 = texture2D(noiseMap, w1 * .071).g, n2 = texture2D(noiseMap, w2 * .193).g,
      n3 = texture2D(noiseMap, w2 * .027).r;
    float grows = greenness * smoothstep(1.2, 2., vWorld.y);
    float rock = (1. - beach) * (1. - smoothstep(.12, .42, grows * (.55 + .9 * n1) + (a1 - .5) * .22));
    if (rock > .01) {
      vec2 q = mat2(.985, .174, -.174, .985) * vWorld.xz;
      float bend = (texture2D(noiseMap, q * .006).g - .5) * 14. + (texture2D(noiseMap, q * .05).r - .5) * 1.1
        + (n2 - .5) * .3;
      // each slab between two long cracks has a tone of its own
      float row = (q.y + bend) / 3.1, slab = floor(row), along = fract(row);
      float tone = fract(sin(slab * 12.9898) * 43758.5);
      float open = smoothstep(.42, .60, texture2D(noiseMap, vec2(q.x * .012 + tone, slab * .37)).g);
      float gap = min(along, 1. - along) * 3.1;
      float column = (q.x + bend * .4 + tone * 9.) / 7.3, block = floor(column), over = fract(column);
      float split = min(over, 1. - over) * 7.3;
      float isSplit = step(.55, fract(sin(dot(vec2(slab, block), vec2(127.1, 311.7))) * 43758.5));
      float near = 1. - smoothstep(30., 140., kd);
      float crack = max((1. - smoothstep(.03, .09 + .16 * open, gap)) * open,
        (1. - smoothstep(.02, .10, split)) * isSplit * .8);
      vec3 fine = photo(4., vWorld.xz / 1.9), broad = photo(4., mat2(.6, .8, -.8, .6) * vWorld.xz / 7.7);
      vec3 stone = mix(vec3(.255, .205, .172), vec3(.215, .200, .186), tone);
      stone *= mix(.55 + .9 * fine.r, .45 + 1.1 * broad.r, .5) * (.72 + .28 * a2 + .28 * n3) * (.86 + .28 * tone);
      // lichen: a grey crust, black spots, and yellow close to the sea
      stone = mix(stone, vec3(.300, .295, .270), smoothstep(.52, .64, n2 * .45 + n1 * .3 + a1 * .25) * .45);
      float spots = texture2D(noiseMap, w1 * .83 + .4).r * .6 + n1 * .4;
      stone = mix(stone, vec3(.060, .058, .054), smoothstep(.55, .68, spots) * .5 * near);
      float spray = smoothstep(1., 1.5, vWorld.y) * (1. - smoothstep(2., 3.2, vWorld.y));
      stone = mix(stone, vec3(.330, .205, .045), 
        spray * smoothstep(.56, .66, texture2D(noiseMap, w1 * .57).g * .45 + n1 * .55) * .32 * near);
      float height = vWorld.y + (n2 - .5) * .3;
      stone = mix(stone, vec3(.050, .048, .044), (1. - smoothstep(.75, 1.15, height)) * .75);
      stone *= mix(.5, 1., smoothstep(${(SEA_LEVEL + 0.06).toFixed(2)}, ${(SEA_LEVEL + 0.3).toFixed(2)}, vWorld.y));
      // soil and heather in the cracks, away from the sea
      float moss = smoothstep(1.8, 3.2, vWorld.y) * smoothstep(.48, .62, a2 * .5 + n2 * .5);
      stone = mix(stone, mix(vec3(.030, .028, .025), vec3(.075, .090, .036), moss), crack * mix(.45, .9, near));
      diffuseColor.rgb = mix(diffuseColor.rgb, stone, rock);
      vec3 tilt = vec3(fine.g - .5, 0., fine.b - .5) * .8 * near;
      tilt.z += (along < .5 ? 1. : -1.) * (1. - smoothstep(.0, .55, gap)) * open * .5;
      tilt.xz += (vec2(n1 - n2, n2 - .5) * .35 + vec2(n3 - .5, n1 - .5) * .5) * mix(.5, 1., near);
      gravelNormal = mix(gravelNormal, tilt, rock);
      greenness *= 1. - rock;
    }
  }
`;
