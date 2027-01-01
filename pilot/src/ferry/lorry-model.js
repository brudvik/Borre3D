/**
 * @file A lorry from the 1950s with a bonnet and a platform: boards and a tarpaulin, or a load of crates.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint } from '../core/materials.js';
import { mergeGeometries } from '../core/meshes.js';
import { roundEdges } from '../core/round-edges.js';
import { buildCar, headlights } from '../outdoors/car-model.js';

/** Paint that each vehicle gets its own colour of. */
export const TINTED = '#ffffff';

/** Half the length and half the width of the vehicles, in metres, and where their axles are. */
export const VEHICLE_SIZE = {
  car: { half: 2.2, side: 0.9, axles: [1.3, -1.25] },
  boot: { half: 2.2, side: 0.9, axles: [1.3, -1.25] },
  van: { half: 2.2, side: 0.95, axles: [1.3, -1.25] },
  lorry: { half: 3.65, side: 1.15, axles: [2.35, -1.75] },
  crates: { half: 3.65, side: 1.15, axles: [2.35, -1.75] },
};

/**
 * A side view with soft edges, as wide as given.
 *
 * @param {Object} build - from createBuilder
 * @param {number[][]} outline - points of the side view
 * @param {number} width - width in metres
 * @param {THREE.Material} material - paint
 */
export function pressSheet(build, outline, width, material) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const edges = { bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.06, bevelSegments: 3 };
  const depth = width - 0.2;
  build.add(roundEdges(new THREE.ExtrudeGeometry(shape, { depth, ...edges })), material, 0, 0, -depth / 2);
}

/**
 * Puts an oval tank on the platform of a lorry, with a walkway and lids on top.
 *
 * @param {Object} build - from createBuilder
 * @param {string} colour - CSS colour of the tank
 */
function loadTank(build, colour) {
  const enamel = paint(colour, { roughness: 0.35 });
  const barrel = new THREE.CylinderGeometry(0.72, 0.72, 3.7, 24).rotateZ(Math.PI / 2).scale(1, 0.86, 1.36);
  build.add(barrel, enamel, -1.6, 1.72, 0);
  build.box(3.3, 0.06, 0.5, paint('#55585a'), -1.6, 2.32, 0);
  for (const X of [-2.7, -1.6, -0.5])
    build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14), enamel, X, 2.42, 0);
}

/**
 * Builds a lorry. The front points along x, and it stands on the ground at 0.
 *
 * @param {Object} build - from createBuilder
 * @param {string} load - `crates`, `canvas` for a tarpaulin, `open` for none, or the CSS colour of a tank
 * @param {string} [colour] - CSS colour of the cab
 */
export function buildLorry(build, load, colour = TINTED) {
  const lacquer = paint(colour, { roughness: 0.34, envMapIntensity: 0.8 });
  const glass = paint('#2b363b', { roughness: 0.12, metalness: 0.3, envMapIntensity: 1 });
  const chrome = paint('#c9c8c2', { roughness: 0.25, metalness: 0.7, envMapIntensity: 1 });
  const rubber = paint('#1d1c1b');
  const under = paint('#171615');
  const boards = paint('#7a5a3a');
  const bonnet = [
    [2.0, 0.75],
    [2.0, 1.5],
    [2.9, 1.44],
    [3.4, 1.28],
    [3.56, 1.0],
    [3.56, 0.7],
  ];
  const cab = [
    [0.55, 0.75],
    [0.55, 2.1],
    [0.7, 2.24],
    [1.7, 2.2],
    [1.86, 2.08],
    [2.14, 1.42],
    [2.14, 0.75],
  ];
  pressSheet(build, bonnet, 1.12, lacquer);
  pressSheet(build, cab, 1.86, lacquer);
  // panes of the doors, the windscreen in two parts, and the one behind
  for (const side of [-1, 1]) {
    build.box(0.85, 0.5, 0.03, glass, 1.25, 1.5, side * 0.94);
    build.box(0.03, 0.56, 0.78, glass, 2.07, 1.5, side * 0.42, 0, 0, 0.4);
    build.box(0.16, 0.025, 0.05, chrome, 0.82, 1.3, side * 0.96);
    build.box(0.5, 0.06, 0.24, under, 1.2, 0.55, side * 0.95);
  }
  build.box(0.03, 0.34, 0.9, glass, 0.53, 1.6, 0);
  for (let i = 0; i < 6; i++) build.box(0.03, 0.03, 0.7, chrome, 3.68, 0.78 + i * 0.085, 0);
  build.box(0.12, 0.2, 2.06, lacquer, 3.72, 0.42, 0);
  build.box(6.9, 0.2, 0.75, under, 0.1, 0.5, 0);
  // the platform with its boards
  build.box(4.1, 0.12, 2.16, boards, -1.6, 0.98, 0);
  for (const side of [-1, 1]) build.box(4.1, 0.48, 0.05, boards, -1.6, 1.1, side * 1.07);
  for (const X of [-3.63, 0.43]) build.box(0.05, 0.48, 2.16, boards, X, 1.1, 0);
  if (load == 'crates') {
    const crate = paint('#a88756');
    for (let i = 0; i < 24; i++) {
      const [X, up, Z] = [i % 4, Math.floor(i / 12), Math.floor(i / 4) % 3];
      if (i == 23 || i == 14) continue;
      build.box(0.86, 0.6, 0.62, crate, -3 + X * 0.93, 1.1 + up * 0.62, (Z - 1) * 0.67);
    }
  } else if (load.startsWith('#')) loadTank(build, load);
  else if (load == 'canvas') {
    const canvas = paint('#6c7056');
    pressSheet(
      build,
      [
        [-3.55, 1.5],
        [-3.55, 2.5],
        [-3.3, 2.72],
        [0.05, 2.72],
        [0.3, 2.5],
        [0.3, 1.5],
      ],
      2.12,
      canvas,
    );
  }
  const wheel = (X, Z, wide) => {
    build.add(new THREE.CylinderGeometry(0.46, 0.46, wide, 20), rubber, X, 0.46, Z, Math.PI / 2);
    build.add(new THREE.CylinderGeometry(0.24, 0.24, wide + 0.03, 16), lacquer, X, 0.46, Z, Math.PI / 2);
  };
  for (const side of [-1, 1]) {
    wheel(2.35, side * 0.9, 0.24);
    wheel(-1.75, side * 0.84, 0.48);
    const wing = new THREE.CylinderGeometry(0.6, 0.6, 0.36, 20, 1, false, Math.PI / 2, Math.PI);
    build.add(wing, lacquer, 2.35, 0.5, side * 0.88, Math.PI / 2);
    build.add(
      new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16),
      headlights,
      3.5,
      1.02,
      side * 0.68,
      0,
      0,
      Math.PI / 2,
    );
    build.box(0.04, 0.12, 0.1, paint('#7a1f1a', { roughness: 0.3 }), -3.68, 0.86, side * 0.8);
  }
}

/** What each kind of vehicle is drawn as. */
const SHAPES = {
  // the last figure of the colour decides the shape of the car
  car: (build) => buildCar('car', '#fffffe', null, build),
  boot: (build) => buildCar('car', TINTED, null, build),
  van: (build) => buildCar('van', TINTED, null, build),
  lorry: (build) => buildLorry(build, 'canvas'),
  crates: (build) => buildLorry(build, 'crates'),
};

/**
 * Gives a geometry one colour.
 *
 * @param {THREE.BufferGeometry} geometry - geometry
 * @param {THREE.Color} colour - in linear light
 */
function colourVertices(geometry, colour) {
  const { count } = geometry.attributes.position;
  const values = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colour.toArray(values, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(values, 3));
  return geometry;
}

/**
 * The shape of a vehicle in four parts, so that many can be drawn at once.
 *
 * @param {string} type - from SHAPES
 * @returns {Object} the geometries `tinted`, `shiny`, `dull` and `lamps`
 */
export function vehicleShape(type) {
  const parts = new Map();
  SHAPES[type](createBuilder(0, 0, 0, 0, parts));
  const groups = { tinted: [], shiny: [], dull: [], lamps: [] };
  const white = linearColour('#fffff0').r;
  for (const [material, pieces] of parts) {
    const { color, roughness } = material;
    const isTinted = Math.min(color.r, color.g, color.b) >= white - 0.02;
    const name = material == headlights ? 'lamps' : isTinted ? 'tinted' : roughness < 0.4 ? 'shiny' : 'dull';
    groups[name].push(
      ...pieces.map((piece) => colourVertices(piece, isTinted ? new THREE.Color(1, 1, 1) : color)),
    );
  }
  return Object.fromEntries(Object.entries(groups).map(([name, pieces]) => [name, mergeWithColours(pieces)]));
}

/**
 * Joins geometries and keeps their colours.
 *
 * @param {THREE.BufferGeometry[]} pieces - not indexed
 */
function mergeWithColours(pieces) {
  const merged = mergeGeometries(pieces);
  const colours = pieces.flatMap((piece) => [...piece.attributes.color.array]);
  merged.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  return merged;
}
