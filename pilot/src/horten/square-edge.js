/**
 * @file The south end of Torget, as two photos of the winter of 1961 show it: a low rail on iron legs under a row of
 * trees, a lamp like a mushroom in a clump of shrubs, and a garden with wire netting across the street.
 *
 * The camera of both photos was found from the fronts of the bank and the cinema. The trees and the shrubs are in the
 * aerial photo of 18 May 1964 too, and the line of the rail is laid after them. Colours are assumed.
 */
import { paint } from '../core/materials.js';
import { lightOutdoorLamp, outdoorLampGlass } from '../core/outdoor-lamps.js';
import { groundHeight } from '../core/terrain.js';
import { buildHedges, createHedgeMaterial } from '../vegetation/hedges.js';
import { fenceWithNetting } from './pond.js';
import { startOnSquare } from './square-furniture.js';

/** The low rail: its ends and the bend, in metres east and north. */
const KNEE_RAIL = [
  [1709.2, 3688.2],
  [1716.3, 3681.4],
  [1733.1, 3694.6],
];

/** How high the rail is, and how far it is from leg to leg. */
const [RAIL_TOP, RAIL_STEP] = [0.42, 1.2];

/** The lamp, and how high it is. */
const MUSHROOM_LAMP = [1734.5, 3694.4, 6.3];

/** The shrubs around the lamp: a line, the height and the width. */
const LAMP_SHRUBS = [
  [
    [1732.6, 3693.1],
    [1736.6, 3696.4],
  ],
  1.15,
  1.3,
];

/** The netting around the garden across the street, from the gatepost. */
const GARDEN_NETTING = [
  [1741.6, 3678.5],
  [1737.3, 3675.3],
  [1733, 3672.1],
];

/** Lays the rail: a flat bar, with two thin legs close together at every step. */
function layKneeRail() {
  const iron = paint('#3b3f3c', { roughness: 0.7 });
  for (let i = 1; i < KNEE_RAIL.length; i++) {
    const [[x0, y0], [x1, y1]] = [KNEE_RAIL[i - 1], KNEE_RAIL[i]];
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const count = Math.round(Math.hypot(x1 - x0, y1 - y0) / RAIL_STEP);
    for (let k = 0; k < count; k++) {
      const at = (share) => [x0 + ((x1 - x0) * share) / count, y0 + ((y1 - y0) * share) / count];
      const [near, far] = [groundHeight(...at(k)), groundHeight(...at(k + 1))];
      const long = Math.hypot(x1 - x0, y1 - y0) / count;
      const build = startOnSquare(...at(k + 0.5), angle);
      const middle = (near + far) / 2 - groundHeight(...at(k + 0.5));
      const tilt = Math.atan2(far - near, long);
      build.box(long + 0.03, 0.05, 0.07, iron, 0, middle + RAIL_TOP - 0.05, 0, 0, 0, tilt);
      for (const X of [-0.11, 0.11]) build.box(0.035, RAIL_TOP + 0.1, 0.035, iron, X, middle - 0.13, 0);
      build.box(0.25, 0.035, 0.035, iron, 0, middle + RAIL_TOP - 0.13, 0);
      build.obstruct(0, 0, long / 2, 0.12);
    }
  }
}

/** Raises the lamp: a pole that narrows upwards, a bowl of glass and a wide shade above it. */
function raiseMushroomLamp() {
  const [x, y, high] = MUSHROOM_LAMP;
  const build = startOnSquare(x, y, 0);
  const pole = paint('#6d7470', { roughness: 0.5 });
  const shade = paint('#8b918c', { roughness: 0.45, side: 2 });
  const turned = (profile, material) =>
    build.add(
      new THREE.LatheGeometry(
        profile.map(([r, Y]) => new THREE.Vector2(r, Y)),
        28,
      ),
      material,
      0,
      0,
      0,
    );
  build.add(new THREE.CylinderGeometry(0.1, 0.12, 1.1, 14), pole, 0, 0.5, 0);
  build.add(new THREE.CylinderGeometry(0.05, 0.085, high - 1.5, 12), pole, 0, 1 + (high - 1.5) / 2, 0);
  turned(
    [
      [0.05, high - 0.52],
      [0.15, high - 0.47],
      [0.27, high - 0.17],
    ],
    outdoorLampGlass(),
  );
  turned(
    [
      [0.7, high - 0.2],
      [0.68, high - 0.14],
      [0.4, high - 0.05],
      [0.14, high],
      [0.1, high + 0.1],
      [0, high + 0.12],
    ],
    shade,
  );
  lightOutdoorLamp([x, y, groundHeight(x, y) + high - 0.35], 1.6);
  build.obstruct(0, 0, 0.16, 0.16);
}

/** Sets the gatepost of concrete, with a cap, where the netting begins. */
function setGardenPost() {
  const [[x, y], [east, north]] = GARDEN_NETTING;
  const build = startOnSquare(x, y, Math.atan2(y - north, x - east));
  const concrete = paint('#a5a197', { roughness: 0.95 });
  build.box(0.34, 1.45, 0.34, concrete, 0.2, -0.3, 0);
  build.box(0.44, 0.1, 0.44, concrete, 0.2, 1.15, 0);
  build.box(0.3, 0.08, 0.3, concrete, 0.2, 1.25, 0);
  build.obstruct(0.2, 0, 0.22, 0.22);
}

/** Builds all of it. */
export function buildSquareEdge() {
  layKneeRail();
  raiseMushroomLamp();
  buildHedges(createHedgeMaterial(), [LAMP_SHRUBS]);
  setGardenPost();
  fenceWithNetting(GARDEN_NETTING, 1.35, '#33413a');
}
