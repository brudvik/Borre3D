/**
 * @file Cars from the 1950s: rounded saloons and a small van. They are general shapes, not certain makes.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { roundEdges } from '../core/round-edges.js';

/** Lamps that are lit when it is dark. */
export const headlights = standardMaterial({
  color: linearColour('#d9d6c8'),
  roughness: 0.2,
  emissive: linearColour('#ffe2a8'),
  emissiveIntensity: 0,
});

/**
 * Side views of the saloons: distance forward and height in metres. The first has a back that slopes all the way
 * down, the second a separate boot.
 */
const SALOONS = [
  {
    cabin: [
      [-2.0, 0.8],
      [-1.72, 1.08],
      [-1.3, 1.34],
      [-0.8, 1.5],
      [-0.25, 1.55],
      [0.22, 1.5],
      [0.72, 0.96],
      [0.72, 0.8],
    ],
    windows: [
      [
        [-1.12, 1.06],
        [-1.0, 1.24],
        [-0.76, 1.38],
        [-0.42, 1.42],
        [-0.42, 1.06],
      ],
      [
        [-0.34, 1.06],
        [-0.34, 1.42],
        [0.14, 1.4],
        [0.46, 1.06],
      ],
    ],
    screens: [
      [0.32, 1.42, 0.68, 1.03],
      [-1.32, 1.35, -1.66, 1.13],
    ],
  },
  {
    cabin: [
      [-1.3, 0.8],
      [-1.3, 1.0],
      [-0.98, 1.46],
      [-0.5, 1.54],
      [0.0, 1.54],
      [0.32, 1.47],
      [0.74, 0.96],
      [0.74, 0.8],
    ],
    windows: [
      [
        [-1.04, 1.06],
        [-0.84, 1.4],
        [-0.4, 1.42],
        [-0.4, 1.06],
      ],
      [
        [-0.32, 1.06],
        [-0.32, 1.42],
        [0.2, 1.4],
        [0.48, 1.06],
      ],
    ],
    screens: [
      [0.38, 1.4, 0.7, 1.03],
      [-1.06, 1.38, -1.27, 1.07],
    ],
    boot: [
      [-1.98, 0.6],
      [-1.96, 0.88],
      [-1.7, 0.99],
      [-1.2, 1.02],
      [-1.2, 0.6],
    ],
  },
];

/** What all saloons have in common: the wide lower part, and the bonnet between the wings. */
const SALOON = {
  body: [
    [-1.98, 0.36],
    [-2.04, 0.6],
    [-1.8, 0.8],
    [-1.2, 0.86],
    [1.5, 0.86],
    [1.86, 0.78],
    [1.96, 0.6],
    [1.94, 0.36],
  ],
  bonnet: [
    [0.6, 0.6],
    [0.6, 0.99],
    [1.35, 0.97],
    [1.75, 0.9],
    [1.95, 0.76],
    [1.99, 0.5],
  ],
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
  build.add(roundEdges(new THREE.ExtrudeGeometry(shape, { depth, ...edges })), material, 0, 0, -depth / 2);
}

/**
 * Adds the bonnet, the cabin with its windows, and the boot of a saloon.
 *
 * @param {Object} build - from createBuilder
 * @param {string} colour - CSS colour, which also decides the shape
 * @param {THREE.Material} lacquer - the painted metal
 * @param {THREE.Material} glass - the windows
 * @param {THREE.Material} chrome - the bright metal
 */
function addSaloonBody(build, colour, lacquer, glass, chrome) {
  const { cabin, windows, screens, boot } = SALOONS[parseInt(colour.slice(5), 16) % 2];
  const width = SALOON.width - 0.12;
  addPressing(build, SALOON.body, SALOON.width + 0.14, 0.15, lacquer);
  addPressing(build, SALOON.bonnet, 1.0, 0.16, lacquer);
  addPressing(build, cabin, width, 0.12, lacquer);
  if (boot) addPressing(build, boot, 1.24, 0.16, lacquer);
  // the panes go straight through the cabin, and stand out a little on both sides
  for (const outline of windows) addPressing(build, outline, width + 0.024, 0.012, glass);
  screens.forEach(([topX, top, lowX, low], i) => {
    const tilt = Math.atan2(lowX - topX, top - low);
    const [ahead, up] = [Math.cos(tilt), Math.sin(tilt)].map((v) => v * (i ? -0.062 : 0.062));
    const pane = new THREE.BoxGeometry(0.03, Math.hypot(lowX - topX, top - low), i ? 0.8 : 1.06);
    build.add(pane, glass, (topX + lowX) / 2 + ahead, (top + low) / 2 + up, 0, 0, 0, tilt);
  });
  // the grille, the strip along the bonnet, and the strips and handles on the doors
  for (let i = 0; i < 5; i++) build.box(0.03, 0.022, 0.62 - i * 0.03, chrome, 2.085, 0.47 + i * 0.055, 0);
  build.box(0.7, 0.02, 0.025, chrome, 1.3, 1.055, 0, 0, 0, -0.05);
  for (const side of [-1, 1]) {
    build.box(2.0, 0.02, 0.015, chrome, -0.25, 0.72, side * (SALOON.width / 2 + 0.075));
    build.box(0.13, 0.025, 0.03, chrome, -0.24, 0.93, side * (width / 2 + 0.01));
  }
}

/**
 * Adds the body of the van.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} lacquer - the painted metal
 * @param {THREE.Material} glass - the windows
 */
function addVanBody(build, lacquer, glass) {
  const { body, cabin, roof, posts, width } = VAN;
  addPressing(build, body, width + 0.16, 0.16, lacquer);
  addPressing(build, cabin, width - 0.1, 0.08, glass);
  addPressing(build, roof, width - 0.04, 0.07, lacquer);
  for (const side of [-1, 1])
    for (const x of posts)
      build.box(0.07, 0.56, 0.03, lacquer, x, body[3][1] - 0.02, side * (width / 2 - 0.04));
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
  const { width } = type == 'van' ? VAN : SALOON;
  const lacquer = paint(colour, { roughness: 0.34, envMapIntensity: 0.8 });
  const glass = paint('#2b363b', { roughness: 0.12, metalness: 0.3, envMapIntensity: 1 });
  const chrome = paint('#c9c8c2', { roughness: 0.25, metalness: 0.7, envMapIntensity: 1 });
  const rubber = paint('#1d1c1b');
  const under = paint('#171615');
  if (type == 'van') addVanBody(build, lacquer, glass);
  else addSaloonBody(build, colour, lacquer, glass, chrome);
  build.box(3.5, 0.2, width - 0.3, under, 0, 0.26, 0);
  for (const side of [-1, 1]) {
    // wings over the wheels, wheels and hubcaps
    for (const x of [-1.25, 1.3]) {
      const wing = new THREE.CylinderGeometry(0.44, 0.44, 0.2, 20, 1, false, Math.PI / 2, Math.PI);
      build.add(wing, lacquer, x, 0.36, side * (width / 2 + 0.02), Math.PI / 2, 0, 0);
      const tyre = [new THREE.CylinderGeometry(0.32, 0.32, 0.17, 20), rubber];
      const cap = [new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), chrome];
      const rim = [new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), lacquer];
      build.add(...tyre, x, 0.32, side * (width / 2 + 0.05), Math.PI / 2);
      build.add(...rim, x, 0.32, side * (width / 2 + 0.13), Math.PI / 2);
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
