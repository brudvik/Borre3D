/**
 * @file Grows a tree from the rules of its species.
 */
import { TAU, vec3 } from '../core/helpers.js';
import { buildGeometry } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { isMobile } from '../core/stage.js';
import { state } from '../core/state.js';

/**
 * How light a tuft of leaves is. Little light reaches the inside of the crown and its underside.
 *
 * @param {number} x - east of the stem, as a share of the width of the crown to each side
 * @param {number} y - above the middle of the crown, as a share of half its height
 * @param {number} z - south of the stem, like x
 * @returns {number[]} red, green and blue, about 1 at the outside
 */
export function crownLight(x, y, z) {
  const out = Math.min(1, Math.max(0, (Math.hypot(x, y, z) - 0.2) / 0.75));
  const own = Math.abs(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 4375.85) % 1;
  const light = (0.3 + 0.76 * out * out) * (0.9 + 0.16 * Math.max(-1, Math.min(1, y))) * (0.86 + 0.28 * own);
  // the tips are yellower than the leaves inside
  return [light * (0.92 + 0.12 * out), light, light * (1.04 - 0.14 * out)];
}

/**
 * The wood of a tree: a tapering tube for each piece of a branch.
 *
 * @param {Array[]} segments - both ends of each piece, and how thick it is there, on a tree one unit high
 */
export function woodGeometry(segments) {
  const positions2 = [],
    uvs2 = [],
    n = [],
    indices = [];
  for (const [a, b, r0, r1] of segments) {
    const d = b.clone().sub(a).normalize(),
      // each piece reaches back into the one below, so that no gap opens where the branch bends
      foot = a.clone().addScaledVector(d, -0.6 * r0),
      o = Math.abs(d.y) > 0.9 ? vec3(1, 0, 0) : vec3(0, 1, 0),
      e = o.cross(d).normalize(),
      f = d.clone().cross(e),
      k = positions2.length / 3,
      S0 = r0 > 0.012 ? 7 : 4;
    for (let i = 0; i <= S0; i++) {
      const cos = Math.cos((i / S0) * TAU),
        sin = Math.sin((i / S0) * TAU);
      for (const [q, r] of [
        [foot, r0],
        [b, r1],
      ]) {
        const m = e.clone().multiplyScalar(cos).addScaledVector(f, sin);
        positions2.push(q.x + m.x * r, q.y + m.y * r, q.z + m.z * r);
        n.push(m.x, m.y, m.z);
        uvs2.push(i / S0, q.y * 7);
      }
    }
    for (let i = 0; i < S0; i++) {
      const j = k + i * 2;
      indices.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
    }
  }
  const sm = buildGeometry(positions2, uvs2, indices);
  sm.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  return sm;
}

/**
 * The leaves of a tree: tufts of cards that lie across the branch.
 *
 * @param {Array[]} clusters - the place of each tuft, on a tree one unit high, and its size
 * @param {Object} species - species from TREE_TYPES
 */
export function leafGeometry(clusters, species) {
  const positions = [],
    uvs = [],
    N = [],
    colours = [],
    my2 = species.straight ? 0.5 : 0.62;
  for (const [q, s] of clusters) {
    if (isMobile && random() < 0.4) continue;
    const wide = species.crownWidth / 2,
      light = crownLight(q.x / wide, (q.y - my2) / 0.4, q.z / wide);
    for (let i = 0; i < (species.bare ? 1 : 2); i++) {
      const g = species.clusterSize * s * randomBetween(0.8, 1.2) * (isMobile ? 1.25 : 1),
        out = vec3(q.x, (q.y - my2) * 0.8 + 0.05, q.z).normalize(),
        op = vec3(randomBetween(-1, 1), species.weeping ? -1.2 : randomBetween(-0.2, 1), randomBetween(-1, 1))
          .addScaledVector(out, 0.9)
          .normalize(),
        si = op
          .clone()
          .cross(vec3(randomBetween(-1, 1), randomBetween(-1, 1), randomBetween(-1, 1)))
          .normalize(),
        nn = vec3(q.x * 1.5, (q.y - my2) * 1.3 + 0.18, q.z * 1.5).normalize();
      for (const [a, b] of [
        [-0.5, -0.3],
        [0.5, -0.3],
        [0.5, 0.7],
        [-0.5, -0.3],
        [0.5, 0.7],
        [-0.5, 0.7],
      ]) {
        positions.push(
          q.x + (si.x * a + op.x * b) * g,
          q.y + (si.y * a + op.y * b) * g,
          q.z + (si.z * a + op.z * b) * g,
        );
        uvs.push(a + 0.5, b + 0.3);
        colours.push(...light);
        N.push(nn.x + si.x * a * 0.5, nn.y + si.y * a * 0.5, nn.z + si.z * a * 0.5);
      }
    }
  }
  const lg = buildGeometry(positions, uvs);
  lg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  lg.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  return lg;
}

/**
 * Grows a tree one unit high. Returns the geometry of the wood and of the leaves.
 *
 * @param {Object} species - species from TREE_TYPES
 * @param {number} seed - random seed
 */
export function growTree(species, seed) {
  state.randomSeed = seed;
  const sg = [],
    bl = [],
    addCluster = (p, s) => bl.push([p, s]);
  const growBranch = (p, d, l, r, n) => {
    const k = n >= 2 ? 4 : 3;
    let q = p.clone(),
      e = d.clone();
    for (let i = 0; i < k; i++) {
      e.add(
        vec3(randomBetween(-1, 1), randomBetween(-0.5, 0.5), randomBetween(-1, 1)).multiplyScalar(
          species.crookedness || 0.14,
        ),
      );
      e.y += species.weeping && n < 1 ? -0.28 : species.lift || 0;
      e.normalize();
      const a = q.clone();
      q = q.clone().addScaledVector(e, l / k);
      if (n > 0 || species.bare)
        sg.push([a, q.clone(), r * (1 - (i / k) * 0.55), r * (1 - ((i + 1) / k) * 0.55)]);
      if (n > 0 && i > 0)
        for (let b = 0; b < (species.children || 2); b++) {
          const f = random() * TAU,
            c = vec3(Math.cos(f), randomBetween(-0.1, 0.6), Math.sin(f));
          growBranch(
            q.clone(),
            e
              .clone()
              .multiplyScalar(0.55)
              .addScaledVector(c, species.spread || 0.8)
              .normalize(),
            l * randomBetween(0.48, 0.72),
            r * 0.42,
            n - 1,
          );
        }
      if (n == 0 && i > 0) addCluster(q.clone(), 1);
    }
  };
  if (species.straight) {
    let p = vec3(0, 0, 0);
    const N = species.straight == 2 ? 13 : 9;
    let lx = 0;
    for (let i = 0; i < N; i++) {
      lx += randomBetween(-0.008, 0.008);
      const q = vec3(lx, (i + 1) / N, randomBetween(-0.008, 0.008));
      sg.push([p.clone(), q.clone(), 0.016 * (1 - i / N) + 0.002, 0.016 * (1 - (i + 1) / N) + 0.002]);
      const h = (i + 1) / N;
      if (h > species.clearStem) {
        const n = species.straight == 2 ? 6 : 4;
        for (let b = 0; b < n; b++) {
          const f = random() * TAU,
            L =
              species.straight == 2
                ? 0.25 * (1.06 - h)
                : 0.24 * Math.sin(Math.min(1, (1.08 - h) * 1.5) * 1.57);
          if (species.straight == 2) {
            const d = vec3(Math.cos(f), -0.28, Math.sin(f)).normalize();
            sg.push([q.clone(), q.clone().addScaledVector(d, L), 0.004, 0.001]);
            for (const u of [0.45, 0.8, 1.05])
              addCluster(q.clone().addScaledVector(d, L * u), 0.55 + 0.5 * (1 - h));
          } else growBranch(q.clone(), vec3(Math.cos(f), 0.75, Math.sin(f)).normalize(), L, 0.005, 1);
        }
      }
      p = q;
    }
    addCluster(p, 0.6);
  } else growBranch(vec3(0, 0, 0), vec3(0, 1, 0), 0.62, 0.032, species.levels);
  let my = 0;
  const radii = [];
  for (const [p] of bl) {
    my = Math.max(my, p.y);
    radii.push(Math.hypot(p.x, p.z));
  }
  radii.sort((a, b) => a - b);
  const sy = 0.95 / my,
    sx = species.crownWidth / 2 / (radii[Math.floor(radii.length * 0.93)] || 1),
    sk = (v) => vec3(v.x * sx, Math.max(0, v.y * sy), v.z * sx);
  return [
    woodGeometry(sg.map(([a, b, r0, r1]) => [sk(a), sk(b), r0, r1])),
    leafGeometry(
      bl.map(([p, s]) => [sk(p), s]),
      species,
    ),
  ];
}
