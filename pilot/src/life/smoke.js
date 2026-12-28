/**
 * @file Smoke from some of the chimneys, most of it when people cook and in the evening.
 */
import { smoothstep } from '../core/helpers.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { timeOfDay } from '../hud/time-of-day.js';
import { chimneys } from '../houses/annexes.js';
import { sharedUniforms } from '../shading/uniforms.js';

/** Puffs from each chimney. */
const PUFFS = 26;

/** The share of the chimneys that smoke. */
const SHARE = 0.38;

/** All the puffs. */
let smoke = null;

/**
 * How much smoke there is: breakfast, dinner and the evening.
 *
 * @param {number} hours - time of day in hours
 * @returns {number} 0 to 1
 */
export function smokiness(hours) {
  const around = (middle, width) => 1 - smoothstep(width * 0.4, width, Math.abs(hours - middle));
  return Math.max(0.12, 0.8 * around(7.2, 2), 0.7 * around(15.5, 2.2), around(20, 4));
}

/**
 * Makes the puffs. The graphics card moves them.
 */
export function buildSmoke() {
  const random = createRandom(77);
  const sources = chimneys.filter(() => random() < SHARE);
  const count = sources.length * PUFFS;
  const source = new Float32Array(count * 3);
  const seed = new Float32Array(count * 2);
  sources.forEach(([x, y, z], i) => {
    const phase = random();
    for (let k = 0; k < PUFFS; k++) {
      source.set([x, z, -y], (i * PUFFS + k) * 3);
      seed.set([k / PUFFS + phase, random()], (i * PUFFS + k) * 2);
    }
  });
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('source', new THREE.InstancedBufferAttribute(source, 3));
  geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 2));
  geometry.instanceCount = count;
  const material = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, amount: { value: 1 }, light: { value: 1 } },
    vertexShader: `
  attribute vec3 source;
  attribute vec2 seed;
  uniform float time;
  varying vec2 at;
  varying float age;
  void main() {
    age = fract(time * .058 + seed.x);
    at = position.xy;
    float far = age * 17.;
    // up at first, and then along with the wind from the west-northwest
    vec3 middle = source + vec3(far * age * .75, 6.5 * (1. - exp(-age * 2.4)), far * age * .28);
    middle += vec3(sin(time * .7 + seed.x * 40.), 0., cos(time * .6 + seed.y * 30.)) * age * .7;
    float size = .24 + age * (1.7 + seed.y);
    vec4 seen = viewMatrix * vec4(middle, 1.);
    seen.xy += position.xy * size;
    gl_Position = projectionMatrix * seen;
  }
`,
    fragmentShader: `
  uniform float amount;
  uniform float light;
  varying vec2 at;
  varying float age;
  void main() {
    float soft = 1. - smoothstep(.1, 1., length(at));
    float strength = soft * soft * smoothstep(0., .05, age) * pow(1. - age, 1.6) * .58 * amount;
    gl_FragColor = vec4(mix(vec3(.05, .055, .07), vec3(.80, .79, .78), light), strength);
  }
`,
    transparent: true,
    depthWrite: false,
  });
  smoke = new THREE.Mesh(geometry, material);
  smoke.frustumCulled = false;
  scene.add(smoke);
}

/**
 * Moves the smoke.
 *
 * @param {number} time - seconds
 * @param {boolean} visible - false while the aerial photo is shown
 */
export function updateSmoke(time, visible) {
  smoke.visible = visible;
  const { uniforms } = smoke.material;
  uniforms.time.value = time;
  uniforms.amount.value = smokiness(timeOfDay);
  uniforms.light.value = sharedUniforms.daylight.value;
}
