/**
 * @file Lake Borrevannet, the fjord, the pond south of the underpass at Sandeveien, and Adalstjernet.
 */
import { SCENE } from '../core/helpers.js';
import { linearColour } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { patchMaterial } from '../shading/patch-material.js';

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
 * Builds the lake, the ponds and the sea.
 */
export function buildWater() {
  const paintWater = (colour, envMapIntensity) =>
    patchMaterial(
      new THREE.MeshStandardMaterial({ color: linearColour(colour), roughness: 0.13, envMapIntensity }),
      { water: 1 },
    );
  const waterMat = paintWater('#35555f', 0.42);
  // brown from the leaves, and dark between the trees
  const pondMat = paintWater('#313e34', 0.36);
  const surface = (outline, level, material) => {
    const shape = new THREE.Shape(outline.map((q) => new THREE.Vector2(...q))),
      water = addMesh(new THREE.ShapeGeometry(shape), material, false, false);
    water.rotation.x = -Math.PI / 2;
    water.position.y = level;
  };
  surface(SCENE.water.lake, SCENE.water.level, waterMat);
  for (const { outline, level } of SCENE.ponds) {
    surface(outline, level, pondMat);
    keepOutOfPond(outline);
  }
  const sea = addMesh(new THREE.PlaneGeometry(26000, 26000), waterMat, false, false);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(8000, 0.35, 1500);
}
