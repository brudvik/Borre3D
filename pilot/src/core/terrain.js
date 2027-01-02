/**
 * @file Terrain heights: grids of different resolution, looked up from the finest to the coarsest.
 */
import { levelBarnYard } from './barn-yard.js';
import { levelGardens, levelHarbour, MOLE_BASIN } from './harbour-ground.js';
import { SCENE } from './helpers.js';
import { STANDING_HOUSES } from './period.js';
import { westTile } from './west-tiles.js';

/**
 * Decodes a base64 string of 16-bit heights in centimetres.
 *
 * @param {string} base64 - encoded heights
 */
function decodeHeights(base64) {
  const s = atob(base64),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return new Int16Array(u.buffer);
}

/** The other side of the fjord, from east.json: the grids `town` and `shore`, and houses. */
export const EAST = DATA.east;

/** The coarse terrain around Solhøiden, north of the wide landscape. */
export const HILL_COUNTRY = DATA['solhoiden-land'].around;

/** The coarse terrain along the fjord north of the wide landscape: Nykirke, Falkensten and the islands. */
export const NORTH_COAST = DATA['islands-land'].coast;

/** The coarse terrain west of the wide landscape, around Nykirke and Kopstad. */
export const WEST_COUNTRY = DATA['west-country'];

/** Levelled gardens in Åsgårdstrand, from the files of the houses. */
const LEVELLED = STANDING_HOUSES.flatMap(({ garden }) => garden?.level ?? []);

/** Height of the seabed out in the fjord and around Bastøy in the coarse grids, in centimetres. */
const FJORD_BED = -600;

/**
 * Takes Bastøy and the skerries out of a coarse grid. They have finer terrain of their own, with sea around it.
 *
 * @param {Object} grid - terrain grid
 */
function sinkIsland({ x0, y0, nx, ny, d, H }) {
  const [west, south, east, north] = DATA['bastoy-land'].area;
  for (let j = Math.max(0, Math.ceil((y0 - north) / d)); j < ny && y0 - j * d > south; j++)
    for (let i = Math.max(0, Math.ceil((west - x0) / d)); i < nx && x0 + i * d < east; i++)
      H[j * nx + i] = Math.min(H[j * nx + i], FJORD_BED);
}

for (const g of [
  SCENE.crossingTerrain,
  SCENE.nearTerrain,
  SCENE.farTerrain,
  SCENE.parkTerrain,
  SCENE.wideTerrain,
  SCENE.aasgaardstrandTerrain,
  HILL_COUNTRY,
  NORTH_COAST,
  WEST_COUNTRY,
  ...SCENE.westTiles,
  EAST.town,
  EAST.shore,
]) {
  g.H = decodeHeights(g.h);
  levelHarbour(g);
  levelGardens(g, [MOLE_BASIN, ...LEVELLED]);
  levelBarnYard(g);
}

/** Water in the coarse grids is no higher than this, in centimetres: the laser has measured waves in some places. */
const HIGHEST_WAVE = 35;

/**
 * Gives the fjord a depth in a coarse grid that has only the surface of the water. The points along the shore are kept.
 *
 * @param {Object} grid - terrain grid
 * @param {boolean} hasBed - true for a grid that has a depth, where only the false islets are taken away
 */
function deepenFjord({ nx, ny, H }, hasBed) {
  const around = [-nx - 1, -nx, 1 - nx, -1, 1, nx - 1, nx, nx + 1];
  const isWater = Array.from(H, (height) => height <= HIGHEST_WAVE);
  const isWet = (k) => isWater[k] ?? true; // north of the grid the fjord goes on
  const inner = Array.from({ length: nx * (ny - 1) }, (_, k) => k);
  // one or two high points alone in the water are a boat or a wave
  const lone = inner.filter((k) => !isWater[k] && around.filter((step) => !isWet(k + step)).length < 2);
  for (const k of lone) isWater[k] = true;
  for (const k of hasBed ? lone : inner)
    if (isWater[k] && around.every((step) => isWet(k + step))) H[k] = FJORD_BED;
}
for (const grid of [SCENE.wideTerrain, SCENE.farTerrain]) deepenFjord(grid, false);
deepenFjord(SCENE.aasgaardstrandTerrain, true);
for (const grid of [SCENE.wideTerrain, SCENE.aasgaardstrandTerrain, EAST.shore]) sinkIsland(grid);

/** West edge of the detailed terrain. */
export const NEAR_X = SCENE.nearTerrain.x0;

/** North edge of the detailed terrain. */
export const NEAR_Y = SCENE.nearTerrain.y0;

/** Width of the detailed terrain in metres. */
export const NEAR_WIDTH = (SCENE.nearTerrain.nx - 1) * SCENE.nearTerrain.d;

/** Depth of the detailed terrain in metres. */
export const NEAR_DEPTH = (SCENE.nearTerrain.ny - 1) * SCENE.nearTerrain.d;

/**
 * Height in metres at a point, interpolated between the four nearest grid points.
 *
 * @param {Object} grid - terrain grid
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function sampleGrid(grid, x, y) {
  const i = (x - grid.x0) / grid.d,
    j = (grid.y0 - y) / grid.d,
    a = Math.max(0, Math.min(grid.nx - 2, Math.floor(i))),
    b = Math.max(0, Math.min(grid.ny - 2, Math.floor(j))),
    u = Math.min(1, Math.max(0, i - a)),
    v = Math.min(1, Math.max(0, j - b)),
    k = b * grid.nx + a,
    H = grid.H;
  return (
    ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + grid.nx] * (1 - u) + H[k + grid.nx + 1] * u) * v) /
    100
  );
}

/**
 * Is the point inside the detailed terrain around the church?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 */
export function insideNear(x, y, margin = 0) {
  return (
    x > NEAR_X + margin &&
    x < NEAR_X + NEAR_WIDTH - margin &&
    y > NEAR_Y - NEAR_DEPTH + margin &&
    y < NEAR_Y - margin
  );
}

/**
 * Is the point inside the fine terrain around the level crossing on Raveien?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 */
export function insideCrossing(x, y, margin = 0) {
  const { x0, y0, nx, ny, d } = SCENE.crossingTerrain;
  return (
    x > x0 + margin && x < x0 + (nx - 1) * d - margin && y < y0 - margin && y > y0 - (ny - 1) * d + margin
  );
}

/** West edge of the park terrain. */
export const PARK_X = SCENE.parkTerrain.x0;

/** North edge of the park terrain. */
export const PARK_Y = SCENE.parkTerrain.y0;

/** Width of the park terrain in metres. */
export const PARK_WIDTH = (SCENE.parkTerrain.nx - 1) * SCENE.parkTerrain.d;

/** Depth of the park terrain in metres. */
export const PARK_DEPTH = (SCENE.parkTerrain.ny - 1) * SCENE.parkTerrain.d;

/**
 * Is the point inside the terrain of Borreparken?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 */
export function insidePark(x, y, margin = 0) {
  return (
    x > PARK_X + margin &&
    x < PARK_X + PARK_WIDTH - margin &&
    y > PARK_Y - PARK_DEPTH + margin &&
    y < PARK_Y - margin
  );
}

/**
 * Is the point where the visitor can walk: the village, Borreparken, or the way to Skoppum?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 */
export function insideDetailed(x, y, margin = 0) {
  if (insideNear(x, y, margin) || insidePark(x, y, margin) || westTile(x, y, margin)) return true;
  // near the edge of a tile, but with another tile beside it
  return margin > 0 && isCovered(x, y, margin);
}

/**
 * Is there detailed terrain at the point and everywhere around it?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} reach - metres around the point
 */
export function isCovered(x, y, reach) {
  return [-reach, 0, reach].every((a) => [-reach, 0, reach].every((b) => insideDetailed(x + a, y + b)));
}

/**
 * Is the point inside the coarser terrain around the village?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 */
export function insideFar(x, y, margin = 0) {
  return (
    x > SCENE.farTerrain.x0 + margin &&
    x < SCENE.farTerrain.x0 + (SCENE.farTerrain.nx - 1) * 20 - margin &&
    y < SCENE.farTerrain.y0 - margin &&
    y > SCENE.farTerrain.y0 - (SCENE.farTerrain.ny - 1) * 20 + margin
  );
}

/**
 * Is the point in the wide landscape north of the one towards Åsgårdstrand, which begins where the wide one ends?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 */
export function insideWide(x, y, margin = 0) {
  return y > SCENE.aasgaardstrandTerrain.y0 - margin;
}

/**
 * Is the point in the coarse terrain around Solhøiden?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres
 */
export function insideHills(x, y, margin = 0) {
  const { x0, y0, nx, ny, d } = HILL_COUNTRY;
  return x < x0 + (nx - 1) * d - margin && y < y0 - margin && y > y0 - (ny - 1) * d;
}

/**
 * The coarse terrain north of the wide landscape at a point.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
const northGrid = (x, y) => (insideHills(x, y) ? HILL_COUNTRY : NORTH_COAST);

/**
 * Is the point in the coarse terrain west of all the others?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function insideWestCountry(x, y) {
  const { x0, y0 } = SCENE.wideTerrain;
  return y > WEST_COUNTRY.y0 - (WEST_COUNTRY.ny - 1) * WEST_COUNTRY.d && x < (y > y0 ? NORTH_COAST.x0 : x0);
}

/**
 * The terrain on the other side of the fjord at a point.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function eastGrid(x, y) {
  const { x0, y0, nx, ny, d } = EAST.town;
  const isInTown = x > x0 && x < x0 + (nx - 1) * d && y < y0 && y > y0 - (ny - 1) * d;
  return isInTown ? EAST.town : EAST.shore;
}

/**
 * Height of the ground in metres at a point, from the finest grid that covers it.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function groundHeight(x, y) {
  if (insideCrossing(x, y)) return sampleGrid(SCENE.crossingTerrain, x, y);
  if (insideNear(x, y)) return sampleGrid(SCENE.nearTerrain, x, y);
  if (insidePark(x, y)) return sampleGrid(SCENE.parkTerrain, x, y);
  if (x > EAST.shore.x0) return sampleGrid(westTile(x, y) ?? eastGrid(x, y), x, y);
  if (insideWestCountry(x, y)) return sampleGrid(westTile(x, y) ?? WEST_COUNTRY, x, y);
  const north = y > SCENE.wideTerrain.y0 ? northGrid(x, y) : SCENE.wideTerrain;
  const wide = insideWide(x, y) ? north : SCENE.aasgaardstrandTerrain;
  return sampleGrid(westTile(x, y) ?? (insideFar(x, y) ? SCENE.farTerrain : wide), x, y);
}
