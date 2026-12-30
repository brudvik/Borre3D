/**
 * @file The stairs from the terrace at Semb down to the park: white cheeks that end in a curl, two pairs of stone
 * children at the top, urns with flowers at the foot, and a white sphinx on the lawn on each side.
 *
 * From K. Teigen's photos in the album of the Eyde family.
 */
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { STONE } from '../shading/masonry.js';
import { layParkSteps } from './park-axis.js';
import { carveChildren, carveSphinx } from './park-figures.js';
import { carvePedestal } from './stone-figures.js';
import { shapeUrn } from './urns.js';

/** White plaster and paint, the steps, and the grey stone of the children. */
const STAIR_STONES = {
  white: paint('#ece9df', { kind: 5 }),
  steps: paint('#b4b0a4', { kind: STONE.granite }),
  children: paint('#a8a294', { kind: STONE.granite }),
};

/** Heights at the top and the foot, where they are along the line, and half the width between the cheeks. */
const [TERRACE_TOP, LAWN_LEVEL, STAIR_TOP, STAIR_FOOT, STAIR_HALF] = [24.08, 21.62, 67.2, 62, 1.25];

/**
 * A cheek beside the stairs, which ends in a curl in front of the lowest step.
 *
 * @param {Object} build - builder
 * @param {number} side - 1 in the north, and -1 in the south
 */
function buildCheek(build, side) {
  const [inner, wide] = [side * STAIR_HALF, 0.34];
  const shape = new THREE.Shape();
  shape.moveTo(0, LAWN_LEVEL - 0.5);
  shape.lineTo(0, TERRACE_TOP + 0.16);
  const long = STAIR_TOP - STAIR_FOOT;
  shape.lineTo(long * 0.82, LAWN_LEVEL + 0.78);
  shape.bezierCurveTo(
    long * 0.95,
    LAWN_LEVEL + 0.42,
    long,
    LAWN_LEVEL + 0.34,
    long + 0.75,
    LAWN_LEVEL + 0.34,
  );
  shape.lineTo(long + 0.75, LAWN_LEVEL - 0.5);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: wide, bevelEnabled: false, curveSegments: 10 });
  // from the drawing, where the stairs go down along x, to the line, where they go down along -Z
  build.add(geometry, STAIR_STONES.white, inner + (side > 0 ? wide : 0), 0, STAIR_TOP, 0, Math.PI / 2);
  build.obstruct(inner + (side * wide) / 2, (STAIR_TOP + STAIR_FOOT) / 2, wide / 2, long / 2);
}

/**
 * Builds the stairs with all that stands around them.
 *
 * @param {Object} axis - from alongParkAxis
 */
export function buildParkStairs(axis) {
  const { build, toWorld } = axis;
  const { white, steps, children } = STAIR_STONES;
  layParkSteps(axis, steps, [0, STAIR_HALF], [STAIR_TOP, STAIR_FOOT], [TERRACE_TOP, LAWN_LEVEL]);
  build.box(STAIR_HALF * 2 + 0.7, 0.3, 0.45, white, 0, TERRACE_TOP - 0.28, STAIR_TOP + 0.2);
  const flowers = [];
  for (const side of [-1, 1]) {
    buildCheek(build, side);
    const X = side * (STAIR_HALF + 0.36);
    carvePedestal(build, white, [X, TERRACE_TOP - 0.1, STAIR_TOP + 0.1], [0.74, 1, 0.74]);
    // they turn a little towards each other, and look out over the park
    carveChildren(build, children, [X, TERRACE_TOP + 0.9, STAIR_TOP + 0.14], Math.PI + side * 0.75, side);
    build.obstruct(X, STAIR_TOP + 0.1, 0.4, 0.4);
    const out = side * (STAIR_HALF + 0.72);
    carvePedestal(build, white, [out, LAWN_LEVEL - 0.1, STAIR_FOOT - 0.35], [0.62, 0.55, 0.62]);
    shapeUrn(build, white, [out, LAWN_LEVEL + 0.45, STAIR_FOOT - 0.35], 0.62);
    build.obstruct(out, STAIR_FOOT - 0.35, 0.36, 0.36);
    const [ux, uy] = toWorld(out, STAIR_FOOT - 0.35);
    for (let i = 0; i < 6; i++) {
      const at = [ux + Math.cos(i * 1.05) * 0.14, uy + Math.sin(i * 1.05) * 0.14];
      flowers.push(['marigold', ...at, 0.5, LAWN_LEVEL + 0.95]);
    }
    const lying = [side * 7, STAIR_FOOT - 1.2];
    const ground = groundHeight(...toWorld(...lying));
    carveSphinx(build, white, [lying[0], ground - 0.06, lying[1]], (-side * Math.PI) / 2);
    build.obstruct(...lying, 0.85, 0.4);
    for (let i = 0; i < 9; i++) {
      const [px, py] = toWorld(lying[0] - side * (i * 0.26 - 0.9), lying[1] - 0.6);
      flowers.push(['rose', px, py, 0.55]);
    }
  }
  growPlants(flowers, 70);
}
