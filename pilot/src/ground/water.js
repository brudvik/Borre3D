/**
 * @file Lake Borrevannet, the fjord, and the pond south of the underpass at Sandeveien.
 */
import { SCENE } from '../core/helpers.js';
import { linearColour } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Builds the lake, the pond and the sea.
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
    const [xs, ys] = [0, 1].map((axis) => outline.map((point) => point[axis]));
    const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    // nobody walks into the pond; its corners are round, so the visitor stops a little inside its box
    obstacles.push([
      (west + east) / 2,
      (south + north) / 2,
      0,
      (east - west) / 2 - 1.5,
      (north - south) / 2 - 1.5,
    ]);
  }
  const sea = addMesh(new THREE.PlaneGeometry(14000, 14000), waterMat, false, false);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(4000, 0.35, 0);
}
