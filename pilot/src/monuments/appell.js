/**
 * @file The monument to the fallen by the cinema in Horten: «Appell» by Odd Hilt on her block of granite, and behind
 * her the two stones with 104 names, beds, benches and flagpoles. Everything is measured in a postcard by Mittet.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildWhiteBench } from '../crossroads/white-benches.js';
import { startHouse } from '../horten/drawn-house.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';
import { raiseFigure } from './cast-figures.js';
import { FALLEN_OF_HORTEN } from './fallen-of-horten.js';
import { writeOnStone } from './stone-letters.js';
import { layWreath, plantMonumentBed, slopeAround } from './wreaths.js';

/** Pale granite with rough sides. */
const HEWN_GRANITE = paint('#bfaea2', { kind: STONE.freshGranite, roughness: 0.95 });

/** The face of the stones, which was cut smooth for the names. */
const SMOOTH_GRANITE = paint('#cbc7bc', { roughness: 0.85 });

/** The two stones: metres east and north, and the direction. They turn a little towards each other. */
const NAME_STONES = [
  [1774.7, 3736, 1.05],
  [1779.4, 3739.5, 0.62],
];

/** The benches behind the stones and the two flagpoles: metres east and north, and direction or height. */
const [MONUMENT_BENCHES, MONUMENT_POLES] = [
  [
    [1775.5, 3738.9, 0.847],
    [1777, 3740.6, 0.847],
    [1780.9, 3742.6, 0.847],
    [1782.2, 3744.1, 0.847],
  ],
  [
    [1772.9, 3734.4, 7.6],
    [1779.6, 3742.6, 7.6],
  ],
];

/**
 * A stone with names in two columns.
 *
 * @param {number[]} place - from NAME_STONES
 * @param {string[]} names - from FALLEN_OF_HORTEN
 */
function raiseNameStone([x, y, angle], names) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const [wide, high] = [0.95, 1.62];
  build.box(wide, high + 0.5, 0.26, HEWN_GRANITE, 0, -0.5, 0);
  build.box(wide - 0.02, high - 0.03, 0.02, SMOOTH_GRANITE, 0, 0, 0.13);
  const lines = names.flatMap((row, i) =>
    row.split(' | ').map((name, k) => {
      const side = (k ? 1 : -1) * 0.226;
      return [name, 0.275 + i * 0.0412, 0.0265, Math.min(0.45, name.length * 0.0178), side];
    }),
  );
  const font = '600 # "Arial Narrow",Arial,sans-serif';
  writeOnStone(build, { wide, high, at: [0, high / 2, 0.142], dots: 1150, colour: '#3b3936', font }, [
    ['FALT FOR SITT LAND', 0.11, 0.055, 0.6],
    ['1940 – 1945', 0.195, 0.055, 0.35],
    ...lines,
  ]);
  plantMonumentBed(build, 0.42, 1.1, { level: slopeAround([x, y, angle]) });
  build.obstruct(0, 0, 1.1, 1.1);
}

/**
 * Builds the monument.
 */
export function raiseAppell() {
  const { build, box } = startHouse('HORTEN-032');
  const [wide, high, size] = [0.92, 0.95, 1.08];
  build.box(wide, high + 0.5, 0.86, HEWN_GRANITE, 0, -0.5, 0);
  // the letters stand out from the stone, so they have a shadow below
  const field = { wide: 0.8, high: 0.3, at: [0, high - 0.17, 0.434], font: '700 # Arial,sans-serif' };
  writeOnStone(build, { ...field, colour: '#7c776c' }, [['ALT FOR NORGE', 0.157, 0.105, 0.68, 0.005]]);
  writeOnStone(build, { ...field, at: [0, high - 0.17, 0.437], colour: '#efece3' }, [
    ['ALT FOR NORGE', 0.15, 0.105, 0.68],
  ]);
  const [x, y, angle, , , base] = box;
  raiseFigure('appell', [x, y, base + high], angle, size);
  const level = slopeAround(box);
  plantMonumentBed(build, 0.48, 1.35, { level });
  layWreath(build, [0.12, level(0.12, 0.74) + 0.05, 0.74], 0);
  build.obstruct(0, 0, 1.35, 1.35);
  for (const [i, place] of NAME_STONES.entries()) raiseNameStone(place, FALLEN_OF_HORTEN[i]);
  for (const place of MONUMENT_BENCHES) buildWhiteBench(place, paint('#5b4a38', { kind: 1 }));
  for (const [east, north, tall] of MONUMENT_POLES) {
    const pole = createBuilder(east, north, groundHeight(east, north), 0, sharedTile(east, north));
    pole.add(new THREE.CylinderGeometry(0.04, 0.075, tall, 10), whitePaint, 0, tall / 2 - 0.1, 0);
    pole.add(new THREE.SphereGeometry(0.075, 10, 8), whitePaint, 0, tall - 0.05, 0);
    obstacles.push([east, north, 0, 0.1, 0.1]);
  }
}
