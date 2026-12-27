/**
 * @file Cars from the 1950s: a rounded saloon and a small van. They are general shapes, not certain makes.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';

/** Lamps that are lit when it is dark. */
export const headlights = standardMaterial({
  color: linearColour('#d9d6c8'),
  roughness: 0.2,
  emissive: linearColour('#ffe2a8'),
  emissiveIntensity: 0,
});

/** Side views of the saloon: distance forward and height in metres. */
const SALOON = {
  body: [
    [-1.98, 0.42],
    [-2.02, 0.66],
    [-1.75, 0.86],
    [-1.2, 0.96],
    [0.85, 0.96],
    [1.55, 0.9],
    [1.92, 0.76],
    [1.98, 0.42],
  ],
  cabin: [
    [-1.42, 0.98],
    [-0.98, 1.36],
    [-0.5, 1.45],
    [0.18, 1.45],
    [0.78, 0.98],
  ],
  roof: [
    [-1.02, 1.37],
    [-0.52, 1.47],
    [0.22, 1.47],
    [0.3, 1.41],
    [-0.5, 1.4],
    [-0.98, 1.31],
  ],
  posts: [-0.38],
  width: 1.44,
};

/** Side views of the van. */
const VAN = {
  body: [
    [-1.98, 0.42],
    [-2.02, 1.12],
    [1.86, 1.12],
    [2.0, 0.86],
    [1.98, 0.42],
  ],
  cabin: [
    [-1.96, 1.13],
    [-1.9, 1.66],
    [1.5, 1.66],
    [1.82, 1.13],
  ],
  roof: [
    [-1.95, 1.64],
    [-1.85, 1.82],
    [1.3, 1.82],
    [1.56, 1.64],
  ],
  posts: [-1.1, -0.1, 0.82],
  width: 1.5,
};

/**
 * Adds a side view with soft edges, as wide as the car.
 *
 * @param {Object} build - from createBuilder
 * @param {number[][]} outline - points of the side view
 * @param {number} width - width in metres
 * @param {number} soft - radius of the edges in metres
 * @param {THREE.Material} material - material
 */
function addPressing(build, outline, width, soft, material) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const depth = width - 2 * soft;
  const edges = { bevelEnabled: true, bevelThickness: soft, bevelSize: soft * 0.55, bevelSegments: 3 };
  build.add(new THREE.ExtrudeGeometry(shape, { depth, ...edges }), material, 0, 0, -depth / 2);
}

/**
 * Builds a car. The front points along x, and it stands on the ground at 0.
 *
 * @param {string} type - `van` or `car`
 * @param {string} colour - CSS colour
 * @param {?THREE.Group} group - where to put it; leave it out to use `build`
 * @param {Object} [build] - from createBuilder, for cars that never move
 */
export function buildCar(type, colour, group, build) {
  build ??= createBuilder(0, 0, 0, 0);
  const { body, cabin, roof, posts, width } = type == 'van' ? VAN : SALOON;
  const lacquer = paint(colour, { roughness: 0.34, envMapIntensity: 0.8 });
  const glass = paint('#2b363b', { roughness: 0.12, metalness: 0.3, envMapIntensity: 1 });
  const chrome = paint('#c9c8c2', { roughness: 0.25, metalness: 0.7, envMapIntensity: 1 });
  const rubber = paint('#1d1c1b');
  const under = paint('#171615');
  addPressing(build, body, width + 0.16, 0.16, lacquer);
  addPressing(build, cabin, width - 0.1, 0.08, glass);
  addPressing(build, roof, width - 0.04, 0.07, lacquer);
  build.box(3.5, 0.2, width - 0.3, under, 0, 0.26, 0);
  const top = type == 'van' ? 0.56 : 0.48;
  for (const side of [-1, 1]) {
    const z = side * (width / 2 - 0.03);
    for (const x of posts) build.box(0.07, top, 0.03, lacquer, x, body[3][1] - 0.02, z - side * 0.01);
    // wings over the wheels, wheels and hubcaps
    for (const x of [-1.25, 1.3]) {
      const wing = new THREE.CylinderGeometry(0.44, 0.44, 0.2, 20, 1, false, Math.PI / 2, Math.PI);
      build.add(wing, lacquer, x, 0.36, side * (width / 2 + 0.02), Math.PI / 2, 0, 0);
      const tyre = [new THREE.CylinderGeometry(0.32, 0.32, 0.17, 20), rubber];
      const cap = [new THREE.CylinderGeometry(0.15, 0.17, 0.03, 16), chrome];
      build.add(...tyre, x, 0.32, side * (width / 2 + 0.05), Math.PI / 2);
      build.add(...cap, x, 0.32, side * (width / 2 + 0.145), Math.PI / 2);
    }
    const lamp = new THREE.CylinderGeometry(0.095, 0.095, 0.05, 16);
    build.add(lamp, headlights, 2.06, 0.7, side * 0.55, 0, 0, Math.PI / 2);
    build.box(0.04, 0.12, 0.09, paint('#7a1f1a', { roughness: 0.3 }), -2.1, 0.62, side * 0.6);
  }
  for (const end of [-2.16, 2.16]) build.box(0.07, 0.1, width + 0.1, chrome, end, 0.42, 0);
  build.box(0.03, 0.12, 0.45, paint('#22231f'), 2.17, 0.27, 0);
  if (group) build.finish(group);
}
