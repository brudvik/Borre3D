/**
 * @file The earth ramp up to a hay loft: a broad bank of grass, and a bridge of planks over the gap before the wall.
 */
import { paint } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { turfGround } from '../park/turf-roof.js';

/** Weathered planks. */
const GREY_PLANKS = paint('#8a8577', { kind: 1, side: 2 });

/** How far out from the wall the ramp ends, so that a car can pass between it and the main house. */
export const RAMP_END = 5.3;

/**
 * The earth ramp: a broad bank of grass that stops before the wall, and a bridge of planks over the gap.
 *
 * @param {Object} build - builder of the barn
 * @param {Object} gate - the gate it leads to: middle X, half the width, the sill, the wall, and the ground at the foot
 */
export function addEarthRamp(build, { X, half, sill, wall, foot }) {
  const [near, end, top] = [wall + 1.3, wall + RAMP_END, sill - 0.35];
  const turf = turfGround(createRandom(28));
  /** Cross sections from the wall and out: distance, height, and half the width of the top. */
  const steps = [0, 0.25, 0.5, 0.75, 1].map((t) => [
    near + t * (end - near),
    foot + (top - foot) * (1 - t) * (1 + 0.5 * t),
    half + 0.2 + 0.3 * t,
  ]);
  for (let i = 0; i < 4; i++) {
    const [[z0, h0, w0], [z1, h1, w1]] = [steps[i], steps[i + 1]];
    build.face(turf, [X - w0, h0, z0], [X + w0, h0, z0], [X + w1, h1, z1], [X - w1, h1, z1]);
    // long and gentle towards the south, and short and steep towards the north
    for (const [e, wide] of [
      [-1, 1.5],
      [1, 0.5],
    ]) {
      const toe = (h, w) => X + e * (w + (h - foot + 0.5) * wide);
      const bank = [
        [X + e * w0, h0, z0],
        [X + e * w1, h1, z1],
        [toe(h1, w1), foot - 0.5, z1],
        [toe(h0, w0), foot - 0.5, z0],
      ];
      // the turf is measured along the bank, so that the grass is not stretched
      const corners = [0, 1, 2, 0, 2, 3].map((k) => bank[k]);
      const uvs = corners.flatMap(([u, , v]) => [v, u * Math.hypot(1, 1 / wide)]);
      build.add(buildGeometry(corners.flat(), uvs), turf, 0, 0, 0);
    }
  }
  const height = top - foot + 0.5;
  build.face(
    paint('#8b867b', { kind: 4, side: 2 }),
    [X - half - 0.2 - height * 1.5, foot - 0.5, near],
    [X + half + 0.2 + height * 0.5, foot - 0.5, near],
    [X + half + 0.2, top, near],
    [X - half - 0.2, top, near],
  );
  // three broad planks along the wall, sloping up to the gate, on two beams
  const tilt = Math.atan2(sill - top - 0.03, 1.45);
  for (let i = 0; i < 3; i++)
    build.box(
      2 * half + 0.5 + i * 0.25,
      0.07,
      0.46,
      GREY_PLANKS,
      X,
      sill - 0.1 - i * 0.13,
      wall + 0.33 + i * 0.49,
      tilt,
    );
  for (const e of [-1, 1]) build.box(0.16, 0.2, 1.7, GREY_PLANKS, X + e * 1.1, top - 0.12, wall + 0.75, tilt);
  build.obstruct(X - 0.8, wall + RAMP_END / 2, half + 1.9, RAMP_END / 2);
}
