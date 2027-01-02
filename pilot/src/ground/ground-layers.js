/**
 * @file The terrain meshes that lie on top of each other, from the finest to the coarsest.
 *
 * Coarse terrain is lowered where there is finer terrain above it.
 */
import { SCENE } from '../core/helpers.js';
import {
  EAST,
  HILL_COUNTRY,
  NORTH_COAST,
  WEST_COUNTRY,
  insideCrossing,
  insideFar,
  insideHills,
  insideNear,
  insidePark,
  insideWestCountry,
  insideWide,
  isCovered,
} from '../core/terrain.js';
import { westTile } from '../core/west-tiles.js';

/**
 * Is there another tile on top of a tile at a point and everywhere around it? Small, fine tiles lie on the whole ones,
 * and the tiles of Lystlunden on the one of the town.
 *
 * @param {Object} tile - from SCENE.westTiles
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function isBelowOther(tile, x, y) {
  const hasOther = (dx, dy) => {
    const top = westTile(x + dx, y + dy);
    return top && top != tile;
  };
  return hasOther(0, 0) && [-0.2, 0.2].every((dx) => [-0.2, 0.2].every((dy) => hasOther(dx, dy)));
}

/**
 * How far a tile on the way to Skoppum or Horten is lowered at a point.
 *
 * The points of the small, fine tiles and of the village lie on the same lines as the tiles with 2 metres between the
 * points, so these can go down right behind the border.
 *
 * @param {Object} tile - from SCENE.westTiles
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function lowerTile(tile, x, y) {
  const margin = tile.d == 2 ? 0.1 : 2;
  const isBelow = insideNear(x, y, margin) || insidePark(x, y, 2) || (!tile.fine && isBelowOther(tile, x, y));
  return isBelow ? 14 : 0;
}

/**
 * Is there finer terrain than that of the shore, well inside its border?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function isInMoss(x, y) {
  const { x0, y0, nx, ny, d } = EAST.town;
  const margin = EAST.shore.d + 5;
  return (
    x > x0 + margin && x < x0 + (nx - 1) * d - margin && y < y0 - margin && y > y0 - (ny - 1) * d + margin
  );
}

/** Every terrain mesh: the grid, the name of its picture, and how far it is lowered at a point. */
export const GROUND_LAYERS = [
  { grid: SCENE.crossingTerrain, name: 'crossing', lowerBy: () => 0 },
  { grid: SCENE.nearTerrain, name: 'near', lowerBy: (x, y) => (insideCrossing(x, y, 0.1) ? 14 : 0) },
  {
    grid: SCENE.parkTerrain,
    name: 'park',
    lowerBy: (x, y) => (insideCrossing(x, y, 0.1) ? 14 : insideNear(x, y, 4) ? 5 : 0),
  },
  ...SCENE.westTiles.map((tile) => ({
    grid: tile,
    name: tile.picture,
    lowerBy: (x, y) => lowerTile(tile, x, y),
  })),
  { grid: SCENE.farTerrain, name: 'far', lowerBy: (x, y) => (isCovered(x, y, 12) ? 6 : 0) },
  {
    grid: SCENE.wideTerrain,
    name: 'wide',
    lowerBy: (x, y) => (insideFar(x, y, 35) || isCovered(x, y, 35) || !insideWide(x, y, 1) ? 16 : 0),
  },
  {
    grid: HILL_COUNTRY,
    name: 'solhoiden-wide',
    lowerBy: (x, y) => (isCovered(x, y, 35) ? 16 : 0),
  },
  {
    grid: NORTH_COAST,
    name: 'north-coast',
    lowerBy: (x, y) => (insideHills(x, y, 1) || isCovered(x, y, 35) ? 16 : 0),
  },
  {
    grid: WEST_COUNTRY,
    name: 'west-country',
    lowerBy: (x, y) => (!insideWestCountry(x - 1, y + 1) || isCovered(x, y, 35) ? 16 : 0),
  },
  {
    grid: SCENE.aasgaardstrandTerrain,
    name: 'aasgaardstrand-wide',
    lowerBy: (x, y) => (isCovered(x, y, 35) ? 16 : 0),
  },
  { grid: EAST.town, name: 'moss-town', lowerBy: (x, y) => (isCovered(x, y, 21) ? 14 : 0) },
  { grid: EAST.shore, name: 'east', lowerBy: (x, y) => (isInMoss(x, y) ? 20 : 0) },
];
