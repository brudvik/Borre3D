/**
 * @file The surface of the sea and the lake: waves, shallow water along the shore, and foam where the sea meets land.
 */
import { SEA_LEVEL } from '../ferry/berths.js';
import { sharedUniforms } from './uniforms.js';

/** The part of the coast with shallow water and foam: west and north edge, size and spacing in metres. */
const COAST = { x0: -1160, y0: 8040, wide: 5780, long: 13540, d: 2.5 };

/** Metres of water that the map of the coast can tell. */
const DEEPEST = 6;

/** Metres of land above the water that the map can tell. */
const ABOVE_WATER = 1;

/** The part of the scale of the map that is land. */
const LAND_SHARE = 0.2;

/** Uniforms of the water. */
export const waterUniforms = {
  coastMap: { value: null },
  coastArea: { value: new THREE.Vector4(COAST.x0, -COAST.y0, 1 / COAST.wide, 1 / COAST.long) },
};

/**
 * How the surface slopes: a low swell from the south-west, and on top of it the short, steep waves that the wind makes.
 * They run a little across each other, and gather in groups. Waves that are smaller than a pixel are left out, and make
 * the surface rougher instead.
 */
export const WAVE_GLSL = `
  uniform float uWind;
  // the harbour of Åsgårdstrand and the basin at Steinbrygga lie in the lee of their piers
  float shelter(vec2 q) {
    vec2 p = (q - vec2(484., 3598.)) * mat2(.92, -.39, .39, .92) / vec2(46., 66.);
    float basin = length((q - vec2(642., 505.)) / vec2(84., 78.));
    return mix(.30, 1., smoothstep(.8, 1.35, length(p))) * mix(.42, 1., smoothstep(.75, 1.2, basin));
  }
  // x and y: the slope to the east and the south, z: how much of the slope is too small to be seen
  vec3 waveSlope(vec2 q, float pixel, float time, float height) {
    vec2 slope = vec2(0.);
    float lost = 0., size = height * mix(.45, 1.25, clamp(uWind / 16., 0., 1.));
    vec2 bend = vec2(texture2D(noiseMap, q * .0061 + time * .0011).r, texture2D(noiseMap, q * .0047 + .4).r) - .5;
    for (int i = 0; i < 6; i++) {
      float n = float(i), length = 14. * pow(.71, n), k = 6.2832 / length;
      float a = -.55 + sin(n * 2.4 + .5) * (.34 + .07 * n);
      vec2 way = vec2(cos(a), sin(a));
      float group = texture2D(noiseMap, q * (.0037 + .0031 * n) - way * time * .004 + n * .13).r;
      float w = dot(way, q + bend * length * 1.1) * k - sqrt(9.8 * k) * time + n * 1.7;
      float steep = size * (.017 + .0055 * n) * smoothstep(.18, .95, group) * 1.7;
      float seen = 1. - smoothstep(.16, .5, pixel / length);
      // the crests are sharper than the troughs
      slope += way * steep * (cos(w) + .28 * sin(2. * w)) * seen;
      lost += steep * (1. - seen);
    }
    // the wind takes hold in gusts
    float gust = mix(.55, 1.35, texture2D(noiseMap, q * .0071 - time * .0045).r);
    for (int i = 0; i < 4; i++) {
      float n = float(i), scale = .024 * pow(2.55, n), length = 1. / (16. * scale), a = -.55 + sin(n * 2.1 + 1.) * .5;
      vec2 way = vec2(cos(a), sin(a)), side = vec2(-way.y, way.x);
      vec2 p = vec2(dot(way, q) - sqrt(length) * .95 * time, dot(side, q) * .55) * scale + n * .37;
      float seen = 1. - smoothstep(.12, .5, pixel / length), here = texture2D(noiseMap, p).g;
      vec2 fall = here - vec2(texture2D(noiseMap, p + vec2(.004, 0.)).g, texture2D(noiseMap, p + vec2(0., .004)).g);
      slope += (way * fall.x + side * fall.y * .55) * size * gust * (1.15 - .12 * n) * seen;
      lost += size * gust * .028 * (1. - seen);
    }
    return vec3(slope, lost);
  }
`;

/**
 * `depthAt` reads the map of the coast. `surf` gives the foam: small waves come in one after another, break as they get
 * to shallow water, run up on the shore, and leave a lace of bubbles that thins out while the water draws back.
 */
export const SURF_GLSL = `
  uniform sampler2D coastMap;
  uniform vec4 coastArea;
  float depthAt(vec2 at) {
    float v = texture2D(coastMap, at).r;
    float below = max(v - ${LAND_SHARE.toFixed(2)}, 0.) / ${(1 - LAND_SHARE).toFixed(2)};
    return below > 0. ? below * below * ${DEEPEST.toFixed(1)}
      : (v / ${LAND_SHARE.toFixed(2)} - 1.) * ${ABOVE_WATER.toFixed(1)};
  }
  float surf(vec2 q, float deep, float calm) {
    // neighbouring places get their waves at different times, so that a crest is never a line along the whole shore
    float late = texture2D(noiseMap, q * .0083).r * 3.1 + texture2D(noiseMap, q * .031 + .3).r * .5;
    vec2 drift = vec2(texture2D(noiseMap, q * .09 + uTime * .006).r,
      texture2D(noiseMap, q * .09 + .5 - uTime * .005).r);
    float cells = texture2D(noiseMap, q * .33 + drift * .22).g, small = texture2D(noiseMap, q * .97 - drift * .3).g;
    float lace = 1. - abs(cells * 2. - 1.) * .75 - abs(small * 2. - 1.) * .45;
    float foam = 0.;
    for (int i = 0; i < 2; i++) {
      float turn = uTime / 7.5 + late + float(i) * .5, c = fract(turn);
      // each wave has its own strength, and some hardly break at all
      float own = fract(sin(floor(turn) * 12.9898 + float(i) * 4.1) * 43758.5);
      float strength = (.45 + .75 * own) * smoothstep(.25, .6, texture2D(noiseMap, q * .019 + own).r);
      float front = mix(.62, -.03, 1. - (1. - c) * (1. - c)) + (cells - .5) * .07;
      float behind = deep - front;
      float crest = smoothstep(-.012, .012, behind) * (1. - smoothstep(.015, .075 + .05 * c, behind));
      float trail = smoothstep(0., .02, behind) * (1. - smoothstep(.05, .34, behind))
        * smoothstep(.45 + .35 * c, .95, lace);
      float life = smoothstep(.12, .42, c) * (1. - smoothstep(.72, 1., c));
      foam = max(foam, (crest * smoothstep(.12, .95, lace) + trail * .55) * life * strength);
    }
    return clamp(foam * calm * mix(.5, 1.05, clamp(uWind / 16., 0., 1.)), 0., .85);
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
    float deep = depthAt(at);
    // sand and weed shine through where it is shallow, and the water is clear at its very edge
    diffuseColor.rgb = mix(vec3(.115, .150, .110), diffuseColor.rgb, 1. - exp(-max(deep, 0.) * .8));
    float glancing = 1. - clamp(normalize(cameraPosition - vWorld).y, 0., 1.);
    diffuseColor.a = smoothstep(-.03, .07, deep) * max(1. - exp(-max(deep, 0.) * 2.1), .22 + .6 * pow(glancing, 6.));
    float foam = deep < 1.4 && kd2 < 500. ? surf(q, deep, calm) * (1. - smoothstep(200., 500., kd2)) : 0.;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .84, .84), foam);
    diffuseColor.a = max(diffuseColor.a, foam);
    ti *= smoothstep(-.02, .35, deep);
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
  const depthOf = (i, j) => SEA_LEVEL - heightAt(x0 + (i + 0.5) * d, y0 - (j + 0.5) * d);
  // the square root tells small depths more exactly than large ones
  const told = (depth) =>
    255 *
    (depth > 0
      ? LAND_SHARE + (1 - LAND_SHARE) * Math.sqrt(Math.min(1, depth / DEEPEST))
      : LAND_SHARE * Math.max(0, 1 + depth / ABOVE_WATER));
  const depths = new Uint8Array(nx * ny);
  // every other place first, and those between them only near the shore, for there are twelve million
  for (let j = 0; j < ny; j += 2)
    for (let i = 0; i < nx; i += 2) {
      const depth = depthOf(i, j);
      const isNearShore = depth > -2 && depth < 3;
      for (const [k, l] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        depths[(j + l) * nx + i + k] = told(isNearShore && k + l ? depthOf(i + k, j + l) : depth);
    }
  const map = new THREE.DataTexture(depths, nx, ny, THREE.RedFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.unpackAlignment = 1;
  map.needsUpdate = true;
  waterUniforms.coastMap.value = map;
}

Object.assign(sharedUniforms, waterUniforms);
