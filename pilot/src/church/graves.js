/**
 * @file The graves around Borre church. Each stone and each light plot stands where it is seen in the aerial photo of
 * 18 May 1964, and `pipeline/churchyard.py` finds them. They stand in rows from north to south, and face east.
 *
 * Those around the church in Nykirke were found in the photo of the same day.
 *
 * What kinds of stones there were, and how many of each, is counted in Widerøe 128832 (24 June 1959), and the red
 * flowers are in the colour photo 115415 (20 July 1963). Which stone stood where is assumed. They carry no names.
 */
import { paint } from '../core/materials.js';
import { obstacles, sharedDummy } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { isPainterGrave } from './painter-stone.js';

/** How the stones are turned, in radians, so that the front looks east along the church. */
const GRAVE_ANGLE = Math.PI / 2 + 0.05;

/** Where the random numbers of the village go on after the graves, so that what is placed later does not move. */
const AFTER_THE_GRAVES = 214371890;

/**
 * A slab with the outline that is given, cut from the ground up.
 *
 * @param {number[][]} points - metres across and up
 * @param {number} depth - thickness in metres
 * @param {number} [round] - radius of an arch on top, with its middle at the last height
 */
function cutSlab(points, depth, round) {
  const outline = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)));
  if (round) outline.absarc(0, points[2][1], round, 0, Math.PI);
  const settings = { depth, bevelEnabled: false, curveSegments: 7 };
  return new THREE.ExtrudeGeometry(outline, settings).translate(0, 0, -depth / 2);
}

/** Half a cross or half a monument, mirrored so that the outline goes all the way around. */
const bothSides = (half) => [...half, ...half.map(([a, b]) => [-a, b]).reverse()];

/** The kinds of stones: shape one metre high, material, share of all, lowest and highest in metres, and how wide. */
const GRAVE_KINDS = [
  {
    // dark, with a round top
    shape: () =>
      cutSlab(
        [
          [-0.36, 0],
          [0.36, 0],
          [0.36, 0.68],
        ],
        0.17,
        0.36,
      ),
    ...{ look: ['#56585a', { roughness: 0.42 }], share: 0.36, high: [0.62, 1.05], wide: [0.8, 1.2] },
  },
  {
    // dark and square
    shape: () => new THREE.BoxGeometry(0.72, 1, 0.18).translate(0, 0.5, 0),
    ...{ look: ['#4d4f52', { roughness: 0.4 }], share: 0.24, high: [0.6, 1], wide: [0.8, 1.35] },
  },
  {
    // grey and rough
    shape: () =>
      cutSlab(
        bothSides([
          [0.36, 0],
          [0.33, 0.6],
          [0.24, 0.9],
          [0.08, 1],
        ]),
        0.2,
      ),
    ...{ look: ['#85837d', { kind: STONE.granite }], share: 0.15, high: [0.6, 1.15], wide: [0.8, 1.25] },
  },
  {
    // white
    shape: () => new THREE.BoxGeometry(0.6, 1, 0.14).translate(0, 0.5, 0),
    ...{ look: ['#dcd9cf', { kind: STONE.granite }], share: 0.1, high: [0.6, 1.05], wide: [0.8, 1.2] },
  },
  {
    // narrow, dark columns
    shape: () => {
      const column = new THREE.CylinderGeometry(0.15, 0.2, 1, 4).toNonIndexed();
      column.computeVertexNormals();
      return column.rotateY(Math.PI / 4).translate(0, 0.5, 0);
    },
    ...{ look: ['#595a5b', { roughness: 0.45 }], share: 0.09, high: [1.2, 1.9], wide: [0.9, 1.2] },
  },
  {
    // large monuments with a foot and a cornice
    shape: () =>
      cutSlab(
        bothSides([
          [0.44, 0],
          [0.44, 0.16],
          [0.32, 0.2],
          [0.32, 0.8],
          [0.44, 0.86],
          [0.3, 0.97],
          [0.05, 1],
        ]),
        0.3,
      ),
    ...{ look: ['#505155', { roughness: 0.42 }], share: 0.04, high: [1.2, 1.6], wide: [0.95, 1.15] },
  },
  {
    // white crosses
    shape: () =>
      cutSlab(
        bothSides([
          [0.07, 0],
          [0.07, 0.6],
          [0.28, 0.6],
          [0.28, 0.74],
          [0.07, 0.74],
          [0.07, 1],
        ]),
        0.12,
      ),
    ...{ look: ['#e6e3da', { kind: STONE.granite }], share: 0.02, high: [0.95, 1.4], wide: [1, 1.2] },
  },
];

/** Colours of the flowers: mostly red, as in the photo of 1963. */
const GRAVE_FLOWERS = ['#c23a35', '#c8483f', '#d9707c', '#b52f3c', '#e8e2d2', '#d9b23c'];

/** Numbers of its own for everything on the graves. */
const graveRandom = createRandom(1964);

/** A number between two others. */
const graveBetween = ([a, b]) => a + graveRandom() * (b - a);

/**
 * Sets up many copies of one shape.
 *
 * @param {THREE.BufferGeometry} shape - with its foot at the height 0
 * @param {THREE.Material} look - material
 * @param {Array[]} places - metres east and north, and metres above the ground
 * @param {function(Array)} set - turns and stretches the shared dummy for one place, and gives its colour or shade
 */
function setUp(shape, look, places, set) {
  const mesh = new THREE.InstancedMesh(shape, look, places.length);
  const tint = new THREE.Color();
  places.forEach((place, i) => {
    const [x, y, up = 0] = place;
    sharedDummy.position.set(x, groundHeight(x, y) + up, -y);
    tint.set('#ffffff');
    const colour = set(place);
    if (typeof colour == 'string') tint.set(colour).convertSRGBToLinear();
    else tint.setScalar(colour);
    sharedDummy.updateMatrix();
    mesh.setMatrixAt(i, sharedDummy.matrix);
    mesh.setColorAt(i, tint);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

/**
 * The stones, each kind as one mesh.
 *
 * @param {{stones: number[][], angle: number}} yard - where they stand, and the way they face
 */
function raiseStones({ stones, angle }) {
  const kinds = GRAVE_KINDS.map(() => []);
  for (const [x, y] of stones) {
    let chance = graveRandom();
    const kind = GRAVE_KINDS.findIndex(({ share }) => (chance -= share) < 0);
    if (isPainterGrave(x, y)) continue;
    kinds[Math.max(0, kind)].push([x, y, -0.06]);
    obstacles.push([x, y, angle, 0.36, 0.2]);
  }
  GRAVE_KINDS.forEach(({ shape, look, high, wide }, i) =>
    setUp(shape(), paint(...look), kinds[i], () => {
      const lean = () => (graveRandom() - 0.5) * 0.06;
      sharedDummy.rotation.set(lean(), angle + lean(), 0);
      sharedDummy.scale.set(graveBetween(wide), graveBetween(high), 1);
      return graveBetween([0.75, 1.2]);
    }),
  );
}

/**
 * The light plots: a low kerb of stone around gravel.
 *
 * @param {{plots: number[][]}} yard - middle, width and height of each
 */
function layPlots({ plots }) {
  const [kerbs, gravel] = [[], []];
  for (const [x, y, width, height] of plots) {
    gravel.push([x, y, -0.05, width, height]);
    for (const side of [-1, 1]) {
      kerbs.push([x, y + (side * height) / 2, -0.03, width + 0.12, 0]);
      kerbs.push([x + (side * width) / 2, y, -0.03, height, Math.PI / 2]);
    }
  }
  const block = new THREE.BoxGeometry(1, 0.3, 0.12);
  setUp(block, paint('#a7a59d', { kind: STONE.granite }), kerbs, ([, , , length, turn]) => {
    sharedDummy.rotation.set(0, turn, 0);
    sharedDummy.scale.set(length, 1, 1);
    return graveBetween([0.85, 1.1]);
  });
  setUp(new THREE.BoxGeometry(1, 0.2, 1), paint('#a39c8c', { kind: 4 }), gravel, ([, , , width, height]) => {
    sharedDummy.rotation.set(0, 0, 0);
    sharedDummy.scale.set(width, 1, height);
    return graveBetween([0.88, 1.08]);
  });
}

/**
 * Low plants with flowers in front of half of the stones.
 *
 * @param {{stones: number[][], angle: number}} yard - as above
 */
function plantGraves({ stones, angle }) {
  const [leaves, flowers] = [[], []];
  for (const [x, y] of stones) {
    if (graveRandom() > 0.5) continue;
    const [middle, colour] = [
      x + graveBetween([0.42, 0.6]),
      Math.floor(graveRandom() * GRAVE_FLOWERS.length),
    ];
    if (isPainterGrave(x, y)) continue;
    leaves.push([middle, y]);
    for (let i = 0; i < 6; i++)
      flowers.push([
        middle + graveBetween([-0.15, 0.15]),
        y + graveBetween([-0.3, 0.3]),
        graveBetween([0.13, 0.2]),
        GRAVE_FLOWERS[colour],
      ]);
  }
  const mound = new THREE.SphereGeometry(0.4, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  setUp(mound, paint('#55683a', { kind: 4 }), leaves, () => {
    sharedDummy.rotation.set(0, angle, 0);
    sharedDummy.scale.set(graveBetween([0.8, 1.1]), 0.36, graveBetween([0.5, 0.7]));
    return graveBetween([0.8, 1.2]);
  });
  setUp(new THREE.IcosahedronGeometry(0.05, 0), paint('#ffffff'), flowers, ([, , , colour]) => {
    sharedDummy.rotation.set(graveRandom() * 3, graveRandom() * 3, 0);
    sharedDummy.scale.setScalar(graveBetween([0.8, 1.4]));
    return colour;
  });
}

/**
 * Sets up the stones, the plots and the flowers of the churchyards in Borre and Nykirke.
 */
export function placeGraves() {
  const { nykirke, ...borre } = DATA.churchyard;
  for (const yard of [
    { ...borre, angle: GRAVE_ANGLE },
    { ...nykirke, angle: GRAVE_ANGLE },
  ]) {
    raiseStones(yard);
    layPlots(yard);
    plantGraves(yard);
  }
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
  state.randomSeed = AFTER_THE_GRAVES;
}
