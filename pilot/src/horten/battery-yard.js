/**
 * @file The yard of the battery factory, HORTEN-359: the chimney, and the crates and scrap that lay there.
 *
 * The chimney is measured by its shadow in the aerial photo of 18 May 1964, and the stacks are placed where
 * they lay that day. What was in them is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** The chimney: metres east and north, height, and radius at the foot and at the top. */
const BOILER_CHIMNEY = { at: [2170.9, 3814], high: 28.5, foot: 1.35, top: 0.92 };

/** Rows of stacked crates: metres east and north of both ends, how deep the row is, and how high at most. */
const CRATE_ROWS = [
  [2159.2, 3849.6, 2166.2, 3853.4, 1.7, 1.6],
  [2161, 3846.2, 2168, 3850, 1.7, 1.7],
  [2162.6, 3842.8, 2169.6, 3846.4, 1.7, 1.5],
  [2165, 3838.2, 2172.4, 3841.8, 1.7, 1.7],
  [2166.6, 3834.6, 2173.4, 3838, 1.7, 1.6],
  [2148.4, 3866.6, 2158, 3871.6, 3, 1.4],
  [2150, 3862, 2159.6, 3866.6, 2.4, 1.3],
  [2176, 3843.6, 2191, 3849.6, 5, 0.9],
];

/** Where scrap lay about: metres east and north, how far out, and how many pieces. */
const SCRAP_PLACES = [
  [2150, 3853, 6, 60],
  [2147, 3845, 6, 50],
  [2154, 3840, 5, 40],
  [2177, 3860, 6, 50],
  [2186, 3855, 4, 26],
];

/**
 * Raises the chimney of brick, on a white base.
 */
export function buildFactoryChimney() {
  const { at, high, foot, top } = BOILER_CHIMNEY;
  const brick = paint('#7d5144', { kind: 6 });
  const build = createBuilder(...at, groundHeight(...at), -1.1);
  build.add(new THREE.CylinderGeometry(top, foot, high - 2, 28), brick, 0, high / 2 + 1, 0);
  build.add(
    new THREE.CylinderGeometry(foot + 0.3, foot + 0.34, 2.6, 28),
    paint('#d9d4c6', { kind: 5 }),
    0,
    0.9,
    0,
  );
  for (const [below, out] of [
    [0.2, 0.12],
    [1.1, 0.06],
  ])
    build.add(new THREE.CylinderGeometry(top + out, top + out, 0.35, 28), brick, 0, high - below, 0);
  build.add(new THREE.CylinderGeometry(top - 0.2, top - 0.2, 0.05, 20), paint('#1c1c1d'), 0, high + 0.02, 0);
  build.obstruct(0, 0, foot + 0.4, foot + 0.4);
  build.finish();
}

/**
 * Stacks the crates in their rows, and leaves the scrap about.
 */
export function stackFactoryYard() {
  const random = createRandom(1951);
  const colours = ['#7d7466', '#6a655c', '#8a8172', '#5c5a57', '#94866f', '#4f5152'].map((c) =>
    paint(c, { kind: 1 }),
  );
  const lead = ['#777b7e', '#63676a', '#8c8f8f', '#55514b'].map((c) => paint(c, { roughness: 0.7 }));
  const pick = (list) => list[Math.floor(random() * list.length)];
  for (const [x0, y0, x1, y1, deep, high] of CRATE_ROWS) {
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const long = Math.hypot(x1 - x0, y1 - y0);
    const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const build = createBuilder(x, y, groundHeight(x, y), angle);
    for (let X = -long / 2 + 0.5; X < long / 2 - 0.3; X += 1.02)
      for (let Z = -deep / 2 + 0.4; Z < deep / 2; Z += 0.86) {
        const layers = Math.max(1, Math.round((high / 0.42) * (0.55 + random() * 0.45)));
        for (let k = 0; k < layers; k++)
          build.box(0.92, 0.38, 0.76, pick(colours), X, k * 0.42 + 0.06, Z, 0, (random() - 0.5) * 0.09);
      }
    build.obstruct(0, 0, long / 2, deep / 2);
    build.finish();
  }
  for (const [x, y, reach, count] of SCRAP_PLACES) {
    const build = createBuilder(x, y, 0, random() * 3);
    for (let i = 0; i < count; i++) {
      const [out, turn] = [Math.sqrt(random()) * reach, random() * Math.PI * 2];
      const [X, Z] = [Math.cos(turn) * out, Math.sin(turn) * out];
      const size = 0.2 + random() * 0.5;
      const level = groundHeight(x, y) - 0.05;
      build.box(
        size * 1.6,
        size * 0.7,
        size,
        pick(random() < 0.5 ? lead : colours),
        X,
        level,
        Z,
        0,
        random() * 3,
      );
    }
    build.finish();
  }
}
