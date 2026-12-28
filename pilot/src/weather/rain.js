/**
 * @file Falling rain around the visitor, moved in the vertex shader.
 */
import { isMobile, scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { sharedUniforms } from '../shading/uniforms.js';
import { weather } from './conditions.js';

/** Number of drops. */
const DROPS = isMobile ? 2500 : 7000;

/** The drops as one mesh. */
export let drops = null;

/** How far the drops have fallen, in seconds. */
const fallen = { value: 0 };

/** Share of the drops that fall. */
const strength = { value: 0 };

/** Metres around the eyes where no rain falls. */
const dry = { value: 0 };

/**
 * Makes the drops: thin streaks that turn towards the eyes, in a box that follows the visitor.
 */
export function buildRain() {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const seeds = Float32Array.from(
    { length: DROPS * 4 },
    (_, i) => (Math.sin(i * 127.1 + 1) * 43758.5453) % 1,
  );
  geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds.map(Math.abs), 4));
  geometry.instanceCount = DROPS;
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { fallen, strength, dry, daylight: sharedUniforms.daylight },
    vertexShader: `
  attribute vec4 seed;
  uniform float fallen;
  uniform float strength;
  uniform float dry;
  varying float vFade;
  varying float vAlong;
  void main() {
    vec3 size = vec3(26., 16., 26.);
    vec3 velocity = vec3(1.1, -8.5 - seed.w * 2., .5);
    vec3 p = seed.xyz * size + velocity * fallen;
    p = mod(p - cameraPosition + size * .5, size) - size * .5;
    float d = length(p.xz);
    vec3 along = normalize(velocity);
    vec3 across = normalize(cross(along, normalize(p + vec3(.001))));
    // far drops are drawn wider and fainter, since a line thinner than a pixel flickers
    float width = .0016 + d * .0004;
    p += across * position.x * width - along * position.y * (.28 + seed.w * .22);
    vAlong = position.y;
    vFade = smoothstep(.4, 1.6, d) * step(dry, d) * (1. - smoothstep(8., 13., d)) * step(seed.w, strength * 1.01);
    gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + p, 1.);
  }
`,
    fragmentShader: `
  uniform float daylight;
  varying float vFade;
  varying float vAlong;
  void main() {
    vec3 colour = mix(vec3(.24, .27, .34), vec3(.86, .89, .93), daylight);
    gl_FragColor = vec4(colour, vFade * .34 * sin(vAlong * 3.1416));
  }
`,
  });
  drops = new THREE.Mesh(geometry, material);
  drops.frustumCulled = false;
  drops.visible = false;
  drops.renderOrder = 3;
  scene.add(drops);
}

/**
 * Lets the rain fall for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateRain(dt) {
  strength.value = weather.rain;
  drops.visible = weather.rain > 0.02 && !state.photoMode && !state.orbiting && !state.isIndoors;
  // there is a roof on the train and the bus
  dry.value = state.passenger ? 3.4 : 0;
  // the numbers must stay small enough for the graphics card
  if (drops.visible) fallen.value = (fallen.value + dt) % 1000;
}
