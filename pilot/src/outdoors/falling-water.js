/**
 * @file Water from fountains: drops that fly in arcs, run down a stone and splash. Each fountain is one mesh, and the
 * graphics card moves the drops, so that it costs hardly anything to have them on.
 */
import { scene } from '../core/stage.js';
import { sharedUniforms } from '../shading/uniforms.js';

/** Metres that a drop gains in speed each second. */
export const FALLING = 9.81;

/** Where a drop is, and a thin streak behind it that turns towards the eyes. */
const DROP_VERTEX_GLSL = `
  attribute vec3 source;
  attribute vec3 launch;
  attribute vec3 pull;
  attribute vec4 flight;
  uniform float uTime;
  varying vec2 at;
  varying float vStrength;
  void main() {
    // flight: where in its turn the drop is, seconds in the air, width, and how much it strays
    float turn = uTime / flight.y + flight.x, t = fract(turn) * flight.y, own = floor(turn);
    vec2 stray = fract(sin(vec2(own + flight.x * 91., own * 1.7 + flight.x * 53.)) * 43758.5) - .5;
    vec3 start = launch + vec3(stray.x, 0., stray.y) * flight.w;
    vec3 speed = start + pull * t;
    vec3 drop = (modelMatrix * vec4(source + start * t + pull * .5 * t * t, 1.)).xyz;
    vec3 along = mat3(modelMatrix) * speed;
    // as long as the way it flies while a camera takes a picture
    float fast = max(length(along), .01), streak = clamp(fast * .03, flight.z * 1.6, .22);
    along /= fast;
    float away = distance(drop, cameraPosition);
    vec3 across = normalize(cross(along, cameraPosition - drop) + vec3(1e-5));
    // far drops are drawn wider and fainter, since a line thinner than a pixel flickers
    float width = max(flight.z, away * .0011);
    drop += across * position.x * width * .5 - along * position.y * streak;
    at = position.xy;
    vStrength = min(1., 1.4 * flight.z / width) * (1. - smoothstep(150., 250., away));
    gl_Position = projectionMatrix * viewMatrix * vec4(drop, 1.);
  }
`;

/** Clear water against what is behind it: brightest along the middle of the streak. */
const DROP_FRAGMENT_GLSL = `
  uniform float daylight;
  varying vec2 at;
  varying float vStrength;
  void main() {
    float round = (1. - at.x * at.x) * sin(clamp(at.y, 0., 1.) * 2.9 + .12);
    vec3 colour = mix(vec3(.16, .19, .25), vec3(.90, .94, .96), daylight);
    gl_FragColor = vec4(colour, vStrength * round * .85);
  }
`;

/**
 * Starts the water of a fountain. Places are given as for a builder: X along the direction of the fountain, Y up, and
 * Z to the right.
 *
 * @param {number[]} spot - metres east and north, the direction, and the height of its foot
 * @param {Function} random - from createRandom
 */
export function startFallingWater([x, y, angle, base], random) {
  const numbers = { source: [], launch: [], pull: [], flight: [] };
  /** One drop, which flies the same way again and again. */
  const addDrop = ({ from, speed, pull = [0, -FALLING, 0], life, wide = 0.011, stray = 0.1, phase }) => {
    numbers.source.push(...from);
    numbers.launch.push(...speed);
    numbers.pull.push(...pull);
    numbers.flight.push(phase ?? random(), life, wide, stray);
  };
  return {
    addDrop,
    /** A jet of `count` drops from a mouth, which end at the height `level`. Gives where they hit. */
    jet({ from, speed, level, count, uneven = 0.8, ...look }) {
      const [, rise] = speed;
      const pull = look.pull?.[1] ?? -FALLING;
      const life = (-rise - Math.sqrt(rise * rise - 2 * pull * (from[1] - level))) / pull;
      for (let i = 0; i < count; i++)
        addDrop({ from, speed, life, phase: (i + random() * uneven) / count, ...look });
      return [from[0] + speed[0] * life, level, from[2] + speed[2] * life];
    },
    /** Drops that leap up where water hits water. */
    splash([X, Y, Z], count, high = 0.1, wide = 0.05) {
      for (let i = 0; i < count; i++) {
        const turn = random() * Math.PI * 2;
        const rise = Math.sqrt(2 * FALLING * high * (0.3 + random() * 0.7));
        const out = 0.12 + random() * 0.4;
        const from = [X + Math.cos(turn) * wide * random(), Y, Z + Math.sin(turn) * wide * random()];
        const speed = [Math.cos(turn) * out, rise, Math.sin(turn) * out];
        addDrop({ from, speed, life: (2 * rise) / FALLING, wide: 0.009, stray: 0.3 });
      }
    },
    /** Puts the water in the scene. `reach` is how far from the foot it gets, in metres. */
    finish(reach) {
      const geometry = new THREE.InstancedBufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3),
      );
      geometry.setIndex([0, 1, 2, 0, 2, 3]);
      for (const [name, size] of Object.entries({ source: 3, launch: 3, pull: 3, flight: 4 }))
        geometry.setAttribute(
          name,
          new THREE.InstancedBufferAttribute(new Float32Array(numbers[name]), size),
        );
      geometry.instanceCount = numbers.flight.length / 4;
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), reach);
      const { uTime, daylight } = sharedUniforms;
      const material = new THREE.ShaderMaterial({
        ...{ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime, daylight } },
        ...{ vertexShader: DROP_VERTEX_GLSL, fragmentShader: DROP_FRAGMENT_GLSL },
      });
      const water = new THREE.Mesh(geometry, material);
      water.position.set(x, base, -y);
      water.rotation.y = angle;
      water.renderOrder = 1;
      scene.add(water);
    },
  };
}
