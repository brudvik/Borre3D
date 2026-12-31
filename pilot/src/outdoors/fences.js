/**
 * @file Fences and the stone wall around the churchyard.
 */
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { addBox, obstacles, walkAlong } from '../core/meshes.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { layDryWall } from './dry-wall.js';

/**
 * How the ground goes under one length of a fence.
 *
 * @param {number} x - middle of the length, metres east of the origin
 * @param {number} y - middle of the length, metres north of the origin
 * @param {number} long - metres
 * @param {number} angle - direction in radians
 * @returns {{middle: number, rise: number}} height halfway between the ends, and how much higher the far end is
 */
export function slopeAlong(x, y, long, angle) {
  const [east, north] = [(Math.cos(angle) * long) / 2, (Math.sin(angle) * long) / 2];
  const [near, far] = [groundHeight(x - east, y - north), groundHeight(x + east, y + north)];
  return { middle: (near + far) / 2, rise: far - near };
}

/** Paint on picket fences. The turquoise one stood around Granly skole. */
const PICKETS = { yellow: '#c39a5c', white: '#e8e6de', turquoise: '#6fa3ae' };

/**
 * Builds rail, masonry and picket fences. Every length leans with the ground, so that the rails meet at the posts.
 *
 * @param {THREE.Material} whitePaint - white paint
 */
export function buildFences(whitePaint) {
  for (const [l, t, h] of SCENE.fences)
    walkAlong(
      l,
      (x, y, d, r) => {
        const { middle: z, rise } = slopeAlong(x, y, d, r);
        const lean = (high, tall, deep, material) => {
          const board = addBox(x, y, z + high, Math.hypot(d, rise) + 0.03, tall, deep, r, material);
          board.rotation.set(0, r, Math.atan2(rise, d));
        };
        if (t == 'rail') {
          for (const q of [0.38, 0.8]) lean(q, 0.12, 0.04, whitePaint);
          addBox(x, y, z - 0.1, 0.09, h + 0.05, 0.09, r, whitePaint);
        } else if (t == 'masonry') lean(-0.3, h + 0.3, 0.25, whitePaint);
        else {
          const m = paint(PICKETS[t]);
          for (const q of [0.3, h - 0.25]) lean(q, 0.09, 0.05, m);
          const n = Math.round(d / 0.16);
          for (let i = 0; i < n; i++) {
            const u = (i + 0.5) / n - 0.5;
            const foot = z + 0.08 + u * rise;
            addBox(x + Math.cos(r) * u * d, y + Math.sin(r) * u * d, foot, 0.09, h, 0.03, r, m);
          }
        }
        obstacles.push([x, y, r, d / 2 + 0.1, 0.35]);
      },
      2.4,
    );
}

/**
 * Where the random numbers of the village go on after the wall. Its stones used to be drawn from them, and without this
 * number everything that is placed later would move.
 */
const AFTER_THE_WALL = 2089324758;

/** Openings in the wall for the gate, the steps and the way in to the chapel: metres east and north, half the width. */
const WALL_OPENINGS = [
  [38.2, -12.4, 2.2],
  [75.3, -43.8, 1.45],
  [128.3, 37.2, 2],
];

/**
 * Is a place in one of the openings in the wall around the churchyard?
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 */
export function isWallOpening(x, y) {
  return WALL_OPENINGS.some(([a, b, half]) => Math.hypot(x - a, y - b) < half);
}

/**
 * Builds the wall around the churchyard. The aerial photo of 18 May 1964 shows where it went, and that it was moved out
 * to the east when the churchyard was enlarged.
 */
export function buildStoneWalls() {
  SCENE.stoneWalls.forEach((line, i) => {
    const isOpen = (x, y) => i == 0 && isWallOpening(x, y);
    layDryWall(line, { high: 0.86, thick: 0.66, isOpen });
  });
  state.randomSeed = AFTER_THE_WALL;
}
