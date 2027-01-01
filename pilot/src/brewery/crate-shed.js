/**
 * @file The open shed in the south yard of Horten Bryggeri, and the track with rollers where crates of bottles were
 * pushed along. The shed is in the photo of 1960. In 1955 a smaller hut of brick stood there.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/** The middle of the shed, the height of the yard, and its direction. X runs east, and Z south. */
const SHED_PLACE = [1405.5, 2496.5, 10.95, -0.42];

/** Half the length and half the width of the shed, and the heights of its roof. */
const SHED = { long: 8.3, half: 3.1, eaves: 2.5, ridge: 3.7 };

/** The colours of the crates: bare wood, and some that were painted. */
const CRATE_COLOURS = ['#a98a5d', '#9a7b50', '#b59a6e', '#8a3a30', '#c0a25a'];

/**
 * Stacks of crates inside the shed, in rows from the back.
 *
 * @param {Object} build - builder from createBuilder
 */
function stackCrates(build) {
  const random = createRandom(6360);
  const woods = CRATE_COLOURS.map((colour) => paint(colour, { kind: 1 }));
  for (let X = -7.2; X < 4; X += 0.56)
    for (const Z of [-2.3, -1.8, 1.7]) {
      const count = Math.floor(random() * 5) + (Z < 0 ? 2 : 0);
      for (let i = 0; i < count; i++) {
        const wood = woods[Math.floor(random() * woods.length)];
        build.box(0.5, 0.26, 0.38, wood, X + (random() - 0.5) * 0.04, i * 0.28, Z);
      }
    }
}

/** Builds the shed, its crates and the roller track. */
export function buildCrateShed() {
  const build = createBuilder(...SHED_PLACE);
  const { long, half, eaves, ridge } = SHED;
  const timber = paint('#5a4034', { kind: 1, side: 2 });
  const sheets = paint('#8f9a86', { kind: 1, side: 2 });
  const steel = paint('#8b8f90', { metalness: 0.4, roughness: 0.5 });
  for (let i = 0; i <= 4; i++) {
    const X = -long + (i * long) / 2;
    for (const Z of [-half, half]) {
      build.box(0.18, eaves + 1, 0.18, timber, X, -1, Z);
      build.obstruct(X, Z, 0.12, 0.12);
    }
    build.box(0.14, 0.18, 2 * half, timber, X, eaves - 0.2, 0);
    build.box(0.12, ridge - eaves, 0.12, timber, X, eaves - 0.05, 0);
  }
  for (const Z of [-half, half]) build.box(2 * long + 0.5, 0.18, 0.14, timber, 0, eaves - 0.02, Z);
  // boards on the back wall, and halfway up the west end
  build.box(2 * long, eaves + 0.9, 0.05, timber, 0, -0.9, -half + 0.05);
  build.box(0.05, eaves + 0.9, 2 * half, timber, -long, -0.9, 0);
  build.gableRoof(sheets, -long, long, 0, half, eaves, ridge, 0.4, 0.4);
  stackCrates(build);
  build.obstruct(-1.6, -2.05, 5.9, 0.6);
  build.obstruct(-1.6, 1.7, 5.9, 0.3);
  for (const s of [-0.22, 0.22]) build.box(9, 0.09, 0.05, steel, -1, 0.72, half + 1.9 + s);
  for (let X = -5.4; X <= 3.4; X += 0.24) build.box(0.05, 0.05, 0.42, steel, X, 0.75, half + 1.9);
  for (const X of [-5.3, -2.4, 0.5, 3.3]) build.box(0.06, 1.3, 0.5, steel, X, -0.6, half + 1.9);
  build.obstruct(-1, half + 1.9, 4.5, 0.3);
  build.finish();
}
