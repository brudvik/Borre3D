/**
 * @file The bridge up to the hay loft of the barn at the school on Bastøy: a long slope between two white walls.
 *
 * Its place and size are from the aerial photo of 18 May 1964, and the walls and the rail from Widerøe's photo of
 * 25 May 1957.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';

/** The middle of the north gable of the barn, in metres. */
const LOFT_GABLE = [3870.2, -523.5];

/** Length and half the width of the slope, in metres, and how high the gate of the loft is above the ground. */
const BRIDGE_SLOPE = { length: 31, half: 2.6, gate: 3.5 };

/** Metres between the posts of the rail. */
const RAIL_POSTS = 2.4;

/**
 * Builds the slope, the walls beside it and the rails on them. X runs to the west and Z to the north.
 */
export function buildBarnBridge() {
  const [x, y] = LOFT_GABLE;
  const { length, half, gate } = BRIDGE_SLOPE;
  const floor = groundHeight(x, y);
  const build = createBuilder(x, y, floor, Math.PI, sharedTile(x, y - 5));
  const wall = paint('#d8d5ca', { kind: 5, side: 2 });
  const gravel = paint('#a29b8c', { kind: STONE.concrete, side: 2 });
  const rail = paint('#dcd8cc', { kind: 1 });
  const foot = groundHeight(x, y + length) - floor;
  const heightAt = (Z) => gate + (foot - gate) * (Z / length) ** 1.15;
  const steps = Array.from({ length: 9 }, (_, i) => (i * length) / 8);
  for (const [i, near] of steps.slice(0, -1).entries()) {
    const far = steps[i + 1];
    const [high, low] = [heightAt(near), heightAt(far)];
    build.face(gravel, [-half, high, near], [half, high, near], [half, low, far], [-half, low, far]);
    for (const e of [-half, half])
      build.face(
        wall,
        [e, -1.5, near],
        [e, -1.5, far],
        [e, Math.max(low, 0) + 0.12, far],
        [e, high + 0.12, near],
      );
  }
  for (const e of [-half, half])
    for (let Z = 0.3; Z < length * 0.72; Z += RAIL_POSTS) {
      const [here, next] = [heightAt(Z), heightAt(Z + RAIL_POSTS)];
      build.box(0.1, 1, 0.1, rail, e, here, Z);
      for (const up of [0.5, 0.95])
        build.box(
          0.05,
          0.12,
          Math.hypot(RAIL_POSTS, here - next),
          rail,
          e,
          (here + next) / 2 + up - 0.06,
          Z + RAIL_POSTS / 2,
          Math.atan2(here - next, RAIL_POSTS),
        );
    }
  build.obstruct(0, length * 0.36, half + 0.3, length * 0.36);
}
