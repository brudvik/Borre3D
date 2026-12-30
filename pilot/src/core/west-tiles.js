/**
 * @file Finds the tile of detailed terrain at a point. This is asked millions of times while the model is built, so a
 * map tells which tiles there are in each square of the land.
 */
import { SCENE } from './helpers.js';

/** Metres across a square of the map. */
const TILE_SQUARE = 128;

/** Makes one number of the column and the row of a square. */
const squareKey = (i, j) => i * 65536 + j;

/** The tiles with their edges, in the order they are looked through: the first that covers a point is the finest. */
const TILE_EDGES = SCENE.westTiles.map((tile) => ({
  tile,
  west: tile.x0,
  east: tile.x0 + (tile.nx - 1) * tile.d,
  north: tile.y0,
  south: tile.y0 - (tile.ny - 1) * tile.d,
}));

/** The tiles that reach into each square, in the same order. */
const TILES_BY_SQUARE = new Map();
for (const edges of TILE_EDGES) {
  const [i0, i1] = [edges.west, edges.east].map((x) => Math.floor(x / TILE_SQUARE));
  const [j0, j1] = [edges.south, edges.north].map((y) => Math.floor(y / TILE_SQUARE));
  for (let i = i0; i <= i1; i++)
    for (let j = j0; j <= j1; j++) {
      const key = squareKey(i, j);
      if (!TILES_BY_SQUARE.has(key)) TILES_BY_SQUARE.set(key, []);
      TILES_BY_SQUARE.get(key).push(edges);
    }
}

/**
 * The finest tile on the way to Skoppum, Horten or Åsgårdstrand that covers a point, or undefined.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [margin] - margin in metres; negative widens the area
 * @param {boolean} [wholeTiles] - leave out the small, fine tiles at the bridges
 */
export function westTile(x, y, margin = 0, wholeTiles = false) {
  const square = squareKey(Math.floor(x / TILE_SQUARE), Math.floor(y / TILE_SQUARE));
  // a wider tile may reach into a square that it is not listed in
  const near = margin < 0 ? TILE_EDGES : TILES_BY_SQUARE.get(square);
  if (!near) return undefined;
  for (const { tile, west, east, north, south } of near)
    if (
      !(wholeTiles && tile.fine) &&
      x >= west + margin &&
      x <= east - margin &&
      y <= north - margin &&
      y >= south + margin
    )
      return tile;
  return undefined;
}
