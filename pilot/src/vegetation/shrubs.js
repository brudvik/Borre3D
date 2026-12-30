/**
 * @file Bushes, fruit trees and small trees.
 */
import { SCENE, TAU, vec3 } from '../core/helpers.js';
import { foliageMaterial, linearColour, standardMaterial } from '../core/materials.js';
import { buildGeometry, obstacles, sharedDummy } from '../core/meshes.js';
import { createRandom, randomBetween } from '../core/random.js';
import { addInSquares } from '../core/squares.js';
import { isMobile } from '../core/stage.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { foliageTextures } from './foliage.js';
import { crownLight } from './tree-growth.js';
import { TREE_TYPES } from './tree-types.js';

/** Metres from the visitor where bushes are too small to be seen. */
const SHRUB_SIGHT = isMobile ? 450 : 900;

/**
 * Bushes, fruit trees and small trees: position and height were found in the aerial photos
 * (pipeline/), the shape is simple.
 */
export function plantShrubs() {
  for (const n of ['bush', 'whiteBush', 'fruit', 'blossom', 'broadleaf']) {
    const T = TREE_TYPES[n],
      [lt, mat] = foliageTextures(T),
      all = [...SCENE.bushes, ...DATA.verges.bushes].filter((q) => q[0] == n),
      hasTrunk = !/bush/i.test(n),
      lm = foliageMaterial(
        { map: lt, alphaMap: mat, alphaTest: 0.3, alphaToCoverage: true, side: 2, vertexColors: true },
        { sway: 2, translucent: 1, cards: 1 },
      ),
      depthMat = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        alphaMap: mat,
        alphaTest: 0.4,
      }),
      barrierMat = standardMaterial({ color: linearColour(T.barkColour), kind: 0 }),
      tint = new THREE.Color();
    for (let v = 0; v < 3; v++) {
      const l = all.filter((q, i) => i % 3 == v);
      if (!l.length) continue;
      state.randomSeed = 300 + v * 771 + T.seed * 37;
      const positions2 = [],
        uvs = [],
        N = [],
        positions = [],
        nn = [],
        colours = [],
        box = T.crownWidth * 0.5,
        b0 = hasTrunk ? 0.24 : 0.03,
        K = isMobile ? 22 : n == 'fruit' ? 34 : 42,
        more = isMobile || n == 'fruit' ? 0 : 70,
        own = createRandom(4100 + v * 57 + T.seed);
      for (let i = 0; i < K + more; i++) {
        // the extra tufts have numbers of their own, so that everything planted later stays where it is
        const between = i < K ? randomBetween : (low, high) => low + (high - low) * own(),
          h = i < K ? (i + 0.5) / K : (i - K + 0.5) / more,
          a = i * 2.4 + between(-0.4, 0.4),
          ra =
            Math.sin(Math.acos(Math.max(-1, Math.min(1, 2 * h - 1)))) *
            between(0.45, i < K ? 0.88 : 0.97) *
            (1 + 0.16 * Math.sin(a * 2 + v)),
          q = vec3(
            Math.cos(a) * ra * box,
            b0 + (0.93 - b0) * (hasTrunk ? h : h * 0.94),
            Math.sin(a) * ra * box,
          ),
          g = (hasTrunk ? 0.33 : 0.42) * (more ? 0.72 : 1) * between(0.8, 1.2),
          o = vec3(q.x * 2, q.y - 0.4, q.z * 2).normalize(),
          e = vec3(between(-1, 1), between(0, 1.2), between(-1, 1)).addScaledVector(o, 0.5).normalize(),
          s = e
            .clone()
            .cross(vec3(between(-1, 1), between(-1, 1), between(-1, 1)))
            .normalize(),
          middle = (0.93 + b0) / 2,
          light = crownLight(q.x / box, (q.y - middle) / (0.93 - middle), q.z / box);
        for (const [u, w] of [
          [-0.5, -0.4],
          [0.5, -0.4],
          [0.5, 0.6],
          [-0.5, -0.4],
          [0.5, 0.6],
          [-0.5, 0.6],
        ]) {
          positions2.push(
            q.x + (s.x * u + e.x * w) * g,
            Math.max(-0.02, q.y + (s.y * u + e.y * w) * g),
            q.z + (s.z * u + e.z * w) * g,
          );
          uvs.push(u + 0.5, w + 0.4);
          colours.push(...light);
          N.push(o.x, o.y + 0.25, o.z);
        }
      }
      const lg = buildGeometry(positions2, uvs);
      lg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      lg.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
      const b = new THREE.InstancedMesh(lg, lm, l.length);
      let a = null;
      if (hasTrunk) {
        const gr = (A, B, r) => {
            for (let i = 0; i < 4; i++) {
              const c = (k) => {
                  const f = ((i + k) / 4) * TAU;
                  return [Math.cos(f), Math.sin(f)];
                },
                [c0, s0] = c(0),
                [c1, s1] = c(1);
              for (const [Q, cc, ss, k] of [
                [A, c0, s0, 1],
                [B, c0, s0, 0.5],
                [A, c1, s1, 1],
                [A, c1, s1, 1],
                [B, c0, s0, 0.5],
                [B, c1, s1, 0.5],
              ]) {
                positions.push(Q.x + cc * r * k, Q.y, Q.z + ss * r * k);
                nn.push(cc, 0.2, ss);
              }
            }
          },
          t = vec3(randomBetween(-0.03, 0.03), 0.3, randomBetween(-0.03, 0.03));
        gr(vec3(0, -0.02, 0), t, 0.03);
        for (let i = 0; i < 5; i++) {
          const f = i * 1.26 + v;
          gr(t, vec3(Math.cos(f) * box * 0.6, randomBetween(0.6, 0.85), Math.sin(f) * box * 0.6), 0.016);
        }
        const sg = buildGeometry(positions);
        sg.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
        a = new THREE.InstancedMesh(sg, barrierMat, l.length);
      }
      l.forEach(([, x, y, h], i) => {
        sharedDummy.position.set(x, groundHeight(x, y) - 0.06, -y);
        sharedDummy.rotation.set(0, (x * 7 + y * 3) % TAU, 0);
        sharedDummy.scale.set(h * (1 + ((i % 5) - 2) * 0.06), h, h * (1 + ((i % 7) - 3) * 0.05));
        sharedDummy.updateMatrix();
        b.setMatrixAt(i, sharedDummy.matrix);
        if (a) a.setMatrixAt(i, sharedDummy.matrix);
        const g = 0.8 + ((((x * 31 + y * 17) % 10) + 10) % 10) / 26;
        b.setColorAt(i, tint.setRGB(g * (1 + ((i % 3) - 1) * 0.05), g, g * 0.95));
        if (h > 1.4) obstacles.push([x, y, 0, hasTrunk ? 0.25 : h * 0.3, hasTrunk ? 0.25 : h * 0.3]);
      });
      b.customDepthMaterial = depthMat;
      for (const o of [a, b])
        if (o) {
          o.castShadow = o.receiveShadow = true;
          addInSquares(o, { nearer: SHRUB_SIGHT });
        }
    }
  }
}
