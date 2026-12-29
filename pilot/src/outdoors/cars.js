/**
 * @file The cars parked in the village.
 */
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { addMesh, buildGeometry, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildCar } from './car-model.js';

/** Half the length and half the width of the shade under a car, in metres. */
const SHADE = [2.2, 0.95];

/**
 * Lays the dark shade close under the cars, which the shadows of the sun are too coarse to show. It follows the ground.
 *
 * @param {number[][]} places - metres east and north, and direction in radians
 */
function shadeUnderCars(places) {
  const positions = [],
    uvs = [],
    indices = [];
  for (const [x, y, angle] of places) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const first = positions.length / 3;
    for (const [u, v] of [-1, 0, 1].flatMap((u) => [-1, 1].map((v) => [u, v]))) {
      const [a, b] = [u * SHADE[0], v * SHADE[1]];
      const [px, py] = [x + cos * a - sin * b, y + sin * a + cos * b];
      positions.push(px, groundHeight(px, py) + 0.025, -py);
      uvs.push(u, v);
    }
    for (const i of [0, 2]) indices.push(...[0, 2, 1, 1, 2, 3].map((k) => first + i + k));
  }
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
  varying vec2 vPlace;
  void main() {
    vPlace = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`,
    fragmentShader: `
  varying vec2 vPlace;
  void main() {
    vec2 inside = 1. - smoothstep(vec2(.62, .5), vec2(1.), abs(vPlace));
    gl_FragColor = vec4(.012, .012, .014, .72 * inside.x * inside.y);
  }
`,
  });
  addMesh(buildGeometry(positions, uvs, indices), material, false, false);
}

/**
 * Puts cars that never move on the ground.
 *
 * @param {Array[]} cars - metres east and north, `van` or `car`, CSS colour, and direction in degrees
 * @param {Map} parts - materials and geometries that they share
 */
export function standCars(cars, parts) {
  const places = cars.map(([x, y, , , degrees]) => [x, y, (degrees * Math.PI) / 180]);
  for (const [i, [x, y, type, colour]] of cars.entries()) {
    const angle = places[i][2];
    buildCar(type, colour, null, createBuilder(x, y, groundHeight(x, y) - 0.03, angle, parts));
    obstacles.push([x, y, angle, 2.4, 1.1]);
  }
  shadeUnderCars(places);
}

/**
 * Parks the cars. The first one in the list was driving when the photo was taken; see traffic.js.
 */
export function parkCars() {
  const shared = new Map();
  standCars(SCENE.cars.slice(1), shared);
  createBuilder(0, 0, 0, 0, shared).finish();
}
