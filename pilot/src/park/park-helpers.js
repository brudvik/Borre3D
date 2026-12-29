/**
 * @file Helpers shared by the parts of the park.
 */
import { TAU } from '../core/helpers.js';
import { linearColour, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { STONE } from '../shading/masonry.js';

/** Helper object for instance matrices. */
export const parkDummy = new THREE.Object3D();

/** Helper colour for instance colours. */
export const parkTint = new THREE.Color();

/**
 * Places many stones as one instanced mesh.
 *
 * @param {Array} stones - position, size and rotation of every stone
 * @param {string} colour - CSS colour
 * @param {boolean} [flatShading] - flat shading
 */
export function scatterStones(stones, colour, flatShading = true) {
  const instances = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.5, 0),
    standardMaterial({ color: linearColour(colour), flatShading: flatShading, kind: STONE.granite }),
    stones.length,
  );
  stones.forEach(([x, y, z, a, b, c, r], i) => {
    parkDummy.position.set(x, z, -y);
    parkDummy.rotation.set(randomBetween(-0.3, 0.3), r ?? random() * TAU, randomBetween(-0.3, 0.3));
    parkDummy.scale.set(a, b, c);
    parkDummy.updateMatrix();
    instances.setMatrixAt(i, parkDummy.matrix);
    const m = random();
    instances.setColorAt(
      i,
      m < 0.2
        ? parkTint.setHSL(0.2, 0.16, randomBetween(0.4, 0.55))
        : parkTint.setHSL(randomBetween(0.05, 0.12), 0.05, randomBetween(0.5, 0.95)),
    );
  });
  instances.castShadow = instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
}
