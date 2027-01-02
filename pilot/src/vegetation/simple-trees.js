/**
 * @file Simple trees for the woods and for the distance. Every tree is drawn as a simple spruce or a simple broadleaf,
 * with the colour and the width of its own kind.
 */
import { linearColour, paint } from '../core/materials.js';
import { addInSquares } from '../core/squares.js';
import { TREE_TYPES } from './tree-types.js';

/** Stem of a tree far away, one unit high like the crown. */
export const DISTANT_STEM = new THREE.CylinderGeometry(0.012, 0.024, 0.5, 5).translate(0, 0.25, 0);

/** Stems are left out when they are farther away than this, in metres: then they are less than a pixel wide. */
const STEM_SIGHT = 1300;

/** Which simple model a kind of tree is drawn as. */
const modelOf = (kind) => (kind == 'spruce' || kind == 'conifer' ? 'spruce' : 'broadleaf');

/** The leaves of a kind of tree, in linear light. */
const leafTone = ({ leafColours }) => linearColour(leafColours[1]);

/** How a simple tree differs from the model that it is drawn as: the colour and the width. */
const SIMPLE_LOOKS = Object.fromEntries(
  Object.entries(TREE_TYPES).map(([name, type]) => {
    const drawnAs = TREE_TYPES[modelOf(name)];
    const [own, model] = [leafTone(type), leafTone(drawnAs)];
    const tone = new THREE.Color(own.r / model.r, own.g / model.g, own.b / model.b);
    return [name, { tone, wide: type.crownWidth / drawnAs.crownWidth }];
  }),
);

/** Helpers for the places and the colours. */
const [treeSpot, treeTint] = [new THREE.Object3D(), new THREE.Color()];

/**
 * Plants simple trees, square by square.
 *
 * @param {Object} simpleTrees - simple tree models
 * @param {Object[]} trees - for each: the kind `n`, metres east and north `x` and `y`, height above the sea `z`, height
 *   `h`, how much wider than high `w`, and how light it is `f`
 * @param {Object} [options] - as in `addInSquares`, and `wider`: how much wider they are drawn
 * @returns {{squares: Object[], spots: Array[]}} the squares, and for each tree the meshes with their numbers in them
 */
export function plantSimpleTrees(simpleTrees, trees, { wider = 1, ...options } = {}) {
  const [squares, spots] = [[], trees.map(() => [])];
  for (const model of ['spruce', 'broadleaf']) {
    const members = trees.flatMap(({ n }, i) => (modelOf(n) == model ? [i] : []));
    if (!members.length) continue;
    const crowns = new THREE.InstancedMesh(...simpleTrees[model], members.length);
    const stems = new THREE.InstancedMesh(DISTANT_STEM, paint('#4a4037'), members.length);
    members.forEach((member, i) => {
      const { n, x, y, z, h, w, f } = trees[member];
      const { tone, wide } = SIMPLE_LOOKS[n];
      treeSpot.position.set(x, z, -y);
      treeSpot.rotation.y = (x * 7 + y * 3) % (Math.PI * 2);
      treeSpot.scale.set(h * w * wide * wider, h, h * w * wide * wider);
      treeSpot.updateMatrix();
      for (const mesh of [crowns, stems]) mesh.setMatrixAt(i, treeSpot.matrix);
      crowns.setColorAt(i, treeTint.setRGB(f * 1.02, f, f * 0.95).multiply(tone));
    });
    for (const mesh of [crowns, stems]) {
      const nearer = Math.min(options.nearer ?? Infinity, STEM_SIGHT);
      const spread = addInSquares(mesh, mesh == crowns ? options : { ...options, nearer, castsFar: false });
      squares.push(...spread.squares);
      spread.spots.forEach((spot, i) => spots[members[i]].push(spot));
    }
  }
  return { squares, spots };
}
