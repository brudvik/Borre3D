/**
 * @file The two long beds of roses beside the path through the park at Semb, and the hedge on the edge of the terrace.
 *
 * The beds lie as in the aerial photo. The roses, with low flowers along the edges, are from K. Teigen's photos.
 */
import { createRandom } from '../core/random.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { buildHedges, createHedgeMaterial } from '../vegetation/hedges.js';

/** The middle of each bed, from the house to the sunken court. */
const ROSE_BEDS = [
  [
    [-481.6, 1893.05],
    [-537.3, 1900.35],
  ],
  [
    [-481.3, 1889.3],
    [-537, 1896.6],
  ],
];

/** The hedge above the bank on both sides of the stairs. */
const TERRACE_HEDGES = [
  [
    [-473.4, 1892],
    [-472.6, 1897],
    [-470.8, 1901.6],
    [-467.6, 1903.2],
    [-463.5, 1902.8],
  ],
  [
    [-473.6, 1886.9],
    [-473.7, 1881],
    [-472.4, 1877],
    [-469.4, 1874.4],
    [-464.5, 1873.2],
  ],
];

/** Plants the beds and the hedge. */
export function plantRoseGarden() {
  const random = createRandom(1910);
  const plants = [];
  for (const [i, [from, to]] of ROSE_BEDS.entries()) {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [ux, uy] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
    const put = (kind, d, out, size) =>
      plants.push([kind, from[0] + ux * d - uy * out, from[1] + uy * d + ux * out, size]);
    // the low flowers are on the side of the path in the middle
    const inner = i ? -1 : 1;
    for (let d = 0.3; d < long; d += 0.62) {
      put('rose', d + random() * 0.3, -inner * (0.42 + random() * 0.12), 0.8 + random() * 0.35);
      put('rose', d + 0.3 + random() * 0.3, random() * 0.24 - 0.12, 0.75 + random() * 0.35);
      put(random() < 0.6 ? 'marguerite' : 'fern', d + random() * 0.3, inner * (0.5 + random() * 0.12), 0.55);
    }
  }
  growPlants(plants, 80);
  const hedges = TERRACE_HEDGES.map((line) => [line, 1.05, 0.9]);
  buildHedges(createHedgeMaterial(), hedges);
}
