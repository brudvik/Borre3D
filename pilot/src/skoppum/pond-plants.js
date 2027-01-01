/**
 * @file What grows in and around Sandedammen: sedge and last year's reeds along the banks, and water lilies.
 *
 * Widerøe's photo of 3 September 1956 shows a dark edge of sedge along the west and north banks, and the leaves of
 * water lilies along the north-east bank, between the corner and the dam. In May the leaves are few and small.
 */
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { growPlants } from '../outdoors/plant-cards.js';

/** The bank where the lilies grow, in metres east and north. */
const LILY_BANK = [
  [-2278, 640.6],
  [-2262.9, 643.4],
  [-2251.6, 639.4],
  [-2244.6, 634.8],
];

/** Metres from the bank to the nearest and the farthest leaves. */
const LILY_REACH = [1, 6.5];

/** Leaves of water lilies in May: green ones, and young ones that are still red. */
const LILY_LEAVES = ['#5d7a3c', '#6b8446', '#7c5a3f'].map((colour) => paint(colour, { side: 2 }));

/** How many plants of sedge there are for each metre of the bank, and how far from the edge they stand. */
const SEDGE = { each: 4, spread: 1.3 };

/**
 * Points along a line, evenly spread, with the unit vector to the right of the way.
 *
 * @param {number[][]} line - metres east and north
 * @param {number} count - how many
 * @param {Function} random - from `createRandom`
 */
function scatterAlong(line, count, random) {
  const lengths = line.slice(1).map(([x, y], i) => Math.hypot(x - line[i][0], y - line[i][1]));
  const whole = lengths.reduce((sum, length) => sum + length, 0);
  return Array.from({ length: count }, () => {
    let along = random() * whole;
    const i = lengths.findIndex((length) => (along -= length) <= 0);
    const at = Math.max(i, 0);
    const [[ax, ay], [bx, by]] = [line[at], line[at + 1]];
    const [ux, uy] = [(bx - ax) / lengths[at], (by - ay) / lengths[at]];
    const back = -along;
    return { x: bx - ux * back, y: by - uy * back, right: [uy, -ux] };
  });
}

/**
 * The leaves that float by the north-east bank, in groups.
 *
 * @param {number} level - of the water, in metres above the sea
 */
function floatLilies(level) {
  const random = createRandom(1956);
  const build = createBuilder(...LILY_BANK[1], level + 0.015, 0);
  for (const { x, y, right } of scatterAlong(LILY_BANK, 34, random)) {
    const out = LILY_REACH[0] + random() ** 1.4 * (LILY_REACH[1] - LILY_REACH[0]);
    const [cx, cy] = [x + right[0] * out, y + right[1] * out];
    for (let i = 0; i < 9; i++) {
      const [angle, away, size] = [random() * 2 * Math.PI, 0.2 + random() * 1.1, 0.08 + random() * 0.07];
      const leaf = new THREE.CircleGeometry(size, 9, 0.3, 2 * Math.PI - 0.5);
      leaf.rotateX(-Math.PI / 2);
      const X = cx + Math.cos(angle) * away - LILY_BANK[1][0];
      const Z = LILY_BANK[1][1] - cy - Math.sin(angle) * away;
      build.add(leaf, LILY_LEAVES[i % 7 == 6 ? 2 : i % 2], X, 0.004 * (i % 3), Z);
    }
  }
  build.finish();
}

/**
 * Sedge and reeds where the ground is about as high as the water.
 *
 * @param {{outline: number[][], level: number, walls: Array}} pond - from skoppum-land.json
 */
function growSedge({ outline, level, walls }) {
  const random = createRandom(1964);
  const line = [...outline, outline[0]];
  const metres = line
    .slice(1)
    .reduce((sum, [x, y], i) => sum + Math.hypot(x - line[i][0], y - line[i][1]), 0);
  const plants = [];
  for (const { x, y, right } of scatterAlong(line, Math.round(metres * SEDGE.each), random)) {
    const out = (random() - 0.5) * 2 * SEDGE.spread;
    const [px, py] = [x + right[0] * out, y + right[1] * out];
    const isByDam = walls.flat().some(([wx, wy]) => Math.hypot(wx - px, wy - py) < 3) && px > -2244;
    const ground = groundHeight(px, py);
    if (isByDam || ground < level - 0.45 || ground > level + 0.6) continue;
    const kind = random() < 0.3 ? 'straw' : 'tallGrass';
    plants.push([kind, px, py, 0.7 + random() * 0.6, Math.max(ground, level - 0.1)]);
  }
  growPlants(plants, 120);
}

/** Plants everything in the pond by the mill. */
export function plantMillPond() {
  const pond = SCENE.ponds.find(({ name }) => name == 'sandedammen');
  floatLilies(pond.level);
  growSedge(pond);
}
