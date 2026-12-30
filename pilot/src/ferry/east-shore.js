/**
 * @file The houses on the other side of the fjord, on Jeløya and in Moss, and the ferry quay there.
 *
 * The houses are those on today's map that can be seen in the aerial photos of 1955 and 1960. Heights and colours are
 * assumed. The terrain is built with the rest of the ground.
 */
import { createBuilder } from '../core/builder.js';
import { obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { EAST, groundHeight } from '../core/terrain.js';
import { westTile } from '../core/west-tiles.js';
import { buildSimpleHouses } from '../houses/distant-houses.js';
import { buildMossQuay } from './moss-quay.js';

/** The houses are drawn in squares of this many metres. */
const EAST_SQUARE = 700;

/** The houses are drawn when the visitor is east of this, and the quay when nearer than this, in metres. */
const EAST_SIGHT = { houses: 3600, quay: 1500 };

/** Houses, and the things on the quay. */
const eastGroups = { houses: new THREE.Group(), quay: new THREE.Group() };

/**
 * Builds the houses and the quay.
 */
export function buildEastShore() {
  const squares = new Map();
  for (const house of EAST.houses) {
    const key = [0, 1].map((i) => Math.floor(house[i] / EAST_SQUARE)).join();
    if (!squares.has(key)) squares.set(key, []);
    squares.get(key).push(house);
  }
  const isNear = ([x, y]) => !!westTile(x, y);
  for (const houses of squares.values()) eastGroups.houses.add(buildSimpleHouses(houses, isNear));
  for (const [x, y, angle, length, width] of EAST.houses.filter(isNear))
    obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
  const parts = new Map();
  buildMossQuay(parts);
  createBuilder(0, 0, 0, 0, parts).finish(eastGroups.quay);
  scene.add(eastGroups.houses, eastGroups.quay);
}

/**
 * Plants the trees in the gardens and along the roads of Moss, each where there is a dark spot in the aerial photo.
 *
 * @param {Object} simpleTrees - simple tree models
 */
export function plantEastTrees(simpleTrees) {
  const trees = new THREE.InstancedMesh(...simpleTrees.broadleaf, EAST.trees.length);
  const spot = new THREE.Object3D();
  EAST.trees.forEach(([x, y, height], i) => {
    spot.position.set(x, groundHeight(x, y) - 0.4, -y);
    spot.rotation.y = x;
    spot.scale.set(height * 1.1, height, height * 1.1);
    spot.updateMatrix();
    trees.setMatrixAt(i, spot.matrix);
  });
  trees.frustumCulled = false;
  eastGroups.houses.add(trees);
}

/**
 * Shows only what can be seen from where the visitor is.
 */
export function showEastShore() {
  eastGroups.houses.visible = state.x > EAST_SIGHT.houses;
  eastGroups.quay.visible = Math.hypot(state.x - 11440, state.y - 4600) < EAST_SIGHT.quay;
}
