/**
 * @file The shelter at the halt Steinsnes, and the small yellow shed, the telephone and the poles at the crossing in
 * St. Halvards vei. All of it is drawn from the colour photos Widerøe took in 1960 (numbers 002480 and 002488), and the
 * roof of the shelter is in the aerial photo of May 1964. What the yellow shed was for is not known.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** Half the length and half the depth of the shelter, and the height of its front and its back, in metres. */
const SHELTER = { halfLength: 3.6, halfDepth: 1.45, front: 2.95, back: 2.4 };

/** The wide opening towards the track, narrower at the top: metres along the wall and up. */
const OPENING = [
  [-2.05, 0.14],
  [1.85, 0.14],
  [1.5, 2.3],
  [-1.7, 2.3],
];

/** Where the shelter and the shed stand, and the two poles with their heights, metres east and north. */
const HALT_THINGS = {
  shelter: [1226.3, 1962.2, 1.056],
  shed: [1219.6, 1926.6, 1.056],
  poles: [
    [1207.3, 1936.4, 7],
    [1221.4, 1930.2, 6.6],
  ],
};

/**
 * A flat plate with an outline, and with a hole in it if there is one.
 *
 * @param {number[][]} outline - the corners
 * @param {number} depth - how thick it is, in metres
 * @param {number[][]} [hole] - the corners of the hole
 */
function cutPlate(outline, depth, hole) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  if (hole) shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

/** The cream-coloured shelter, with a roof that rises towards the track and a bench along the back wall. */
function buildShelter() {
  const [x, y, angle] = HALT_THINGS.shelter;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const { halfLength, halfDepth, front, back } = SHELTER;
  const [smooth, boards] = [paint('#e0d3a8'), paint('#d8caa0', { kind: 1 })];
  const wall = [
    [-halfLength, -0.3],
    [halfLength, -0.3],
    [halfLength, front],
    [-halfLength, front],
  ];
  build.add(cutPlate(wall, 0.12, OPENING), smooth, 0, 0, halfDepth - 0.12);
  build.box(2 * halfLength, back + 0.3, 0.1, boards, 0, -0.3, -halfDepth + 0.05);
  const end = [
    [-halfDepth, -0.3],
    [halfDepth - 0.12, -0.3],
    [halfDepth - 0.12, front],
    [-halfDepth, back],
  ];
  for (const X of [-halfLength + 0.1, halfLength])
    build.add(cutPlate(end, 0.1), boards, X, 0, 0, 0, -Math.PI / 2);
  const slope = -Math.atan((front - back) / (2 * halfDepth));
  const middle = (front + back) / 2;
  build.box(2 * halfLength + 0.7, 0.2, 2 * halfDepth + 0.95, smooth, 0, middle + 0.02, 0.2, slope);
  build.box(
    2 * halfLength + 0.55,
    0.03,
    2 * halfDepth + 0.8,
    paint('#8f877b'),
    0,
    middle + 0.225,
    0.2,
    slope,
  );
  build.box(2 * halfLength - 0.1, 0.46, 2 * halfDepth - 0.1, paint('#b3ab9c'), 0, -0.3, 0);
  const bench = paint('#6b4f38', { kind: 1 });
  build.box(5.6, 0.05, 0.4, bench, 0, 0.52, -halfDepth + 0.36);
  build.box(5.6, 0.16, 0.04, bench, 0, 0.84, -halfDepth + 0.14);
  for (const X of [-2.6, 0, 2.6]) build.box(0.08, 0.42, 0.34, bench, X, 0.1, -halfDepth + 0.33);
  build.box(0.22, 0.2, 0.2, paint('#4f4d49'), -0.1, 2.44, halfDepth + 0.1); // the lamp above the opening
  build.finish();
  build.obstruct(0, -halfDepth + 0.25, halfLength, 0.3);
  for (const side of [-1, 1]) build.obstruct(side * (halfLength - 0.05), 0, 0.08, halfDepth);
  build.obstruct(-2.8, halfDepth - 0.06, 0.8, 0.08);
  build.obstruct(2.7, halfDepth - 0.06, 0.9, 0.08);
}

/** The small yellow shed by the crossing, with a grey roof that slopes and a little window towards the south-west. */
function buildShed() {
  const [x, y, angle] = HALT_THINGS.shed;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const [yellow, grey] = [paint('#cdbb82', { kind: 1 }), paint('#8d8f92')];
  const end = [
    [-0.95, -0.2],
    [0.95, -0.2],
    [0.95, 2.2],
    [-0.95, 1.9],
  ];
  build.add(cutPlate(end, 1.5), yellow, 0.75, 0, 0, 0, -Math.PI / 2);
  build.box(1.8, 0.05, 2.3, grey, 0, 2.1, 0, -Math.atan(0.3 / 1.9));
  build.window('g', -0.2, 1.05, 1.6, 0.5, -0.75, { columns: 1, sill: false });
  build.finish();
  build.obstruct(0, 0, 0.78, 0.98);
}

/** The telephone pole on each side of the crossing. A yellow box with a telephone hangs on the one in the south. */
function buildPoles() {
  const wood = paint('#4d3b30', { kind: 1 });
  HALT_THINGS.poles.forEach(([x, y, height], i) => {
    const build = createBuilder(x, y, groundHeight(x, y), HALT_THINGS.shed[2]);
    build.add(new THREE.CylinderGeometry(0.09, 0.13, height, 8), wood, 0, height / 2, 0);
    build.box(0.1, 0.1, 0.16, paint('#dedbd0'), 0, height - 0.25, 0.14);
    if (i) build.box(0.34, 0.5, 0.26, paint('#d8b96a'), 0, 1.25, 0.24);
    build.finish();
    obstacles.push([x, y, 0, 0.15, 0.15]);
  });
}

/** Builds everything that stands at the halt Steinsnes besides the platform and the gates. */
export function buildSteinsnesHalt() {
  buildShelter();
  buildShed();
  buildPoles();
}
