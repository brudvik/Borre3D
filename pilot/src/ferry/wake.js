/**
 * @file The white water behind a ferry, and along her sides.
 */
import { scene } from '../core/stage.js';
import { sharedUniforms } from '../shading/uniforms.js';
import { SEA_LEVEL } from './berths.js';
import { HULL_HALF } from './ship-plan.js';

/** Length of the wake behind the ship, and its width at the end, in metres. */
const WAKE = { long: 260, wide: 74 };

/**
 * Builds the wake of a ship. It lies on the water, and is moved along with the ship.
 *
 * @param {Object} ship - from SHIPS
 * @returns {{mesh: THREE.Mesh, strength: {value: number}}}
 */
export function buildWake({ scale }) {
  const reach = HULL_HALF.length * scale[0];
  const long = WAKE.long + 2 * reach;
  // u runs from the bow and backwards, and v across
  const surface = new THREE.PlaneGeometry(long, WAKE.wide, 60, 12).rotateX(-Math.PI / 2);
  surface.translate(reach - long / 2 + 3, 0, 0);
  const strength = { value: 0 };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      strength,
      noiseMap: sharedUniforms.noiseMap,
      uTime: sharedUniforms.uTime,
      daylight: sharedUniforms.daylight,
      hull: { value: new THREE.Vector2(reach, HULL_HALF.beam * scale[1]) },
    },
    vertexShader: `
  varying vec2 vShip;
  varying vec2 vWater;
  void main() {
    vShip = position.xz;
    vWater = (modelMatrix * vec4(position, 1.)).xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`,
    fragmentShader: `
  varying vec2 vShip;
  varying vec2 vWater;
  uniform float strength;
  uniform float uTime;
  uniform float daylight;
  uniform vec2 hull;
  uniform sampler2D noiseMap;
  void main() {
    float behind = -hull.x - vShip.x;
    float fromBow = hull.x - vShip.x;
    float side = abs(vShip.y);
    float n = texture2D(noiseMap, vWater * .045 + uTime * .004).r * .6
      + texture2D(noiseMap, vWater * .13 - uTime * .006).g * .4;
    // boiling water from the propeller
    float width = hull.y * (.62 + max(behind, 0.) * .006);
    float track = step(-6., behind) * (1. - smoothstep(width * .4, width, side))
      * exp(-max(behind, 0.) / 110.);
    // the waves that spread from the bow
    float crest = 1.2 + hull.y * smoothstep(0., 15., fromBow) + fromBow * .085;
    float wave = (1. - smoothstep(.3, 1.6 + fromBow * .014, abs(side - crest))) * exp(-fromBow / 95.)
      * smoothstep(-2., 3., fromBow);
    float foam = track * smoothstep(.38, .62, n) * .85 + wave * smoothstep(.4, .66, n) * .8;
    foam *= strength;
    if (foam < .01) discard;
    gl_FragColor = vec4(vec3(.86, .9, .91) * (.12 + .88 * daylight), foam);
#include <encodings_fragment>
  }
`,
  });
  const mesh = new THREE.Mesh(surface, material);
  mesh.position.y = SEA_LEVEL + 0.07;
  mesh.renderOrder = 1;
  scene.add(mesh);
  return { mesh, strength };
}
