/**
 * @file What stood around the farms Fagerlund, Vestmannrød and Fjugstad in 1960: clipped hedges, greenhouses, and the
 * stacks of planks at the sawmill. The places are in `pipeline/config/south.json`.
 */
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { addMesh, mergeGeometries, obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { buildHedges } from '../vegetation/hedges.js';
import { buildGlasshouse } from './greenhouses.js';

/** Height of one layer of planks, with the air between the layers, in metres. */
const PLANK_LAYER = 0.16;

/**
 * Stacks sawn planks in layers. All stacks are one mesh.
 */
function stackPlanks() {
  const random = createRandom(22255);
  const layers = [];
  for (const [x, y, angle, length, width] of SCENE.south.timber) {
    const piles = Math.max(1, Math.round(length / 4.6));
    for (let i = 0; i < piles; i++) {
      const along = ((i + 0.5) / piles - 0.5) * length;
      const [px, py] = [x + Math.cos(angle) * along, y + Math.sin(angle) * along];
      const [long, wide] = [length / piles - 0.7, width * (0.65 + 0.25 * random())];
      const ground = groundHeight(px, py);
      const count = 5 + Math.floor(random() * 8);
      for (let k = 0; k < count; k++) {
        const layer = new THREE.BoxGeometry(long * (0.94 + 0.06 * random()), PLANK_LAYER * 0.62, wide);
        layer.rotateY(angle + (random() - 0.5) * 0.03);
        layer.translate(px, ground + 0.15 + k * PLANK_LAYER, -py);
        layers.push(layer.toNonIndexed());
      }
      obstacles.push([px, py, angle, long / 2 + 0.3, wide / 2 + 0.3]);
    }
  }
  addMesh(mergeGeometries(layers), paint('#b09c78', { kind: 1 }));
}

/**
 * Builds the grounds.
 *
 * @param {THREE.Material} whitePaint - white paint
 * @param {THREE.Material} hedgeMat - material of the hedges
 */
export function buildSouthGrounds(whitePaint, hedgeMat) {
  // the leaves are drawn at random, and what is built after this must look the same as before
  const seed = state.randomSeed;
  buildHedges(hedgeMat, SCENE.south.hedges);
  state.randomSeed = seed;
  for (const [from, to, width] of SCENE.south.greenhouses) buildGlasshouse(from, to, width, whitePaint);
  stackPlanks();
}
