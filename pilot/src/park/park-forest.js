/**
 * @file The forest in the park, around the lake and on the way to Skoppum. Only the nearest trees get their full shape.
 */
import { SCENE, TAU } from '../core/helpers.js';
import { linearColour, paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { isMobile, scene } from '../core/stage.js';
import { groundHeight, sampleGrid } from '../core/terrain.js';
import { TREE_TYPES, treeVariety } from '../vegetation/tree-types.js';
import { DISTANT_STEM } from '../vegetation/trees.js';
import { parkDummy, parkTint } from './park-helpers.js';

/** The leaves of a kind of tree, in linear light. */
const leafTone = ({ leafColours }) => linearColour(leafColours[1]);

/** How a simple tree differs from the simple spruce or broadleaf that it is drawn as: the colour and the width. */
const SIMPLE_LOOKS = Object.fromEntries(
  Object.entries(TREE_TYPES).map(([name, type]) => {
    const drawnAs = TREE_TYPES[name == 'spruce' || name == 'conifer' ? 'spruce' : 'broadleaf'];
    const [own, model] = [leafTone(type), leafTone(drawnAs)];
    const tone = new THREE.Color(own.r / model.r, own.g / model.g, own.b / model.b);
    return [name, { tone, wide: type.crownWidth / drawnAs.crownWidth }];
  }),
);

/** Trees farther away than this are behind other trees and hills, in metres. */
const OUT_OF_VIEW = 1300;

/** The woods of Bastøy are seen across the fjord. From afar one of so many trees is enough, when it is wider. */
const ONE_OF = 3;

/** How much wider the trees of Bastøy are from afar. */
const WIDER_AFAR = 1.6;

/** West edge of the trees of Bastøy, in metres. */
const [ISLAND_WEST] = DATA['bastoy-land'].area;

/** Redistributes the park trees around a point. Set when the forest is planted. */
export let updateParkForest = null;

/**
 * The forest: 1747 trees in the park found in the 1954 map, and those along Sandeveien and the railway found in the
 * photo from 1964. The nearest ones get their full shape, and the rest are simple. Trees far away are left out when the
 * visitor is on the ground. The list is redistributed when the visitor moves.
 *
 * @param {Object} treeModels - geometries and materials per species
 * @param {Object} simpleTrees - simple tree models
 */
export function plantParkForest(treeModels, simpleTrees) {
  const T = [...SCENE.parkTrees, ...SCENE.westTrees].map(([kind, x, y, h], i) => ({
    isSeenAfar: x > ISLAND_WEST && h > 6 && i % ONE_OF == 0,
    n: treeVariety([kind, x, y, h]),
    x,
    y,
    h,
    z: groundHeight(x, y) - 0.12,
    v: Math.abs(Math.round(x * 3 + y * 7)) % 2,
    f: 0.84 + ((((x * 31 + y * 17) % 10) + 10) % 10) / 38,
    w: 1 + ((x * 13 + y * 7) % 10) / 45,
  }));
  for (const t of T) obstacles.push([t.x, t.y, 0, 0.38, 0.38]);
  const G = {},
    NEAR_LIMIT = isMobile ? 24 : 70,
    mk = (g, m, n, sk) => {
      const o = new THREE.InstancedMesh(g, m, n);
      o.castShadow = o.receiveShadow = sk;
      o.frustumCulled = false;
      o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
      o.count = 0;
      scene.add(o);
      return o;
    };
  for (const n of [
    'broadleaf',
    'linden',
    'ash',
    'oak',
    'rowan',
    'apple',
    'appleInBloom',
    'spruce',
    'birch',
    'conifer',
  ])
    for (const v of [0, 1]) {
      const b = treeModels[n] && (treeModels[n][v] || treeModels[n][0]);
      if (!b) continue;
      const q = mk(b.stemGeometry, b.barkMat, NEAR_LIMIT, true),
        l = mk(b.leafGeometry, b.leafMat, NEAR_LIMIT, true);
      l.customDepthMaterial = b.depthMat;
      G[n + v] = [q, l];
    }
  const E = [mk(...simpleTrees.spruce, T.length, false), mk(...simpleTrees.broadleaf, T.length, false)],
    st = mk(DISTANT_STEM, paint('#4a4037'), T.length, false);
  let ax = 1e9,
    ay = 0,
    wasAbove = false;
  updateParkForest = (x, y, fromAbove) => {
    if (Math.hypot(x - ax, y - ay) < 7 && wasAbove == fromAbove) return;
    ax = x;
    ay = y;
    wasAbove = fromAbove;
    const k = {},
      e = [0, 0],
      R2 = isMobile ? 38 : 72;
    let s = 0;
    for (const t of T) t.d = Math.hypot(t.x - x, t.y - y);
    const shown = fromAbove ? T.slice() : T.filter((t) => t.d < OUT_OF_VIEW || t.isSeenAfar);
    for (const t of shown.sort((a, b) => a.d - b.d)) {
      const g = G[t.n + t.v],
        i = g ? k[t.n + t.v] || 0 : NEAR_LIMIT;
      parkDummy.position.set(t.x, t.z, -t.y);
      parkDummy.rotation.set(0, (t.x * 7 + t.y * 3) % TAU, 0);
      parkDummy.scale.set(t.h * t.w, t.h, t.h * t.w);
      parkDummy.updateMatrix();
      parkTint.setRGB(t.f * 1.02, t.f, t.f * 0.95);
      if (t.d < R2 && i < NEAR_LIMIT) {
        for (const o of g) o.setMatrixAt(i, parkDummy.matrix);
        g[1].setColorAt(i, parkTint);
        k[t.n + t.v] = i + 1;
      } else {
        const b = t.n == 'spruce' || t.n == 'conifer' ? 0 : 1;
        const { tone, wide: slim } = SIMPLE_LOOKS[t.n];
        const wide = t.d < OUT_OF_VIEW ? slim : slim * WIDER_AFAR;
        parkTint.multiply(tone);
        parkDummy.scale.x *= wide;
        parkDummy.scale.z *= wide;
        parkDummy.updateMatrix();
        E[b].setMatrixAt(e[b], parkDummy.matrix);
        E[b].setColorAt(e[b]++, parkTint);
        st.setMatrixAt(s++, parkDummy.matrix);
      }
    }
    for (const n in G) {
      for (const o of G[n]) {
        o.count = k[n] || 0;
        o.instanceMatrix.needsUpdate = true;
      }
      if (G[n][1].instanceColor) G[n][1].instanceColor.needsUpdate = true;
    }
    E.forEach((o, i) => {
      o.count = e[i];
      o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true;
    });
    st.count = s;
    st.instanceMatrix.needsUpdate = true;
  };
}

/**
 * The forest around lake Borrevannet is only shown when the place is seen from above.
 *
 * @param {Object} simpleTrees - simple tree models
 */
export function plantLakeForest(simpleTrees) {
  const o2 = [0, 1].map((b) => {
    const l = SCENE.wideTrees.filter((q) => q[3] == b),
      o = new THREE.InstancedMesh(...simpleTrees[b ? 'spruce' : 'broadleaf'], l.length);
    l.forEach(([x, y, h], i) => {
      parkDummy.position.set(x, sampleGrid(SCENE.wideTerrain, x, y) - 3, -y);
      parkDummy.rotation.set(0, x, 0);
      parkDummy.scale.set(h * 1.5, h * 1.15, h * 1.5);
      parkDummy.updateMatrix();
      o.setMatrixAt(i, parkDummy.matrix);
    });
    o.frustumCulled = false;
    o.visible = false;
    scene.add(o);
    return o;
  });
  const f = updateParkForest;
  updateParkForest = (x, y, fromAbove) => {
    for (const o of o2) o.visible = fromAbove;
    f(x, y, fromAbove);
  };
}
