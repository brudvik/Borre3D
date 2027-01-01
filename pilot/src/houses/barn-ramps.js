/**
 * @file Barn ramps: the way of earth between two stone walls that leads up to the gate of a hayloft.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { sharedTile } from './house-types.js';

/** Gravel and trodden earth on top. */
const RAMP_GRAVEL = paint('#a1937c', { kind: 4, side: 2 });

/** The walls of field stone along the sides. */
const RAMP_STONE = paint('#8f877a', { kind: STONE.blocks, side: 2 });

/** Metres that the walls stand out on each side of the gravel, and how high they are above it. */
const [RAMP_WALL, RAMP_KERB] = [0.35, 0.12];

/** Metres from the gate back to where the sides are too high to step off. */
const RAMP_DROP = 0.55;

/**
 * Builds one bridge. It rises evenly from the ground to the gate.
 *
 * @param {Array} bridge - `[[x, y], [x, y], width, height]`: the lower end, the gate, and the sill above the sea
 */
export function raiseBarnRamp([foot, gate, wide, sill]) {
  const [x, y] = [0, 1].map((i) => (foot[i] + gate[i]) / 2);
  const angle = Math.atan2(gate[1] - foot[1], gate[0] - foot[0]);
  const half = Math.hypot(gate[0] - foot[0], gate[1] - foot[1]) / 2;
  const start = groundHeight(...foot) + 0.04;
  const build = createBuilder(x, y, 0, angle, sharedTile(x, y));
  const bottom = Math.min(start, groundHeight(...gate), groundHeight(x, y)) - 0.6;
  const edge = wide / 2;
  build.face(
    RAMP_GRAVEL,
    [-half, start, edge],
    [half, sill, edge],
    [half, sill, -edge],
    [-half, start, -edge],
  );
  for (const side of [-1, 1]) {
    const [near, far] = [side * edge, side * (edge + RAMP_WALL)];
    const [low, high] = [start + RAMP_KERB, sill + RAMP_KERB];
    for (const Z of [near, far])
      build.face(RAMP_STONE, [-half, bottom, Z], [half, bottom, Z], [half, high, Z], [-half, low, Z]);
    build.face(RAMP_STONE, [-half, low, far], [half, high, far], [half, high, near], [-half, low, near]);
    build.face(
      RAMP_STONE,
      [-half, bottom, near],
      [-half, bottom, far],
      [-half, low, far],
      [-half, low, near],
    );
    // nobody walks over the edge where the drop is high
    const along = half * (1 - RAMP_DROP);
    const out = side * (edge + RAMP_WALL / 2);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    obstacles.push([x + cos * along + sin * out, y + sin * along - cos * out, angle, half * RAMP_DROP, 0.15]);
  }
  addFloor({ at: [x, y], angle, half: [half, edge], heights: [start, sill], along: 'x' });
}
