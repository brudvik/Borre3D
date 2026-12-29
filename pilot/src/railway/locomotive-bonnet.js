/**
 * @file The bonnets of the locomotive, with hatches, bands and rails, and the measures of its body.
 */
import { FRAME_TOP } from './locomotive-frame.js';
import { tubeMaker } from './locomotive-roof.js';

/** The cab: half its length and width, and the heights of its walls and of the middle of the roof. */
export const CAB = { length: 2.55, width: 1.34, eaves: 3.9, crown: 4.18 };

/** The narrow front of the cab, above the bonnet: how far out, half its width, and the height of the bonnet there. */
export const CAB_FRONT = { out: 2.95, width: 0.8, bonnet: 3.14 };

/** The side of a bonnet: distance from the cab, and height. */
const BONNET = [
  [0, FRAME_TOP],
  [2.62, FRAME_TOP],
  [2.62, 2.42],
  [2.59, 2.62],
  [2.5, 2.8],
  [2.36, 2.93],
  [2.16, 3.01],
  [1.9, 3.04],
  [0, CAB_FRONT.bonnet],
];

/**
 * A row of rivets.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the plate
 * @param {number[]} from - X, height and Z of the first
 * @param {number[]} to - of the last
 * @param {number} [gap] - metres between two rivets
 */
export function addRivets(build, material, from, to, gap = 0.09) {
  const length = Math.hypot(...from.map((value, i) => to[i] - value));
  const count = Math.max(1, Math.round(length / gap));
  for (let i = 0; i <= count; i++) {
    const [X, Y, Z] = from.map((value, k) => value + ((to[k] - value) * i) / count);
    build.add(new THREE.SphereGeometry(0.0095, 5, 3), material, X, Y, Z);
  }
}

/**
 * One bonnet, with its hatches, bands and rails.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} e - 1 for the end towards Horten, and -1 for the other
 * @param {{green: THREE.Material, blackMat: THREE.Material}} paints - of the plates and the rails
 */
export function addBonnet(build, e, { green, blackMat }) {
  const start = CAB.length;
  const half = CAB_FRONT.width - 0.01;
  const profile = (grow, depth, Z) => {
    const shape = new THREE.Shape(
      BONNET.map(([X, Y], i) => new THREE.Vector2(X + (i ? grow : 0), Y + (Y > 2 ? grow : 0))),
    );
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    build.add(geometry, green, e * start, 0, e > 0 ? Z - depth / 2 : Z + depth / 2, 0, e > 0 ? 0 : Math.PI);
  };
  profile(0, 2 * half, 0);
  for (const Z of [-half + 0.05, half - 0.05]) profile(0.012, 0.07, Z);
  const nose = BONNET.slice(2);
  for (const q of [-1, 1]) {
    const Z = q * (half + 0.004);
    for (let i = 1; i < nose.length; i++)
      addRivets(
        build,
        green,
        [e * (start + nose[i - 1][0] - 0.03), nose[i - 1][1] - 0.03, Z],
        [e * (start + nose[i][0] - 0.03), nose[i][1] - 0.03, Z],
      );
    addRivets(
      build,
      green,
      [e * (start + 0.1), FRAME_TOP + 0.05, Z],
      [e * (start + 2.58), FRAME_TOP + 0.05, Z],
    );
    // hatches in the side
    for (const [from, to, y0, y1] of [
      [0.62, 1.2, 1.76, 2.72],
      [1.62, 2.12, 1.95, 2.55],
    ]) {
      const [a, b] = [e * (start + from), e * (start + to)].sort((k, l) => k - l);
      build.box(b - a, y1 - y0, 0.016, green, (a + b) / 2, y0, q * (half + 0.004));
      for (const y of [y0 + 0.12, y1 - 0.16])
        build.box(0.09, 0.04, 0.02, blackMat, e < 0 ? b : a, y, q * (half + 0.014));
      addRivets(
        build,
        green,
        [a + 0.03, y1 - 0.03, q * (half + 0.013)],
        [b - 0.03, y1 - 0.03, q * (half + 0.013)],
        0.12,
      );
    }
    // the rail over the nose
    const tube = tubeMaker(build, blackMat, 0.016);
    const rail = [
      [0.5, 3.24],
      [1.9, 3.15],
      [2.3, 3.08],
      [2.6, 2.86],
      [2.72, 2.6],
      [2.74, 2.3],
    ];
    for (let i = 1; i < rail.length; i++)
      tube(
        [e * (start + rail[i - 1][0]), rail[i - 1][1], q * 0.62],
        [e * (start + rail[i][0]), rail[i][1], q * 0.62],
      );
    for (const [X, Y] of [rail[0], rail[1], rail[5]])
      tube(
        [e * (start + X), Y, q * 0.62],
        [e * (start + X - (Y < 2.5 ? 0.13 : 0)), Y - (Y < 2.5 ? 0 : 0.12), q * 0.62],
      );
  }
  // hatches on the nose and on top
  build.box(0.03, 0.5, 1.02, green, e * (start + 2.632), 1.78, 0);
  for (const Z of [-0.42, 0.42]) build.box(0.03, 0.05, 0.07, blackMat, e * (start + 2.65), 2.2, Z);
  build.box(0.95, 0.03, 0.7, green, e * (start + 1.35), 3.075, 0, 0, 0, -e * 0.053);
}
