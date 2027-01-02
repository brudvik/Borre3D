/**
 * @file The shore between Steinbrygga and Åsgårdstrand: two piers of tipped stone, one of concrete, and the boulders
 * along the beach.
 *
 * The outlines are measured in the aerial photo of 1960 (norgeibilder.no). Kartverket calls the southern stone pier
 * Fjugstadbrygga. Widerøe 010293 (10 June 1947) shows the row of boulders between the beach and the grass. How high the
 * piers are, and the deck of the concrete one, is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { layPebbles, layStones, stoneBetween } from '../outdoors/stones.js';
import { STONE } from '../shading/masonry.js';

/** The stone piers from the land: middle line, width at both ends, and height of the walkway. */
const STONE_PIERS = [
  {
    line: [
      [222, -2100.5],
      [262, -2102.5],
      [299, -2106.5],
    ],
    wide: [6, 5],
    top: 1.15,
  },
  {
    line: [
      [150, -1604.5],
      [172, -1610.5],
      [196, -1615],
      [216, -1618.8],
    ],
    wide: [4, 1.8],
    top: 0.75,
  },
];

/** The concrete pier: both ends, width and height. */
const BATHING_PIER = {
  ends: [
    [255, -2430.3],
    [283.5, -2427.2],
  ],
  wide: 2.4,
  top: 1.3,
};

/** The edge of the grass above the beach, where the boulders lie. */
const BOULDER_LINE = [
  [274, -818],
  [240, -853],
  [222, -904],
  [202, -947],
  [190, -980],
  [170, -1039],
  [150, -1104],
  [128, -1168],
  [119, -1194],
  [115, -1221],
  [110, -1260],
  [105, -1291],
];

/** Granite that has lain in the sea. */
const SHORE_GRANITE = '#a9a196';

/**
 * A boulder in the form that `layStones` takes.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} z - height of its middle
 * @param {number} size - metres
 */
function shoreBoulder(x, y, z, size) {
  const colour = linearColour(SHORE_GRANITE).multiplyScalar(stoneBetween(0.7, 1.1));
  return [x, y, z, size * 1.25, size * 0.75, size, stoneBetween(0, 6.3), 0.3, colour];
}

/**
 * A pier of tipped stone: a core with flat stones to walk on, and boulders down both sides.
 *
 * @param {Object} pier - one of `STONE_PIERS`
 */
export function tipStonePier({ line, wide, top }) {
  const stones = [];
  const core = paint('#8d867b', { kind: STONE.granite });
  const parts = line.length - 1;
  let step = 0;
  walkAlong(
    line,
    (x, y, long, angle, along) => {
      const width = wide[0] + ((wide[1] - wide[0]) * (Math.floor(step) + along)) / parts;
      const build = createBuilder(x, y, 0, angle);
      build.box(long + 0.3, top + 2.4, width * 0.62, core, 0, -2.75, 0);
      build.finish();
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.2, width * 0.36], heights: [top, top], along: 'x' });
      for (let i = 0; i < long * width * 1.7; i++) {
        const across = stoneBetween(-0.62, 0.62) * width;
        const forward = stoneBetween(-long / 2, long / 2);
        const out = Math.max(0, Math.abs(across) - width * 0.3);
        const size = stoneBetween(0.55, 1.15);
        // the stones on the walkway lie with their tops level with it
        const z = top - size * 0.36 - out * 0.75;
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        stones.push(
          shoreBoulder(x + cos * forward - sin * across, y + sin * forward + cos * across, z, size),
        );
      }
      if (along > 1 - 0.75 / Math.round(long)) step++;
    },
    4,
  );
  layStones(stones, 'boulder');
}

/** The concrete pier by Åsgårdstrand, on walls that stand in the sea. */
function castBathingPier() {
  const { ends, wide, top } = BATHING_PIER;
  const concrete = paint('#b9b5aa', { kind: STONE.concrete });
  walkAlong(
    ends,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle);
      build.box(long + 0.02, 0.35, wide, concrete, 0, top - 0.35, 0);
      build.box(0.6, top + 2.6, wide - 0.3, concrete, 0, -3, 0);
      build.finish();
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.1, wide / 2], heights: [top, top], along: 'x' });
    },
    4.8,
  );
}

/** Lays the boulders along the beach, and some in the shallows outside it. */
function layShoreBoulders() {
  const row = [];
  walkAlong(
    BOULDER_LINE,
    (x, y, long, angle) => {
      const sea = [-Math.sin(angle), Math.cos(angle)];
      for (const [near, far, smallest, largest, share] of [
        [-1, 1.5, 0.5, 1.3, 1],
        [1.5, 5, 0.3, 0.8, 0.6],
        [12, 45, 0.5, 1.2, 0.12],
      ]) {
        if (stoneBetween(0, 1) > share) continue;
        const out = stoneBetween(near, far);
        const [a, b] = [x + sea[0] * out, y + sea[1] * out];
        const size = stoneBetween(smallest, largest);
        const ground = groundHeight(a, b);
        if (ground > -0.7) row.push(shoreBoulder(a, b, ground + size * 0.16, size));
      }
    },
    1.3,
  );
  layStones(row, 'boulder');
  layPebbles(row, 2);
}

/** Builds what stands along the shore south of Steinbrygga. */
export function buildSouthShore() {
  STONE_PIERS.forEach(tipStonePier);
  castBathingPier();
  layShoreBoulders();
}
