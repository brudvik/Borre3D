/**
 * @file Fences and the stone wall around the churchyard.
 */
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { addBox, obstacles, walkAlong } from '../core/meshes.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { layDryWall } from './dry-wall.js';

/** Paint on picket fences. The turquoise one stood around Granly skole. */
const PICKETS = { yellow: '#c39a5c', white: '#e8e6de', turquoise: '#6fa3ae' };

/**
 * Builds rail, masonry and picket fences.
 *
 * @param {THREE.Material} whitePaint - white paint
 */
export function buildFences(whitePaint) {
  for (const [l, t, h] of SCENE.fences)
    walkAlong(
      l,
      (x, y, d, r) => {
        const z = groundHeight(x, y);
        if (t == 'rail') {
          for (const q of [0.38, 0.8]) addBox(x, y, z + q, d + 0.02, 0.12, 0.04, r, whitePaint);
          addBox(x, y, z - 0.1, 0.09, h + 0.05, 0.09, r, whitePaint);
        } else if (t == 'masonry') addBox(x, y, z - 0.3, d + 0.05, h + 0.3, 0.25, r, whitePaint);
        else {
          const m = paint(PICKETS[t]);
          for (const q of [0.3, h - 0.25]) addBox(x, y, z + q, d + 0.02, 0.09, 0.05, r, m);
          const n = Math.round(d / 0.16);
          for (let i = 0; i < n; i++) {
            const u = ((i + 0.5) / n) * d - d / 2;
            addBox(x + Math.cos(r) * u, y + Math.sin(r) * u, z + 0.08, 0.09, h, 0.03, r, m);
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

/**
 * Builds the wall around the churchyard, with gaps for the gate and the steps.
 */
export function buildStoneWalls() {
  SCENE.stoneWalls.forEach((line, i) => {
    const isOpen = (x, y) =>
      i == 0 && (Math.hypot(x - 38.2, y + 12.4) < 2.55 || Math.hypot(x - 75.3, y + 43.8) < 1.45);
    layDryWall(line, { high: 0.86, thick: 0.66, isOpen });
  });
  state.randomSeed = AFTER_THE_WALL;
}
