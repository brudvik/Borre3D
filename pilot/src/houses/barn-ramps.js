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

/** Grey, untreated wood in the fences along the sides. */
const RAMP_WOOD = paint('#8d8373', { kind: 1, side: 2 });

/** Light planks of a bridge. */
const RAMP_PLANKS = paint('#b3a68c', { kind: 1, side: 2 });

/** Heights of the two boards of a fence above the gravel, and how far its posts stand from each other. */
const [RAMP_BOARDS, RAMP_POSTS] = [[0.45, 0.9], 2.2];

/** Metres from the gate back to where the sides are too high to step off. */
const RAMP_DROP = 0.55;

/**
 * A fence along one side of a bridge: posts, and two boards that follow the slope.
 *
 * @param {Object} build - from `createBuilder`, along the bridge
 * @param {number} half - of the length
 * @param {number} Z - where the fence stands
 * @param {Function} heightAt - of the gravel, by the place along the bridge
 */
function addRampFence(build, half, Z, heightAt) {
  const posts = Math.max(2, Math.round((2 * half) / RAMP_POSTS) + 1);
  for (let i = 0; i < posts; i++) {
    const X = -half + 0.1 + ((2 * half - 0.2) * i) / (posts - 1);
    build.box(0.1, 1.1, 0.1, RAMP_WOOD, X, heightAt(X), Z);
  }
  for (const up of RAMP_BOARDS) {
    const [low, high] = [heightAt(-half) + up, heightAt(half) + up];
    build.face(RAMP_WOOD, [-half, low, Z], [half, high, Z], [half, high + 0.14, Z], [-half, low + 0.14, Z]);
  }
}

/**
 * Builds one bridge. It rises evenly from the ground to the gate.
 *
 * @param {Array} bridge - `[[x, y], [x, y], width, height, options]`: the lower end, the gate, and the sill above the
 *   sea. With `fenced` it has a fence of boards along both sides, `from` is the height of a lower end that is not on
 *   the ground, and a bridge that is `open` is of planks, with nothing below
 */
export function raiseBarnRamp([foot, gate, wide, sill, { fenced: isFenced, from, open: isOpen } = {}]) {
  const [x, y] = [0, 1].map((i) => (foot[i] + gate[i]) / 2);
  const angle = Math.atan2(gate[1] - foot[1], gate[0] - foot[0]);
  const half = Math.hypot(gate[0] - foot[0], gate[1] - foot[1]) / 2;
  const start = from ?? groundHeight(...foot) + 0.04;
  const build = createBuilder(x, y, 0, angle, sharedTile(x, y));
  const bottom = Math.min(start, groundHeight(...gate), groundHeight(x, y)) - 0.6;
  const edge = wide / 2;
  const heightAt = (X) => start + ((sill - start) * (X + half)) / (2 * half);
  const addDeck = (mat, down) =>
    build.face(
      mat,
      [-half, start - down, edge],
      [half, sill - down, edge],
      [half, sill - down, -edge],
      [-half, start - down, -edge],
    );
  addDeck(isOpen ? RAMP_PLANKS : RAMP_GRAVEL, 0);
  if (isOpen) addDeck(RAMP_PLANKS, 0.2);
  for (const side of [-1, 1]) {
    const [near, far] = [side * edge, side * (edge + RAMP_WALL)];
    const [low, high] = [start + RAMP_KERB, sill + RAMP_KERB];
    if (isOpen) {
      build.face(
        RAMP_PLANKS,
        [-half, start - 0.2, near],
        [half, sill - 0.2, near],
        [half, high, near],
        [-half, low, near],
      );
      continue;
    }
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
    if (isFenced)
      addRampFence(
        build,
        half,
        side * (edge + 0.1),
        (X) => start + ((sill - start) * (X + half)) / (2 * half),
      );
    // nobody walks over the edge where the drop is high
    const along = half * (1 - RAMP_DROP);
    const out = side * (edge + RAMP_WALL / 2);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    obstacles.push([x + cos * along + sin * out, y + sin * along - cos * out, angle, half * RAMP_DROP, 0.15]);
  }
  addFloor({ at: [x, y], angle, half: [half, edge], heights: [start, sill], along: 'x' });
}
