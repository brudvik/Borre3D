/**
 * @file Draws many plants as two crossed cards each, in groups, so that those behind the visitor cost nothing.
 */
import { foliageMaterial } from '../core/materials.js';
import { keepStill } from '../core/still-things.js';
import { groundHeight } from '../core/terrain.js';
import { FLOWERS, FLOWER_NAMES, drawPlants } from './flower-pictures.js';

/** Metres across a group of plants. */
const PLANT_GROUP = 48;

/** Made when the first plants are drawn: the pictures of the plants. */
let plantPictures = null;

/** Two crossed cards, 1 metre high and wide: places, corners of the picture, and directions up. */
function crossedCards() {
  const [spots, corners, ups] = [[], [], []];
  for (const turn of [0.4, 0.4 + Math.PI / 2])
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      spots.push((u - 0.5) * Math.cos(turn), v, (u - 0.5) * Math.sin(turn));
      corners.push(u, v);
      ups.push(0, 1, 0);
    }
  return [spots, corners, ups];
}

/**
 * The material of plants that are gone a certain way off.
 *
 * @param {number} sight - metres from the visitor where the plants are too small to be seen
 */
function plantMaterial(sight) {
  plantPictures ??= drawPlants();
  const [map, alphaMap] = plantPictures;
  return foliageMaterial(
    { map, alphaMap, alphaTest: 0.35, alphaToCoverage: true, side: 2 },
    {
      sway: 2,
      translucent: 1,
      vertexHead: 'attribute float plantKind;uniform vec3 uCamera;',
      vertexBody: `
  vUv = vec2((uv.x + plantKind) / ${FLOWER_NAMES.length.toFixed(1)}, uv.y);
  transformed *= 1. - smoothstep(${(sight * 0.8).toFixed(1)}, ${sight.toFixed(1)},
    distance(instanceMatrix[3].xyz, uCamera));
`,
    },
  );
}

/**
 * Draws plants.
 *
 * @param {Array[]} plants - name from FLOWERS, metres east and north, the size of each, and its height above the
 *   sea when it does not stand on the ground
 * @param {number} sight - metres from the visitor where they are too small to be seen
 * @param {number} [sunk] - metres that they stand down in the ground, so that no gap shows where it slopes
 */
export function growPlants(plants, sight, sunk = 0.03) {
  const material = plantMaterial(sight);
  const [spots, corners, ups] = crossedCards().map((values, i) => {
    return new THREE.Float32BufferAttribute(values, i == 1 ? 2 : 3);
  });
  const groups = new Map();
  for (const plant of plants) {
    const key = plant.slice(1, 3).map((v) => Math.round(v / PLANT_GROUP));
    if (!groups.has(key.join())) groups.set(key.join(), []);
    groups.get(key.join()).push(plant);
  }
  const [spot, tint, box] = [new THREE.Object3D(), new THREE.Color(), new THREE.Box3()];
  for (const group of groups.values()) {
    const shape = new THREE.BufferGeometry();
    Object.entries({ position: spots, uv: corners, normal: ups }).forEach((part) =>
      shape.setAttribute(...part),
    );
    const kinds = Float32Array.from(group, ([name]) => FLOWER_NAMES.indexOf(name));
    shape.setAttribute('plantKind', new THREE.InstancedBufferAttribute(kinds, 1));
    const mesh = new THREE.InstancedMesh(shape, material, group.length);
    box.makeEmpty();
    group.forEach(([name, x, y, size, level], i) => {
      const { high, wide } = FLOWERS[name];
      spot.position.set(x, level ?? groundHeight(x, y) - sunk, -y);
      spot.rotation.y = x * 7 + y * 3;
      spot.scale.set(wide * size, high * size, wide * size);
      spot.updateMatrix();
      box.expandByPoint(spot.position);
      mesh.setMatrixAt(i, spot.matrix);
      mesh.setColorAt(i, tint.setScalar(0.82 + ((i * 7) % 10) / 32));
    });
    shape.boundingSphere = box.expandByScalar(2).getBoundingSphere(new THREE.Sphere());
    mesh.receiveShadow = true;
    keepStill(mesh, { nearer: sight + shape.boundingSphere.radius });
  }
}
