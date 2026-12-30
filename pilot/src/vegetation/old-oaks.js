/**
 * @file The old oaks of Borre, Horten and Åsgårdstrand: those that the register of nature types tells of today, as
 * large as they were then. `data/old-oaks.json` has their places.
 */
import { SCENE } from '../core/helpers.js';
import { obstacles } from '../core/meshes.js';
import { addInSquares } from '../core/squares.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { growOldOak, OAK_WIDTH } from './old-oak-growth.js';
import { plantSimpleTrees } from './simple-trees.js';
import { TREE_TYPES } from './tree-types.js';

/** The shapes: thickness of the stem as a share of the width of the crown, and if the limbs are like a candelabra. */
const OAK_SHAPES = [
  ...[0.034, 0.048, 0.066, 0.088].flatMap((thickness) => [
    [thickness, false],
    [thickness, false],
  ]),
  [0.113, false],
  [0.0925, true],
];

/** How the oaks change with the distance: metres across a square, and from the visitor to where they become simple. */
const OAK_RANGE = { size: 120, near: 150 };

/** How far the stem goes down into the ground, in metres. */
const OAK_ROOT = 0.1;

/**
 * Which of the shapes an oak has.
 *
 * @param {Array} oak - as in the file
 */
function shapeOf([x, y, , crown, stem, , form]) {
  if (form == 'candelabra') return OAK_SHAPES.length - 1;
  const [own, other] = [stem / crown, Math.abs(Math.round(x + y)) % 2];
  let best = 0;
  OAK_SHAPES.slice(0, -1).forEach(([thickness], i) => {
    if (Math.abs(thickness - own) < Math.abs(OAK_SHAPES[best][0] - own)) best = i;
  });
  return OAK_SHAPES[best + 1][0] == OAK_SHAPES[best][0] ? best + other : best;
}

/**
 * Plants the old oaks.
 *
 * @param {Object} treeModels - geometries and materials per species
 * @param {Object} simpleTrees - simple tree models
 */
export function plantOldOaks(treeModels, simpleTrees) {
  const [{ barkMat, leafMat, depthMat }] = treeModels.oak;
  const [spot, tint, seed] = [new THREE.Object3D(), new THREE.Color(), state.randomSeed];
  const oaks = SCENE.oldOaks.map((oak) => {
    const [x, y, h, crown, stem] = oak;
    const f = 0.86 + ((((x * 31 + y * 17) % 10) + 10) % 10) / 45;
    obstacles.push([x, y, 0, stem / 2 + 0.2, stem / 2 + 0.2]);
    const z = groundHeight(x, y) - OAK_ROOT;
    return { n: 'oak', x, y, z, h, f, crown, w: crown / h / TREE_TYPES.oak.crownWidth, shape: shapeOf(oak) };
  });
  OAK_SHAPES.forEach(([thickness, isCandelabra], shape) => {
    const own = oaks.filter((oak) => oak.shape == shape);
    if (!own.length) return;
    const [wood, leaves] = growOldOak(thickness, 4100 + shape * 977, isCandelabra);
    const [stems, crowns] = [
      new THREE.InstancedMesh(wood, barkMat, own.length),
      new THREE.InstancedMesh(leaves, leafMat, own.length),
    ];
    own.forEach(({ x, y, z, h, f, crown }, i) => {
      spot.position.set(x, z, -y);
      spot.rotation.y = (x * 7 + y * 3) % (Math.PI * 2);
      spot.scale.set(crown / OAK_WIDTH, h, crown / OAK_WIDTH);
      spot.updateMatrix();
      for (const mesh of [stems, crowns]) mesh.setMatrixAt(i, spot.matrix);
      crowns.setColorAt(i, tint.setRGB(f * 1.02, f, f * 0.95));
    });
    crowns.customDepthMaterial = depthMat;
    for (const mesh of [stems, crowns]) {
      mesh.castShadow = mesh.receiveShadow = true;
      addInSquares(mesh, { size: OAK_RANGE.size, nearer: OAK_RANGE.near });
    }
  });
  state.randomSeed = seed;
  plantSimpleTrees(simpleTrees, oaks, { size: OAK_RANGE.size, farther: OAK_RANGE.near, castsFar: true });
}
