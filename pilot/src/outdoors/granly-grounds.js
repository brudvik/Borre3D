/**
 * @file What stood around Granly skole in May 1960: the bicycles of the pupils, and Sjøblom's nursery next door.
 *
 * Houses, trees, fences and poles around the school are in the data, from `pipeline/config/granly.json`.
 */
import { SCENE } from '../core/helpers.js';
import { chimneyBrick } from '../core/building-parts.js';
import { addBox, addMesh, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { parkBicycles } from './bicycles.js';
import { buildGlasshouse } from './greenhouses.js';

/** The row of bicycles along the north fence, from one end to the other. */
const BICYCLE_ROW = [
  [327, 1744],
  [361.5, 1739.3],
];

/**
 * Builds the grounds.
 *
 * @param {THREE.Material} whitePaint - white paint
 * @param {THREE.Material} hedgeMat - material of the hedges
 */
export function buildGranlyGrounds(whitePaint, hedgeMat) {
  const { bushes, greenhouses, greenhouseChimney } = SCENE.granly;
  parkBicycles(...BICYCLE_ROW);
  for (const [from, to, width, whitewashed] of greenhouses)
    buildGlasshouse(from, to, width, whitePaint, whitewashed);
  const [x, y, height] = greenhouseChimney;
  addBox(x, y, groundHeight(x, y) - 0.3, 0.75, height + 0.3, 0.75, 0, chimneyBrick);
  obstacles.push([x, y, 0, 0.6, 0.6]);
  for (const [east, north, size] of bushes) {
    const bush = addMesh(new THREE.IcosahedronGeometry(size / 2, 2), hedgeMat);
    bush.position.set(east, groundHeight(east, north) + size * 0.42, -north);
    obstacles.push([east, north, 0, size / 2, size / 2]);
  }
}
