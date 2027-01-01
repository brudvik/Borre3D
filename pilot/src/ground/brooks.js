/**
 * @file Brooks: ribbons of water that follow a bed downhill. The beds are dug into the ground by the pipeline.
 */
import { LANDS } from '../core/helpers.js';
import { addMesh, buildGeometry } from '../core/meshes.js';

/** How much wider than its bed the water is drawn, so that the banks cut it off and not its own edge. */
const UNDER_BANK = 0.7;

/**
 * The ribbon of one brook, as triangles.
 *
 * @param {{line: number[][], half: number}} brook - metres east and north, height of the water, half the width
 */
function brookShape({ line, half }) {
  const reach = half + UNDER_BANK;
  const edges = line.map(([x, y, high], i) => {
    const [before, after] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const way = [after[0] - before[0], after[1] - before[1]];
    const long = Math.hypot(...way) || 1;
    const out = [(way[1] / long) * reach, (-way[0] / long) * reach];
    return [-1, 1].map((e) => [x + e * out[0], high, -(y + e * out[1])]);
  });
  const [positions, flat] = [[], []];
  for (let i = 1; i < edges.length; i++) {
    const [[a, b], [c, d]] = [edges[i - 1], edges[i]];
    for (const corner of [a, b, d, a, d, c]) {
      positions.push(...corner);
      flat.push(corner[0], corner[2]);
    }
  }
  const shape = buildGeometry(positions, flat);
  // the water runs so gently that it is as good as level
  const up = shape.attributes.position.array.map((_, i) => (i % 3 == 1 ? 1 : 0));
  shape.setAttribute('normal', new THREE.BufferAttribute(up, 3));
  return shape;
}

/**
 * Lays the water of all brooks.
 *
 * @param {THREE.Material} material - of the water
 */
export function layBrooks(material) {
  for (const { brooks = [] } of LANDS)
    for (const brook of brooks) addMesh(brookShape(brook), material, false, false);
}
