/**
 * @file The surface of the sea and the lake: waves, shallow water along the shore, and foam where the sea meets land.
 */
import { SEA_LEVEL } from '../ferry/berths.js';
import { sharedUniforms } from './uniforms.js';

/** The part of the coast with shallow water and foam: west and north edge, size and spacing in metres. */
const COAST = { x0: 60, y0: 5000, wide: 2600, long: 10500, d: 5 };

/** Metres of water that the map of the coast can tell. */
const DEEPEST = 6;

/** Uniforms of the water. */
export const waterUniforms = {
  coastMap: { value: null },
  coastArea: { value: new THREE.Vector4(COAST.x0, -COAST.y0, 1 / COAST.wide, 1 / COAST.long) },
};

/**
 * How the surface slopes. Waves of many lengths come from the south-west, and are uneven like real ones. Waves that are
 * smaller than a pixel are left out, and make the surface rougher instead.
 */
export const WAVE_GLSL = `
  uniform float uWind;
  // the harbour of Åsgårdstrand lies in the lee of its piers
  float shelter(vec2 q) {
    vec2 p = (q - vec2(484., 3598.)) * mat2(.92, -.39, .39, .92) / vec2(46., 66.);
    return mix(.30, 1., smoothstep(.8, 1.35, length(p)));
  }
  // x and y: the slope to the east and the south, z: how much of the slope is too small to be seen
  vec3 waveSlope(vec2 q, float pixel, float time, float height) {
    vec2 slope = vec2(0.);
    float lost = 0., size = height * mix(.45, 1.25, clamp(uWind / 16., 0., 1.));
    vec2 bend = vec2(texture2D(noiseMap, q * .0061 + time * .0011).r, texture2D(noiseMap, q * .0047 + .4).r)
      + .5 * vec2(texture2D(noiseMap, q * .023 + .2).r, texture2D(noiseMap, q * .019 + .7).r) - .75;
    for (int i = 0; i < 10; i++) {
      float n = float(i), length = 9.5 * pow(.70, n), k = 6.2832 / length;
      float a = -.55 + sin(n * 2.4 + .5) * (.55 + .16 * n);
      vec2 way = vec2(cos(a), sin(a));
      float group = texture2D(noiseMap, q * (.0037 + .0021 * n) - way * time * .004 + n * .13).r;
      float w = dot(way, q + bend * length * 5.) * k - sqrt(9.8 * k) * time + n * 1.7;
      float steep = size * (.021 + .0078 * n) * (.15 + 1.7 * group);
      float seen = 1. - smoothstep(.16, .5, pixel / length);
      // the crests are sharper than the troughs
      slope += way * steep * (cos(w) + .28 * sin(2. * w)) * seen;
      lost += steep * (1. - seen);
    }
    // the finest ripples, close to the visitor
    vec2 p = q * .37 + time * vec2(.021, .013), e = vec2(.004, 0.);
    float here = texture2D(noiseMap, p).g, near = 1. - smoothstep(.01, .05, pixel);
    slope += (here - vec2(texture2D(noiseMap, p + e.xy).g, texture2D(noiseMap, p + e.yx).g)) * size * .42 * near;
    return vec3(slope, lost);
  }
`;

/** Colour, slope and roughness of the water in its own material. The lake has lower waves, and the ponds hardly any. */
export const WATER_GLSL = (height, isSea) => `
  vec2 q = vWorld.xz;
  float calm = ${height.toFixed(2)}${isSea ? ' * shelter(q)' : ''};
  vec3 wave = waveSlope(q, max(length(dFdx(q)), length(dFdy(q))), uTime, calm);
  vec3 ti = vec3(-wave.x, 0., -wave.y);
  roughnessFactor = clamp(.05 + wave.z * .75, .05, .42);
  // wide fields where the wind takes hold, and still ones between them
  float field = texture2D(noiseMap, q * .0011 + uTime * .0004).r;
  diffuseColor.rgb *= .86 + .28 * smoothstep(.35, .7, field);
  ${
    isSea
      ? `
  vec2 at = (q - coastArea.xy) * coastArea.zw;
  if (at.x > 0. && at.x < 1. && at.y > 0. && at.y < 1.) {
    float deep = texture2D(coastMap, at).r * ${DEEPEST.toFixed(1)};
    diffuseColor.rgb = mix(vec3(.150, .165, .105), diffuseColor.rgb, 1. - exp(-deep * 1.15));
    // small waves break on the shore, and leave lines of foam
    float swash = deep + (texture2D(noiseMap, q * .031).r - .5) * .22;
    float line = fract(swash * 2.6 + uTime * .11 + texture2D(noiseMap, q * .011).r * 1.3);
    float bubbles = texture2D(noiseMap, q * .43 + ti.xz).g * .6 + texture2D(noiseMap, q * 1.31).g * .4;
    float foam = smoothstep(.62, .98, line) * (1. - smoothstep(.25, .75, swash))
      + (1. - smoothstep(.02, .16, swash)) * .7;
    foam *= smoothstep(.38, .72, bubbles) * calm * (1. - smoothstep(140., 420., kd2));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .84, .84), foam * .85);
    roughnessFactor = mix(roughnessFactor, .8, foam);
  }`
      : ''
  }
`;

/**
 * Draws the map of how deep the sea is along the coast.
 *
 * @param {function(number, number): number} heightAt - height of the ground or the seabed at a place
 */
export function drawCoast(heightAt) {
  const { x0, y0, wide, long, d } = COAST;
  const [nx, ny] = [wide / d, long / d];
  const depths = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const depth = SEA_LEVEL - heightAt(x0 + (i + 0.5) * d, y0 - (j + 0.5) * d);
      depths[j * nx + i] = Math.max(0, Math.min(1, depth / DEEPEST)) * 255;
    }
  const map = new THREE.DataTexture(depths, nx, ny, THREE.RedFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.unpackAlignment = 1;
  map.needsUpdate = true;
  waterUniforms.coastMap.value = map;
}

Object.assign(sharedUniforms, waterUniforms);
