/**
 * @file The terrain meshes that lie on top of each other, from the finest to the coarsest.
 *
 * Coarse terrain is lowered where there is finer terrain above it.
 */
import { SCENE } from '../core/helpers.js';
import { insideFar, insideNear, insidePark, isCovered, westTile } from '../core/terrain.js';

/**
 * How far a tile on the way to Skoppum or Horten is lowered at a point.
 *
 * @param {Object} tile - from SCENE.westTiles
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function lowerTile(tile, x, y) {
  const isBelow = insideNear(x, y, 2) || insidePark(x, y, 2) || (!tile.fine && westTile(x, y, 2)?.fine);
  return isBelow ? 14 : 0;
}

/** Every terrain mesh: the grid, the name of its picture, and how far it is lowered at a point. */
export const GROUND_LAYERS = [
  { grid: SCENE.nearTerrain, name: 'near', lowerBy: () => 0 },
  { grid: SCENE.parkTerrain, name: 'park', lowerBy: (x, y) => (insideNear(x, y, 4) ? 5 : 0) },
  ...SCENE.westTiles.map((tile) => ({
    grid: tile,
    name: tile.picture,
    lowerBy: (x, y) => lowerTile(tile, x, y),
  })),
  { grid: SCENE.farTerrain, name: 'far', lowerBy: (x, y) => (isCovered(x, y, 12) ? 6 : 0) },
  {
    grid: SCENE.wideTerrain,
    name: 'wide',
    lowerBy: (x, y) => (insideFar(x, y, 35) || isCovered(x, y, 35) ? 16 : 0),
  },
];
