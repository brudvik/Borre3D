/**
 * @file Rings on the water where drops fall, and the foam around the pillar of a fountain.
 */

/** `dropRings` gives the slope of rings that spread, one after another, each in its own square of four layers. */
export const DROP_RINGS_GLSL = `
  vec2 dropRings(vec2 q, float pixel, float time) {
    vec2 slope = vec2(0.);
    for (int i = 0; i < 4; i++) {
      float n = float(i), a = n * .7;
      vec2 p = mat2(cos(a), sin(a), -sin(a), cos(a)) * q / .46 + n * vec2(.37, .61), here = floor(p);
      float turn = time * (1.05 + .13 * n) + fract(sin(dot(here, vec2(12.99, 78.23)) + n) * 43758.5);
      float age = fract(turn), own = floor(turn);
      vec2 aside = fract(sin(vec2(dot(here, vec2(27.1, 61.7)) + own, dot(here, vec2(69.5, 13.3)) + own * 1.3))
        * 24634.6) - .5;
      vec2 d = (fract(p) - .5 - aside * .22) * .46;
      float far = length(d), off = far - age * .17;
      slope += d / max(far, .002) * cos(off * 190.) * exp(-off * off * 1800.) * (1. - age) * (1. - age);
    }
    return slope * .5 * (1. - smoothstep(.01, .035, pixel));
  }
`;

/** What the basin of a fountain adds to the water in it. Needs `q`, `ti` and `basinFoot`. */
export const BASIN_GLSL = `
  ti.xz -= dropRings(q, max(length(dFdx(q)), length(dFdy(q))), uTime);
  {
    // the water that runs down the pillar whips up foam at its foot
    float beside = length(q - basinFoot.xy) - basinFoot.z;
    float cells = texture2D(noiseMap, q * 1.9 + uTime * .05).g * .6
      + texture2D(noiseMap, q * 4.3 - uTime * .09).g * .4;
    float foam = smoothstep(.30, .62, cells + .42 * (1. - smoothstep(0., .5, beside)) - .2)
      * (1. - smoothstep(.1, .55, beside));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .84, .84), foam * .75);
    roughnessFactor = mix(roughnessFactor, .8, foam);
  }
`;
