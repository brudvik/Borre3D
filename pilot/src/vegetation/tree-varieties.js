/**
 * @file Which kind a broadleaved tree is, when the data only tell that it is one.
 */

/** Kinds of broadleaved trees, and the share up to each. Low trees are of other kinds than high ones. */
const VARIETIES = {
  low: [
    [0.34, 'rowan'],
    [0.56, 'linden'],
    [1, 'broadleaf'],
  ],
  high: [
    [0.22, 'ash'],
    [0.44, 'linden'],
    [0.56, 'oak'],
    [1, 'broadleaf'],
  ],
};

/** Metres that part low trees from high ones. */
const LOW_TREE = 6.5;

/**
 * The kind of a tree. The photos only tell broadleaves from conifers, so the kind of a broadleaf is assumed, and so is
 * which of the fruit trees that are in flower in May.
 *
 * @param {Array} tree - species in the data, metres east and north, and height
 * @returns {string} a key in TREE_TYPES
 */
export function treeVariety([kind, x, y, height]) {
  const chance = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
  if (kind == 'fruit') return chance < 0.5 ? 'appleInBloom' : 'apple';
  if (kind != 'broadleaf') return kind;
  return VARIETIES[height < LOW_TREE ? 'low' : 'high'].find(([share]) => chance < share)[1];
}
