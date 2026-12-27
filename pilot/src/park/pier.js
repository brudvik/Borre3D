/**
 * @file Steinbrygga, the breakwater and the rowing boats.
 */
import { SCENE } from '../core/helpers.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { isMobile, scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { scatterStones } from './park-helpers.js';

/**
 * Rowing boats: assumed, but the local boat club was founded around boats like these.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 * @param {string} colour - CSS colour
 * @param {number} height - height
 */
function addBoat(x, y, angle, colour, height) {
  const positions = [],
    N = 9,
    section = (i) => {
      const u = (i / (N - 1)) * 2 - 1,
        br = 0.72 * Math.pow(1 - Math.pow(Math.abs(u), 2.4), 0.75) * (u > 0 ? 1 : 1.02) + 0.02,
        X = u * 2.1,
        ky = 0.02 + Math.pow(Math.abs(u), 3) * 0.3,
        re = 0.52 + Math.pow(Math.abs(u), 2) * 0.2;
      return [
        [X, re, -br],
        [X, ky + 0.16, -br * 0.72],
        [X, ky, 0],
        [X, ky + 0.16, br * 0.72],
        [X, re, br],
      ];
    };
  for (let i = 0; i < N - 1; i++) {
    const A = section(i),
      B = section(i + 1);
    for (let j = 0; j < 4; j++)
      positions.push(...A[j], ...B[j], ...B[j + 1], ...A[j], ...B[j + 1], ...A[j + 1]);
  }
  const g = new THREE.Group(),
    o = new THREE.Mesh(
      buildGeometry(positions),
      standardMaterial({ color: linearColour(colour), side: 2, roughness: 0.7 }),
    );
  g.add(o);
  for (const X of [-1.1, 0, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.22), paint('#9b7a52'));
    s.position.set(X, 0.4, 0);
    g.add(s);
  }
  g.position.set(x, height, -y);
  g.rotation.y = angle;
  g.traverse((q) => (q.castShadow = q.receiveShadow = true));
  scene.add(g);
}

/**
 * Places the stones of the pier, the breakwater and the foreshore.
 *
 * @param {Array} l - list of points or parts
 */
function placePierStones(l) {
  for (const line of [SCENE.pier, SCENE.breakwater])
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        r = Math.atan2(b[1] - a[1], b[0] - a[0]),
        cos = Math.cos(r),
        sin = Math.sin(r);
      for (let k = 0; k < d; k += 1.25)
        for (const e of [-1, 1]) {
          const x = a[0] + cos * k,
            y = a[1] + sin * k;
          l.push([
            x - sin * e * 3.5,
            y + cos * e * 3.5,
            randomBetween(1.15, 1.5),
            randomBetween(1.4, 2.1),
            randomBetween(1.1, 1.5),
            randomBetween(1.2, 1.7),
          ]);
          l.push([
            x - sin * e * 4.5,
            y + cos * e * 4.5,
            randomBetween(0.3, 0.7),
            randomBetween(1.5, 2.4),
            randomBetween(1.2, 1.7),
            randomBetween(1.4, 2),
          ]);
          l.push([
            x - sin * e * 5.4,
            y + cos * e * 5.4,
            randomBetween(-0.35, 0),
            randomBetween(1.4, 2.2),
            randomBetween(1, 1.5),
            randomBetween(1.4, 2),
          ]);
          obstacles.push([x - sin * e * 4.2, y + cos * e * 4.2, r, 0.8, 1]);
        }
    }
  for (const line of [SCENE.pier, SCENE.breakwater]) {
    const [a, b] = [line[line.length - 2], line[line.length - 1]],
      r = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = -3.5; k <= 3.5; k += 1.1)
      for (const u of [0.4, 1.6, 2.6])
        l.push([
          b[0] + Math.cos(r) * u - Math.sin(r) * k,
          b[1] + Math.sin(r) * u + Math.cos(r) * k,
          1.45 - u * 0.55,
          randomBetween(1.4, 2.2),
          randomBetween(1.1, 1.6),
          randomBetween(1.3, 1.9),
        ]);
    obstacles.push([b[0] + Math.cos(r) * 1.5, b[1] + Math.sin(r) * 1.5, r, 1.2, 4.5]);
  }
  // stones left lying on land, and boulders on the foreshore
  for (let i = 0; i < 34; i++)
    l.push([
      randomBetween(537, 566),
      0,
      0,
      randomBetween(1.2, 2),
      randomBetween(0.9, 1.4),
      randomBetween(1.2, 1.8),
    ]);
  for (const q of l)
    if (q[1] == 0) {
      q[1] = -520 + (q[0] - 537) * 0.95 + randomBetween(-3, 3);
      q[2] = groundHeight(q[0], q[1]) + 0.3;
      obstacles.push([q[0], q[1], 0, 0.8, 0.8]);
    }
  scatterStones(l, '#8d857d');
  const f = [];
  let n = 0;
  while (f.length < (isMobile ? 250 : 620) && n++ < 60000) {
    const x = randomBetween(500, 945),
      y = randomBetween(-620, -150),
      h = groundHeight(x, y);
    if (
      h < 0.12 ||
      h > 1.15 ||
      [...SCENE.pier, ...SCENE.breakwater].some((b) => Math.hypot(x - b[0], y - b[1]) < 9)
    )
      continue;
    const k = Math.pow(random(), 3) * 1.3 + 0.25;
    f.push([x, y, h + k * 0.1, k * randomBetween(0.8, 1.3), k * randomBetween(0.5, 0.8), k]);
  }
  scatterStones(f, '#8f8a82');
}

/**
 * Steinbrygga: large, angular stones from the wartime tank barrier.
 */
export function buildPier() {
  const l = [];
  placePierStones(l);

  // boats moored along the inside, where the aerial photo of 1964 shows them
  [
    [614, -573],
    [620.5, -578.5],
    [627, -584],
    [633, -589],
    [656, -594.5],
    [662, -591],
    [668, -587],
    [674, -583.5],
    [681, -579],
    [688, -575],
  ].forEach(([x, y], i) =>
    addBoat(
      x,
      y,
      (i < 4 ? 0.9 : 2.15) + randomBetween(-0.12, 0.12),
      ['#e9e6dc', '#8b5a3a', '#5b7f95', '#d9d3c2', '#7b3b30'][i % 5],
      0.2,
    ),
  );
  addBoat(566, -535, -0.55, '#e9e6dc', 0.2);
  addBoat(575, -541.5, -0.7, '#5b7f95', 0.2);
  addBoat(586, -549, -0.6, '#6b4a30', 0.2);
  for (const [x, y, r, f] of [
    [545, -506, 0.75, '#e4e0d2'],
    [550, -501.5, 0.9, '#7b3b30'],
  ]) {
    addBoat(x, y, r, f, groundHeight(x, y) + 0.02);
    obstacles.push([x, y, r, 2.1, 0.8]);
  }
}
