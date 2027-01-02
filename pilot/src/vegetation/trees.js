/**
 * @file Places the trees: the measured ones, and simple ones in the distance.
 */
import { SCENE, TAU, vec3 } from '../core/helpers.js';
import { foliageMaterial, paint } from '../core/materials.js';
import { buildGeometry, obstacles, sharedDummy } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { addInSquares } from '../core/squares.js';
import { isMobile } from '../core/stage.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';
import { barkTexture, foliageTextures } from './foliage.js';
import { DISTANT_STEM, plantSimpleTrees } from './simple-trees.js';
import { crownLight, growTree } from './tree-growth.js';
import { TREE_TYPES } from './tree-types.js';
import { treeVariety } from './tree-varieties.js';

/** Layer in the photographed surfaces and strength of the furrows, where it is not the bark of a broadleaf. */
const BARK = { birch: [8, 0.3], spruce: [9, 0.8], conifer: [9, 1], pine: [9, 1], copperBeech: [8, 0.4] };

/** Metres from the visitor where the measured trees change between their full shape and a simple one. */
const FULL_SHAPE = 330;

/** The measured trees as simple ones, for `plantSimpleTrees`. */
const measuredAfar = [];

/**
 * Plants the trees that were measured in the photos.
 *
 * @param {Object} treeModels - geometries and materials per species
 */
export function plantMeasuredTrees(treeModels) {
  const measured = SCENE.trees.map((tree) => [treeVariety(tree), ...tree.slice(1)]);
  for (const n in TREE_TYPES) {
    if (TREE_TYPES[n].simple) continue;
    const T = TREE_TYPES[n],
      all = measured.filter((q) => q[0] == n),
      [lt, mat] = foliageTextures(T),
      lm = foliageMaterial(
        { map: lt, alphaMap: mat, alphaTest: 0.32, alphaToCoverage: true, side: 2, vertexColors: true },
        { sway: 2, translucent: 1, cards: 1 },
      ),
      barrierMat = patchMaterial(
        new THREE.MeshStandardMaterial({
          map: barkTexture(T.barkColour, n == 'birch'),
          roughness: 1,
          envMapIntensity: 0.2,
        }),
        { sway: 1, bark: BARK[n] ?? [8, 1] },
      ),
      depthMat = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        alphaMap: mat,
        alphaTest: 0.4,
      }),
      tint = new THREE.Color();
    for (let v = 0; v < 2; v++) {
      const l = all.filter((q, i) => i % 2 == v);
      if (!l.length && !T.isVariety) continue;
      const seed = state.randomSeed;
      const [sg, lg] = growTree(T, 1000 + v * 7919 + T.seed * 31);
      if (T.isVariety) state.randomSeed = seed;
      (treeModels[n] = treeModels[n] || [])[v] = {
        stemGeometry: sg,
        leafGeometry: lg,
        barkMat: barrierMat,
        leafMat: lm,
        depthMat,
      };
      if (!l.length) continue;
      const a = new THREE.InstancedMesh(sg, barrierMat, l.length),
        b = new THREE.InstancedMesh(lg, lm, l.length);
      l.forEach(([, x, y, h, crown], i) => {
        const w = crown ? crown / (h * T.crownWidth) : 1 + ((x * 13 + y * 7) % 10) / 45;
        sharedDummy.position.set(x, groundHeight(x, y) - 0.12, -y);
        sharedDummy.rotation.set(0, (x * 7 + y * 3) % TAU, 0);
        sharedDummy.scale.set(h * w, h, h * w);
        sharedDummy.updateMatrix();
        a.setMatrixAt(i, sharedDummy.matrix);
        b.setMatrixAt(i, sharedDummy.matrix);
        const g = 0.88 + ((((x * 31 + y * 17) % 10) + 10) % 10) / 42;
        measuredAfar.push({ n, x, y, z: groundHeight(x, y) - 0.12, h, w, f: g });
        b.setColorAt(i, tint.setRGB(g * 1.02, g, g * 0.95));
        obstacles.push([x, y, 0, 0.35, 0.35]);
      });
      b.customDepthMaterial = depthMat;
      for (const o of [a, b]) {
        o.castShadow = o.receiveShadow = true;
        addInSquares(o, { nearer: FULL_SHAPE });
      }
    }
  }
}

/**
 * Plants simple trees in the distance, and simple copies of the measured trees for those who see them from afar.
 *
 * @param {Object} simpleTrees - simple tree models
 */
export function plantDistantForest(simpleTrees) {
  SCENE.distantTrees.forEach((q) => q.push(random() < 0.45));
  for (const b of [true, false]) {
    const T = TREE_TYPES[b ? 'spruce' : 'broadleaf'],
      [lt, mat] = foliageTextures(T),
      l = SCENE.distantTrees.filter((q) => q[3] == b);
    state.randomSeed = 55;
    const positions = [],
      uvs = [],
      N = [],
      colours = [];
    for (let i = 0; i < (isMobile ? 34 : 60); i++) {
      const h = random(),
        a = random() * TAU,
        ra = b
          ? 0.23 * (1 - h) * randomBetween(0.5, 1)
          : 0.4 * Math.sin(Math.acos(2 * h - 1)) * randomBetween(0.6, 1),
        q = vec3(Math.cos(a) * ra, b ? 0.06 + h * 0.92 : 0.25 + h * 0.7, Math.sin(a) * ra),
        g = b ? 0.24 * (1.15 - h) : 0.32,
        nn = vec3(q.x * 2, q.y - 0.45, q.z * 2).normalize(),
        e = vec3(randomBetween(-1, 1), randomBetween(-0.3, 1), randomBetween(-1, 1)).normalize(),
        s = e.clone().cross(nn).normalize(),
        light = b ? crownLight(q.x * 4, 0.5, q.z * 4) : crownLight(q.x / 0.4, (q.y - 0.6) / 0.35, q.z / 0.4);
      for (const [u, v] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]) {
        positions.push(
          q.x + (s.x * u + e.x * v) * g,
          q.y + (s.y * u + e.y * v) * g,
          q.z + (s.z * u + e.z * v) * g,
        );
        uvs.push(u + 0.5, v + 0.5);
        N.push(nn.x, nn.y + 0.2, nn.z);
        colours.push(...light);
      }
    }
    const geometry = buildGeometry(positions, uvs);
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    const fm = foliageMaterial(
      { map: lt, alphaMap: mat, alphaTest: 0.25, side: 2, vertexColors: true },
      { translucent: 1 },
    );
    simpleTrees[b ? 'spruce' : 'broadleaf'] = [geometry, fm];
    const instances = new THREE.InstancedMesh(geometry, fm, l.length),
      stems = new THREE.InstancedMesh(DISTANT_STEM, paint('#4a4037'), l.length);
    l.forEach(([x, y, h], i) => {
      sharedDummy.position.set(x, groundHeight(x, y) - 0.5, -y);
      sharedDummy.rotation.set(0, x, 0);
      sharedDummy.scale.set(h, h * (b ? 1.15 : 0.95), h);
      sharedDummy.updateMatrix();
      instances.setMatrixAt(i, sharedDummy.matrix);
      stems.setMatrixAt(i, sharedDummy.matrix);
    });
    addInSquares(instances, { castsFar: true, size: 400 });
    addInSquares(stems, { size: 400 });
  }
  plantSimpleTrees(simpleTrees, measuredAfar, { farther: FULL_SHAPE, castsFar: true });
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
}
