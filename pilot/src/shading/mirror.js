/**
 * @file Boats, quays, houses and trees mirrored in the water. The mirror image is found in the frame that was just
 * drawn: from each point on the water, the way of the light is followed until it meets something in the picture.
 */
import { SCENE } from '../core/helpers.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { sharedUniforms } from './uniforms.js';
import { DROP_RINGS_GLSL } from './drop-rings.js';
import { WAVE_GLSL } from './waves.js';

/** How many basins of fountains there is room for. */
const BASIN_ROOM = 2;

/** Far below everything, for a basin that is not there. */
const NO_LEVEL = -1e6;

/** Heights of the sea, the lake, the ponds and the basins. */
const LEVELS = [
  SEA_LEVEL,
  SCENE.water.level,
  ...SCENE.ponds.map(({ level }) => level),
  ...Array(BASIN_ROOM).fill(NO_LEVEL),
];

/** The first of them that is a basin. */
const FIRST_BASIN = LEVELS.length - BASIN_ROOM;

/**
 * The rectangle around an outline: the least and the greatest x and z of the 3D world.
 *
 * @param {number[][]} outline - points in metres east and north
 */
function waterArea(outline) {
  const [xs, zs] = [outline.map(([x]) => x), outline.map(([, y]) => -y)];
  return new THREE.Vector4(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
}

/** Where each water is, for there are fields as high above the sea as the lake. The sea is everywhere. */
const WATER_AREAS = [
  new THREE.Vector4(-1e6, -1e6, 1e6, 1e6),
  waterArea(SCENE.water.lake),
  ...SCENE.ponds.map(({ outline }) => waterArea(outline)),
  ...Array.from({ length: BASIN_ROOM }, () => new THREE.Vector4()),
];

/**
 * Lets the water in the basin of a fountain mirror what is around it.
 *
 * @param {number[]} middle - metres east and north
 * @param {number} reach - from the middle to the edge of the water, in metres
 * @param {number} level - height of the water above the sea
 */
export function mirrorBasin([x, y], reach, level) {
  const slot = LEVELS.indexOf(NO_LEVEL);
  if (slot < 0) return;
  LEVELS[slot] = level;
  WATER_AREAS[slot].set(x - reach, -y - reach, x + reach, -y + reach);
}

/** Uniforms of the mirror: the eye, how the camera is turned, and the heights and places of all water. */
export const mirrorUniforms = {
  eye: { value: new THREE.Vector3() },
  cameraTurn: { value: new THREE.Matrix3() },
  waterLevels: { value: LEVELS },
  waterAreas: { value: WATER_AREAS },
  noiseMap: sharedUniforms.noiseMap,
  uTime: sharedUniforms.uTime,
  uWind: sharedUniforms.uWind,
  daylight: sharedUniforms.daylight,
};

/** Lays the mirror image over the water. Needs `distanceAt`, `lens`, `halfSize` and `picture`. */
export const MIRROR_GLSL = `
  uniform vec3 eye;
  uniform mat3 cameraTurn;
  uniform float waterLevels[${LEVELS.length}];
  uniform vec4 waterAreas[${LEVELS.length}];
  uniform sampler2D noiseMap;
  uniform float uTime;
  ${WAVE_GLSL}
  ${DROP_RINGS_GLSL}
  vec2 onScreen(vec3 p) {
    return p.xy / (-p.z * lens.xy) * .5 + .5;
  }
  vec3 mirrored(vec3 colour, float d) {
    vec3 seen = vec3((v * 2. - 1.) * lens.xy, -1.) * d, P = eye + cameraTurn * seen;
    // the depth is taken a little beside the middle of the pixel, so the height is off by up to a pixel
    float reach = .02 + d * lens.y / halfSize.y;
    int water = -1;
    for (int i = 0; i < ${LEVELS.length}; i++)
      if (abs(P.y - waterLevels[i]) < reach && eye.y > waterLevels[i]
        && all(greaterThan(P.xz, waterAreas[i].xy)) && all(lessThan(P.xz, waterAreas[i].zw))) water = i;
    if (d > 900. || water < 0) return colour;
    // a basin is round, and the stone outside it is as high as the water
    vec4 area = waterAreas[water];
    if (water >= ${FIRST_BASIN} && distance(P.xz, (area.xy + area.zw) * .5) > (area.z - area.x) * .5) return colour;
    vec3 D = normalize(P - eye);
    float pixel = d * lens.y * .002 / max(-D.y, .02);
    vec3 wave = waveSlope(P.xz, pixel, uTime, water == 0 ? shelter(P.xz) : water == 1 ? .45 : .12);
    if (water >= ${FIRST_BASIN}) wave.xy += dropRings(P.xz, pixel, uTime);
    // far away many waves share a pixel, and only the long reflection of all of them is seen
    float ripple = mix(.5, .03, smoothstep(5., 50., d));
    vec3 N = normalize(vec3(-wave.x, 1., -wave.y) * vec3(ripple, 1., ripple)), R = reflect(D, N);
    R.y = abs(R.y) + .004;
    vec3 way = R * cameraTurn;
    float along = .15, step = .22, turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    float before = 0.;
    along += step * turn;
    for (int i = 0; i < 30; i++) {
      vec3 p = seen + way * along;
      vec2 q = onScreen(p);
      if (p.z > -.1 || q.x < 0. || q.x > 1. || q.y > 1. || q.y < 0.) break;
      float behind = -p.z - distanceAt(q);
      if (behind > 0. && behind < step * 1.6 + .25) {
        float from = before, to = along;
        for (int k = 0; k < 5; k++) {
          float middle = (from + to) * .5;
          vec3 m = seen + way * middle;
          if (-m.z - distanceAt(onScreen(m)) > 0.) to = middle;
          else from = middle;
        }
        q = onScreen(seen + way * to);
        vec3 hit = eye + cameraTurn * (vec3((q * 2. - 1.) * lens.xy, -1.) * distanceAt(q));
        // nothing of the water itself is mirrored
        if (hit.y > P.y + .03 + reach) {
          float low = 1. - max(dot(-D, N), 0.), share = .03 + 1.47 * low * low * low * low * low;
          vec2 rim = smoothstep(vec2(0.), vec2(.06), q) * smoothstep(vec2(0.), vec2(.06), 1. - q);
          share = min(share, mix(.92, .6, smoothstep(30., 220., d))) * rim.x * rim.y;
          return mix(colour, texture2D(picture, q).rgb * .94, share * (1. - smoothstep(500., 900., d)));
        }
      }
      before = along;
      along += step;
      step *= 1.24;
    }
    return colour;
  }
`;

/**
 * Follows the camera.
 *
 * @param {THREE.Camera} camera - the visitor's eyes
 */
export function aimMirror(camera) {
  mirrorUniforms.eye.value.setFromMatrixPosition(camera.matrixWorld);
  mirrorUniforms.cameraTurn.value.setFromMatrix4(camera.matrixWorld);
}
