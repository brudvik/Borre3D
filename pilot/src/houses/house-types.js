/**
 * @file Which houses count as old houses or outbuildings, their colours, and the windows read from photos.
 */
import { addMesh } from '../core/meshes.js';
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

/**
 * Material map shared by all houses in the same 260 m tile.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function sharedTile(x, y) {
  const k = sharedTileKey(x, y);
  if (!sharedTiles.has(k)) sharedTiles.set(k, new Map());
  return sharedTiles.get(k);
}

/**
 * Turns the collected parts of all houses into meshes.
 *
 * @param {function(string): Object} [rangeOf] - when the meshes of a tile are shown, as in `keepStill`
 */
export function flushSharedTiles(rangeOf = () => ({})) {
  for (const [tile, K] of sharedTiles) {
    // measured from the middle of the tile: some kilometres from the origin, numbers of 32 bits are too coarse for the
    // shader of the window glass
    const [east, north] = tile.split(',').map((index) => (Number(index) + 0.5) * 260);
    for (const [mat, l] of K) {
      let n = 0;
      for (const g of l) n += g.attributes.position.count;
      const p = new Float32Array(n * 3),
        q = new Float32Array(n * 3),
        u = new Float32Array(n * 2);
      let i = 0;
      for (const g of l) {
        p.set(g.attributes.position.array, i * 3);
        q.set(g.attributes.normal.array, i * 3);
        if (g.attributes.uv) u.set(g.attributes.uv.array, i * 2);
        i += g.attributes.position.count;
      }
      for (let k = 0; k < p.length; k += 3) {
        p[k] -= east;
        p[k + 2] += north;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      const mesh = addMesh(g, mat, !mat.userData.noShadow && !mat.userData.isGlass);
      mesh.position.set(east, 0, -north);
      keepStill(mesh, rangeOf(tile));
    }
  }
  sharedTiles.clear();
}

/** Windows and doors read from photos, by house name. */
export const FACADES = DATA.facades;

/** Names of old houses, which get trim and windows with small panes. */
export const OLD_HOUSE = new RegExp(
  `^(${[
    'rodtak\\d?|villa_valm|hvitgaard|vaaning|floy|dragevilla|sveitser|hvit_ark|lite_hvitt|hvit_vest',
    'blodbok|hvit_nv2?|vei[12]|hjorne|stor[12]|langhus|sor[1-4]|v_gulvilla|v_gulfloy|v_rodgavl',
    'v_villa|v_hvitlite|v_langhvit|n_ved_kirken|n_sande1|n_k_uthus|graatt|n_hallgaard|n_hallhvit',
    'n_hall19|vold|vold_(langhus|tomanns|nord|sor|sorfloy|villa|vest)',
  ].join('|')})$`,
);

/** Names of outbuildings: no plinth, and few windows. The house by Vadlatun turned out to be a dwelling. */
export const OUTBUILDING = new RegExp(
  `^(?!n_k_uthus$).*(${[
    'uthus|bod|skur|skjul|garasje|laave|rodlite|gods|stabbur|n_g_|anneks|sorgar|stikk_gar|fjos|drift|n_a122b',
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
