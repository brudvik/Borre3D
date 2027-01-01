/**
 * @file Lake Borrevannet, the fjord, the ponds and the brooks.
 */
import { SCENE } from '../core/helpers.js';
import { linearColour } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { growOutline } from '../core/outlines.js';
import { drawCoast } from '../shading/waves.js';
import { layBrooks } from './brooks.js';

/** Metres between the strips that stop the visitor at the bank of a pond. */
const POND_STRIP = 3;

/**
 * Nobody walks into a pond. It is filled with narrow strips, each as long as the pond is wide there.
 *
 * @param {number[][]} outline - corners in metres
 */
function keepOutOfPond(outline) {
  const norths = outline.map(([, y]) => y);
  for (let y = Math.min(...norths) + POND_STRIP / 2; y < Math.max(...norths); y += POND_STRIP) {
    const banks = outline
      .map((a, i) => [a, outline[(i + 1) % outline.length]])
      .filter(([a, b]) => a[1] > y != b[1] > y)
      .map(([a, b]) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]))
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < banks.length; i += 2)
      obstacles.push([(banks[i] + banks[i + 1]) / 2, y, 0, (banks[i + 1] - banks[i]) / 2, POND_STRIP / 2]);
  }
}

/**
 * The sea as a shape with a hole for every dry dock.
 *
 * @returns {THREE.Shape} in metres east and north
 */
function seaShape() {
  const corner = (x, y) => new THREE.Vector2(x, y);
  const shape = new THREE.Shape(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => corner(8000 + a * 13000, b * 13000 - 1500)),
  );
  shape.holes = SCENE.docks.map(
    ({ outline }) => new THREE.Path(growOutline(outline, 0.3).map((at) => corner(...at))),
  );
  return shape;
}

/**
 * Builds the lake, the ponds, the brooks and the sea.
 */
export function buildWater() {
  drawCoast(groundHeight);
  const paintWater = (colour, envMapIntensity, water, isSea = false) =>
    patchMaterial(new THREE.MeshStandardMaterial({ color: linearColour(colour), envMapIntensity }), {
      water,
      isSea,
    });
  const seaMat = paintWater('#1f3f4a', 0.8, 1, true);
  seaMat.transparent = true;
  const lakeMat = paintWater('#2a4648', 0.8, 0.45);
  // brown from the leaves, and dark between the trees
  const pondMat = paintWater('#262f28', 0.6, 0.12);
  const surface = (outline, level, material) => {
    const shape = new THREE.Shape(outline.map((q) => new THREE.Vector2(...q))),
      water = addMesh(new THREE.ShapeGeometry(shape), material, false, false);
    water.rotation.x = -Math.PI / 2;
    water.position.y = level;
  };
  surface(SCENE.water.lake, SCENE.water.level, lakeMat);
  for (const { outline, level } of SCENE.ponds) {
    surface(outline, level, pondMat);
    keepOutOfPond(outline);
  }
  layBrooks(pondMat);
  const sea = addMesh(new THREE.ShapeGeometry(seaShape()), seaMat, false, false);
  sea.rotation.x = -Math.PI / 2;
  // before everything else that one can see through, for smoke and glass are nearer than the sea
  sea.renderOrder = -0.5;
  sea.position.y = SEA_LEVEL;
}
