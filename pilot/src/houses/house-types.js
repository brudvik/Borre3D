/**
 * @file Which houses count as old houses or outbuildings, their colours, and the windows read from photos.
 */
import { addMesh } from '../core/meshes.js';
import { mergeByPaint } from '../core/mixed-paint.js';
import { keepStill } from '../core/still-things.js';

/** Parts of ordinary houses, collected per 260 m tile. */
const sharedTiles = new Map();

/**
 * Name of the 260 m tile that a point is in.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export const sharedTileKey = (x, y) => Math.floor(x / 260) + ',' + Math.floor(y / 260);

/** Where the parts go while one tile is built by itself. Otherwise null. */
const gathering = { parts: null };

/**
 * Collects all parts that are made in one map, whatever tile they lie in.
 *
 * @param {Map} parts - by material
 * @param {Function} build - makes the parts
 */
export function gatherParts(parts, build) {
  gathering.parts = parts;
  try {
    build();
  } finally {
    gathering.parts = null;
  }
}

/**
 * Material map shared by all houses in the same 260 m tile.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function sharedTile(x, y) {
  if (gathering.parts) return gathering.parts;
  const k = sharedTileKey(x, y);
  if (!sharedTiles.has(k)) sharedTiles.set(k, new Map());
  return sharedTiles.get(k);
}

/**
 * The middle of a tile. Its meshes are measured from there: some kilometres from the origin, numbers of 32 bits are
 * too coarse for the shader of the window glass.
 *
 * @param {string} tile - its name
 * @returns {number[]} metres east and north
 */
const tileMiddle = (tile) => tile.split(',').map((index) => (Number(index) + 0.5) * 260);

/**
 * The shapes of a tile, one at a time.
 *
 * @param {string} tile - the name of the tile that they are measured from
 * @param {Map} parts - by material, in their places in the world
 * @returns {Generator<Array>} geometry and material
 */
export function* mergeTileParts(tile, parts) {
  const [east, north] = tileMiddle(tile);
  for (const [geometry, material] of mergeByPaint(parts)) {
    const { array } = geometry.attributes.position;
    for (let k = 0; k < array.length; k += 3) {
      array[k] -= east;
      array[k + 2] += north;
    }
    yield [geometry, material];
  }
}

/**
 * Puts such a shape where it belongs.
 *
 * @param {string} tile - the name of the tile
 * @param {THREE.BufferGeometry} geometry - from `mergeTileParts`
 * @param {THREE.Material} material - what it is made of
 * @param {Object} [range] - when it is shown, as in `keepStill`
 * @returns {Object} the thing, as from `keepStill`
 */
export function placeTilePart(tile, geometry, material, range) {
  const [east, north] = tileMiddle(tile);
  const mesh = addMesh(geometry, material, !material.userData.noShadow && !material.userData.isGlass);
  mesh.position.set(east, 0, -north);
  return keepStill(mesh, range);
}

/**
 * Turns the collected parts of all houses into meshes.
 *
 * @param {function(string): Object} [rangeOf] - when the meshes of a tile are shown, as in `keepStill`
 */
export function flushSharedTiles(rangeOf = () => ({})) {
  for (const [tile, parts] of sharedTiles)
    for (const [geometry, material] of mergeTileParts(tile, parts))
      placeTilePart(tile, geometry, material, rangeOf(tile));
  sharedTiles.clear();
}

/** Windows and doors read from photos, by house name. */
export const FACADES = DATA.facades;

/** Names of old houses, which get trim and windows with small panes. */
export const OLD_HOUSE = new RegExp(
  `^(${[
    'rodtak\\d?|villa_valm|hvitgaard|vaaning|floy|dragevilla|sveitser|hvit_ark|lite_hvitt|hvit_vest',
    'blodbok|hvit_nv2?|vei[12]|hjorne|stor[12]|langhus|sor[1-4]|v_gulvilla|v_gulfloy|v_rodgavl',
    'v_villa|v_hvitlite|v_langhvit|n_ved_kirken|n_sande1|n_k_uthus|n_hallgaard|n_hallhvit',
    'n_hall19|vold|vold_(langhus|tomanns|nord|sor|sorfloy|villa|vest)',
  ].join('|')})$`,
);

/** Names of outbuildings: no plinth, and few windows. The house by Vadlatun turned out to be a dwelling. */
export const OUTBUILDING = new RegExp(
  `^(?!n_k_uthus$).*(${[
    'uthus|bod|skur|skjul|garasje|laave|rodlite|gods|stabbur|n_g_|sorgar|stikk_gar|fjos|drift|n_a122b',
    'ved_kirken_b|hvit349|v_langtak|verksted|sor4[03]6|sande1b',
  ].join('|')})`,
);

/** Shades for each wall colour. The name of the house picks one of them. */
export const WALL_COLOURS = {
  white: ['#e6e3d8', '#e2dfd2', '#e8e6de'],
  yellow: ['#e2cf9c', '#ddc88f', '#e6d6ab'],
  red: ['#74353a', '#6d3132'],
  ochre: ['#a87f49'],
  brown: ['#4a3427'],
  untreated: ['#8b867c'],
  darkRed: ['#512c30'],
  redWhite: ['#e4e0d4'],
};

/** Colour of each kind of roof. */
export const ROOF_COLOURS = {
  redBrown: '#614741',
  red: '#784f47',
  grey: '#696765',
  greyBrown: '#5c514b',
  lightGrey: '#8b897f',
  darkGrey: '#55504f',
  green: '#7d8c78',
};
