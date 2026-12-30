/**
 * @file The walls of stone below a cast road bridge. They hold back the bank, and their tops slope down with it.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Metres of wall in each piece of the sloping tops. */
const WALL_PIECE = 0.5;

/** From the face of a wall to where the bank behind it has its full height. */
const BEHIND_WALL = 1.4;

/** The earth between the coping and the bank. */
const BANK_EARTH = paint('#625c48', { side: 2 });

/** The coping of the walls, seen from both sides. */
const COPING = paint('#7f7b71', { kind: STONE.concrete, side: 2 });

/**
 * The walls that carry the deck and hold back the bank on both sides of it. Their tops slope down with the bank.
 *
 * @param {Object} bridge - from SCENE.bridges
 * @param {THREE.Material} stone - dressed stone
 * @param {number} deckDepth - from the road down to the underside of the beams, in metres
 */
export function buildBankWalls(bridge, stone, deckDepth) {
  const { at, below, across, level, upper, clear, reach, halfWidth } = bridge;
  const build = createBuilder(...at, level, below);
  const [cos, sin] = [Math.cos(below), Math.sin(below)];
  const turn = across - below;
  for (const side of [-1, 1]) {
    // Z is to the right of the track, and the slant moves the deck along it
    const middle = (-side * clear) / Math.tan(turn);
    const half = halfWidth / Math.abs(Math.sin(turn));
    const ground = (along) => {
      const beside = (clear + BEHIND_WALL + 0.1) * side;
      return groundHeight(at[0] + cos * along + sin * beside, at[1] + sin * along - cos * beside);
    };
    const top = (along) => {
      const past = Math.abs(along - middle) - half;
      if (past < 0) return upper - deckDepth - level;
      const slope = upper - level - 0.02 - Math.max(0, past - 0.4);
      return Math.max(-0.5, Math.min(slope, ground(along) + 0.12 - level));
    };
    const [front, back, lip, inside] = [
      clear * side,
      (clear + BEHIND_WALL) * side,
      (clear - 0.05) * side,
      (clear + 0.5) * side,
    ];
    const cuts = [middle - half, middle - half - 0.001, middle + half, middle + half + 0.001];
    for (let along = -reach - 2; along <= reach + 2; along += WALL_PIECE) cuts.push(along);
    cuts.sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const [A, B] = [top(a), top(b)];
      if (Math.max(A, B) < -0.4) continue;
      build.face(stone, [a, -0.6, front], [b, -0.6, front], [b, B, front], [a, A, front]);
      build.face(stone, [a, -0.6, back], [b, -0.6, back], [b, B, back], [a, A, back]);
      const isUnderDeck = a >= middle - half && b <= middle + half;
      if (isUnderDeck) {
        build.face(stone, [a, A, front], [b, B, front], [b, B, back], [a, A, back]);
        continue;
      }
      // a coping of concrete
      const [low, high] = [-0.02, 0.09];
      build.face(
        COPING,
        [a, A + high, lip],
        [b, B + high, lip],
        [b, B + high, inside],
        [a, A + high, inside],
      );
      build.face(BANK_EARTH, [a, A, inside], [b, B, inside], [b, B - 0.1, back], [a, A - 0.1, back]);
      build.face(COPING, [a, A + low, lip], [b, B + low, lip], [b, B + high, lip], [a, A + high, lip]);
      build.face(COPING, [a, A + low, lip], [b, B + low, lip], [b, B + low, front], [a, A + low, front]);
    }
  }
  build.finish();
}
