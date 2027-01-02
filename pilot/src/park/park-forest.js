/**
 * @file The forest in the park, around the lake and on the way to Skoppum. Only the nearest trees get their full shape.
 */
import { registerBox } from '../core/building-parts.js';
import { SCENE, TAU } from '../core/helpers.js';
import { obstacles } from '../core/meshes.js';
import { isMobile, scene } from '../core/stage.js';
import { switchThings } from '../core/still-things.js';
import { groundHeight, sampleGrid } from '../core/terrain.js';
import { plantSimpleTrees } from '../vegetation/simple-trees.js';
import { treeVariety } from '../vegetation/tree-varieties.js';

/** Trees farther away than this are behind other trees and hills, in metres. */
const OUT_OF_VIEW = 1300;

/** From afar, as across the fjord or from the air, one of so many trees is enough, when it is wider. */
const ONE_OF = 3;

/** How much wider the trees are from afar. */
const WIDER_AFAR = 1.6;

/** West edge of the trees of Bastøy, in metres. Those are seen from afar by people on the ground, too. */
const [ISLAND_WEST] = DATA['bastoy-land'].area;

/** The kinds of trees in the forest that have a full shape. */
const FULL_KINDS = [
  ...['broadleaf', 'linden', 'ash', 'oak', 'rowan', 'apple', 'appleInBloom'],
  ...['spruce', 'birch', 'conifer', 'pine', 'streetTree'],
];

/** How many trees of each kind and shape can have their full shape at the same time. */
const NEAR_LIMIT = isMobile ? 24 : 70;

/** Metres from the visitor to the trees with their full shape. */
const FULL_REACH = isMobile ? 38 : 72;

/** Metres the visitor moves before the nearest trees are found again. */
const FOREST_STEP = 7;

/** Matrix of a tree that is not to be seen where it is drawn in a simple way. */
const HIDDEN_TREE = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * Does a tree from the map stand in the toilets? The map is from 1954, and a few metres off.
 *
 * @param {Array} tree - kind, metres east and north, and height
 */
function isInToilets([, treeX, treeY]) {
  const [x, y, angle, length, width] = registerBox('park_do'),
    [cos, sin, dx, dy] = [Math.cos(angle), Math.sin(angle), treeX - x, treeY - y];
  return Math.abs(dx * cos + dy * sin) < length / 2 + 1 && Math.abs(dy * cos - dx * sin) < width / 2 + 1;
}

/** Helpers for the places and the colours. */
const [parkDummy, parkTint] = [new THREE.Object3D(), new THREE.Color()];

/** Brings the nearest trees around a point to their full shape. Set when the forest is planted. */
export let updateParkForest = null;

/**
 * Meshes for the trees with their full shape, by kind and variety: the stems and the leaves.
 *
 * @param {Object} treeModels - geometries and materials per species
 */
function makeFullTrees(treeModels) {
  const full = {};
  const make = (geometry, material) => {
    const mesh = new THREE.InstancedMesh(geometry, material, NEAR_LIMIT);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  };
  for (const kind of FULL_KINDS)
    for (const variety of [0, 1]) {
      const model = treeModels[kind] && (treeModels[kind][variety] || treeModels[kind][0]);
      if (!model) continue;
      const stems = make(model.stemGeometry, model.barkMat);
      const leaves = make(model.leafGeometry, model.leafMat);
      leaves.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NEAR_LIMIT * 3).fill(1), 3);
      leaves.customDepthMaterial = model.depthMat;
      full[kind + variety] = [stems, leaves];
    }
  return full;
}

/**
 * The forest: 1747 trees in the park found in the 1954 map, and those along Sandeveien and the railway found in the
 * photo from 1964. All of them stand as simple trees, in squares. When the visitor comes near, the full shape of a tree
 * takes the place of the simple one. Trees far away are left out when the visitor is on the ground.
 *
 * @param {Object} treeModels - geometries and materials per species
 * @param {Object} simpleTrees - simple tree models
 */
export function plantParkForest(treeModels, simpleTrees) {
  const inPark = SCENE.parkTrees.filter((tree) => !isInToilets(tree));
  const trees = [...inPark, ...SCENE.westTrees].map(([kind, x, y, h]) => ({
    n: treeVariety([kind, x, y, h]),
    x,
    y,
    h,
    z: groundHeight(x, y) - 0.12,
    v: Math.abs(Math.round(x * 3 + y * 7)) % 2,
    f: 0.84 + ((((x * 31 + y * 17) % 10) + 10) % 10) / 38,
    w: 1 + ((x * 13 + y * 7) % 10) / 45,
  }));
  for (const { x, y } of trees) obstacles.push([x, y, 0, 0.38, 0.38]);
  const full = makeFullTrees(treeModels);
  const { spots } = plantSimpleTrees(simpleTrees, trees, { nearer: OUT_OF_VIEW });
  const afar = trees.filter((_, i) => i % ONE_OF == 0);
  const range = { farther: OUT_OF_VIEW, wider: WIDER_AFAR, size: 520 };
  const [island, mainland] = [true, false].map((isIsland) =>
    afar.filter(({ x }) => x > ISLAND_WEST == isIsland),
  );
  plantSimpleTrees(simpleTrees, island, range);
  const { squares: fromTheAir } = plantSimpleTrees(simpleTrees, mainland, range);

  /** The simple trees that are hidden now: the mesh, the number in it, and the matrix to put back. */
  let hidden = [];
  let [lastX, lastY, wasAbove] = [1e9, 0, null];

  /** Hides a simple tree, or puts it back. */
  const setSimple = (mesh, at, matrix) => {
    mesh.setMatrixAt(at, matrix);
    mesh.instanceMatrix.needsUpdate = true;
  };

  updateParkForest = (x, y, fromAbove) => {
    if (wasAbove != fromAbove) switchThings(fromTheAir, fromAbove);
    wasAbove = fromAbove;
    if (Math.hypot(x - lastX, y - lastY) < FOREST_STEP) return;
    [lastX, lastY] = [x, y];
    for (const spot of hidden) setSimple(...spot);
    hidden = [];
    const counts = {};
    const near = trees.flatMap((tree, i) => {
      const away = Math.hypot(tree.x - x, tree.y - y);
      return away < FULL_REACH ? [[away, tree, i]] : [];
    });
    for (const [, tree, i] of near.sort(([a], [b]) => a - b)) {
      const kind = tree.n + tree.v;
      const at = counts[kind] ?? 0;
      if (!full[kind] || at >= NEAR_LIMIT) continue;
      counts[kind] = at + 1;
      parkDummy.position.set(tree.x, tree.z, -tree.y);
      parkDummy.rotation.y = (tree.x * 7 + tree.y * 3) % TAU;
      parkDummy.scale.set(tree.h * tree.w, tree.h, tree.h * tree.w);
      parkDummy.updateMatrix();
      for (const mesh of full[kind]) mesh.setMatrixAt(at, parkDummy.matrix);
      full[kind][1].setColorAt(at, parkTint.setRGB(tree.f * 1.02, tree.f, tree.f * 0.95));
      for (const [mesh, number] of spots[i]) {
        const matrix = new THREE.Matrix4();
        mesh.getMatrixAt(number, matrix);
        hidden.push([mesh, number, matrix]);
        setSimple(mesh, number, HIDDEN_TREE);
      }
    }
    for (const kind in full)
      for (const mesh of full[kind]) {
        mesh.count = counts[kind] ?? 0;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
  };
}

/**
 * The forest around lake Borrevannet is only shown when the place is seen from above.
 *
 * @param {Object} simpleTrees - simple tree models
 */
export function plantLakeForest(simpleTrees) {
  const trees = SCENE.wideTrees.map(([x, y, h, isSpruce]) => ({
    ...{ n: isSpruce == 1 ? 'spruce' : 'broadleaf', x, y, h: h * 1.15, w: 1.5 / 1.15, f: 1 },
    z: sampleGrid(SCENE.wideTerrain, x, y) - 3,
  }));
  const { squares } = plantSimpleTrees(simpleTrees, trees, { size: 780 });
  const updateForest = updateParkForest;
  let wasShown = null;
  updateParkForest = (x, y, fromAbove) => {
    if (wasShown != fromAbove) switchThings(squares, fromAbove);
    wasShown = fromAbove;
    updateForest(x, y, fromAbove);
  };
}
