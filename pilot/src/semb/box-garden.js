/**
 * @file The box garden south of the main house at Semb: a round bed of roses in two rings of clipped box, inside a
 * border of roses between two low hedges. A woman of stone looks at it from the south, between two clipped columns.
 *
 * The lines are from the aerial photo, and the heights from K. Teigen's photo.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { STONE } from '../shading/masonry.js';
import { buildHedges, createHedgeMaterial } from '../vegetation/hedges.js';
import { carveRobedWoman } from './park-figures.js';
import { carvePedestal } from './stone-figures.js';

/** The middle of the round bed, and the radius of both rings. */
const [BOX_MIDDLE, BOX_RINGS] = [
  [-463.2, 1859.2],
  [2.95, 3.75],
];

/** The border on each side: the outer hedge from north to south, and the inner one back. */
const BOX_BORDERS = [
  {
    outer: [
      [-463, 1867.4],
      [-468.8, 1862.6],
      [-468.9, 1856.2],
      [-466.2, 1853.4],
      [-465.4, 1849.9],
    ],
    inner: [
      [-464.2, 1851.6],
      [-465, 1854],
      [-467.6, 1856.8],
      [-467.4, 1862],
      [-463, 1865.7],
    ],
  },
  {
    outer: [
      [-461.7, 1867.3],
      [-457.5, 1861.6],
      [-457.4, 1854.4],
      [-459.9, 1853.4],
      [-462.5, 1850.1],
    ],
    inner: [
      [-463, 1851.9],
      [-460.6, 1854.9],
      [-458.7, 1855.5],
      [-458.8, 1861],
      [-461.8, 1865.2],
    ],
  },
];

/** Balls and columns of clipped box and thuja: metres east and north, height and width. */
const CLIPPED = [
  [-464.9, 1868.3, 0.95, 0.9],
  [-459.9, 1867.9, 0.95, 0.9],
  [-470, 1849.6, 3.3, 1.25],
  [-458, 1848.6, 3.3, 1.25],
];

/** Women of stone on pedestals: metres east and north, and the point that each looks at. */
const PARK_STATUES = [
  [-464.8, 1846, BOX_MIDDLE],
  [-468.5, 1866.7, BOX_MIDDLE],
];

/** The marble of the women. */
const STATUE_STONE = paint('#dcd7c9', { kind: STONE.granite });

/**
 * A closed ring, in two halves so that the paths from north and south lead through it.
 *
 * @param {number} radius - metres
 * @param {number} gap - radians that each half is shorter at both ends
 */
function halfRings(radius, gap) {
  return [0, Math.PI].map((from) => {
    const line = [];
    for (let i = 0; i <= 18; i++) {
      const angle = from - Math.PI / 2 + gap + ((Math.PI - gap * 2) * i) / 18;
      line.push([BOX_MIDDLE[0] + Math.cos(angle) * radius, BOX_MIDDLE[1] + Math.sin(angle) * radius]);
    }
    return line;
  });
}

/** Roses in the round bed and between the hedges. */
function plantBoxRoses() {
  const random = createRandom(1858);
  const plants = [];
  for (let i = 0; i < 95; i++) {
    const [far, angle] = [Math.sqrt((i + 0.5) / 95) * 2.6, i * 2.39996];
    const at = [BOX_MIDDLE[0] + Math.cos(angle) * far, BOX_MIDDLE[1] + Math.sin(angle) * far];
    plants.push([random() < 0.7 ? 'rose' : 'marguerite', ...at, 0.6 + random() * 0.3]);
  }
  for (const { outer, inner } of BOX_BORDERS) {
    const back = [...inner].reverse();
    for (let i = 0; i + 1 < outer.length; i++) {
      const [ends, next] = [i, i + 1].map((k) => [0, 1].map((n) => (outer[k][n] + back[k][n]) / 2));
      const long = Math.hypot(next[0] - ends[0], next[1] - ends[1]);
      for (let d = 0.2; d < long; d += 0.32) {
        const at = [0, 1].map((n) => ends[n] + ((next[n] - ends[n]) * d) / long + (random() - 0.5) * 0.5);
        plants.push([random() < 0.75 ? 'rose' : 'fern', ...at, 0.55 + random() * 0.35]);
      }
    }
  }
  growPlants(plants, 70);
}

/** Lays out the garden. */
export function layBoxGarden() {
  const hedges = [];
  for (const { outer, inner } of BOX_BORDERS) hedges.push([[...outer, ...inner, outer[0]], 0.42, 0.36]);
  for (const line of halfRings(BOX_RINGS[1], 0.2)) hedges.push([line, 0.36, 0.34]);
  for (const line of halfRings(BOX_RINGS[0], 0)) hedges.push([line, 0.42, 0.36]);
  for (const [x, y, high, wide] of CLIPPED) {
    const half = wide * 0.35;
    hedges.push([
      [
        [x - half, y],
        [x + half, y],
      ],
      high,
      wide,
    ]);
  }
  buildHedges(createHedgeMaterial(), hedges);
  plantBoxRoses();
  for (const [x, y, [tx, ty]] of PARK_STATUES) {
    const build = createBuilder(x, y, groundHeight(x, y), 0);
    carvePedestal(build, STATUE_STONE, [0, -0.1, 0], [0.46, 1.1, 0.46]);
    carveRobedWoman(build, STATUE_STONE, [0, 1, 0], Math.atan2(tx - x, -(ty - y)));
    build.obstruct(0, 0, 0.32, 0.32);
    build.finish();
  }
}
