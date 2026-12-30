/**
 * @file The gravestones on Horten churchyard. Each stands where a light spot is seen in the aerial photo of 18 May
 * 1964. What they looked like is assumed from stones of that age that are there today. They carry no names.
 */
import { paint } from '../core/materials.js';
import { obstacles, sharedDummy } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Direction of the rows. The front of a stone is towards the west. */
const ROW_ANGLE = 1.69;

/** A slab with a round top. */
function roundSlab() {
  const outline = new THREE.Shape();
  outline.moveTo(-0.32, 0);
  outline.lineTo(0.32, 0);
  outline.lineTo(0.32, 0.72);
  outline.absarc(0, 0.72, 0.32, 0, Math.PI);
  outline.lineTo(-0.32, 0);
  const settings = {
    depth: 0.12,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 1,
  };
  return new THREE.ExtrudeGeometry(outline, settings).translate(0, 0, -0.06);
}

/** A cross on a foot, as a box for each part. */
function stoneCross() {
  const outline = new THREE.Shape();
  for (const [x, y] of [
    [-0.06, 0],
    [0.06, 0],
    [0.06, 0.62],
    [0.27, 0.62],
    [0.27, 0.74],
    [0.06, 0.74],
    [0.06, 1],
    [-0.06, 1],
    [-0.06, 0.74],
    [-0.27, 0.74],
    [-0.27, 0.62],
    [-0.06, 0.62],
  ])
    outline.lineTo(x, y);
  return new THREE.ExtrudeGeometry(outline, { depth: 0.1, bevelEnabled: false }).translate(0, 0, -0.05);
}

/** Kinds of stones: shape, material, share of all, the lowest and the highest in metres, and how wide. */
const STONE_KINDS = [
  {
    shape: () => new THREE.BoxGeometry(0.7, 1, 0.15).translate(0, 0.5, 0),
    ...{ look: ['#a5a29b', { kind: STONE.granite }], share: 0.4, high: [0.5, 1], wide: [0.8, 1.6] },
  },
  {
    shape: roundSlab,
    ...{ look: ['#b3afa6', { kind: STONE.granite }], share: 0.24, high: [0.55, 1.1], wide: [0.8, 1.25] },
  },
  {
    shape: () => new THREE.BoxGeometry(0.66, 1, 0.14).translate(0, 0.5, 0),
    ...{ look: ['#2b2c2e', { roughness: 0.28 }], share: 0.16, high: [0.6, 1.15], wide: [0.8, 1.3] },
  },
  {
    shape: () => new THREE.CylinderGeometry(0.1, 0.17, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0),
    ...{ look: ['#8d8b86', { kind: STONE.granite }], share: 0.08, high: [1.4, 2.3], wide: [0.9, 1.3] },
  },
  {
    shape: stoneCross,
    ...{ look: ['#e9e7de', {}], share: 0.12, high: [0.7, 1.1], wide: [0.8, 1.05] },
  },
];

/**
 * Sets up all the stones, with a low bed of earth and flowers in front of some of them.
 */
export function placeCemeteryStones() {
  const random = createRandom(1851);
  const kinds = STONE_KINDS.map(() => []);
  const beds = [];
  for (const [x, y] of DATA['lystlunden-land'].graves) {
    let chance = random();
    const kind = STONE_KINDS.findIndex(({ share }) => (chance -= share) < 0);
    kinds[Math.max(0, kind)].push([x, y]);
    if (random() < 0.45) beds.push([x - 0.55, y]);
    obstacles.push([x, y, ROW_ANGLE, 0.4, 0.22]);
  }
  const tint = new THREE.Color();
  const place = (mesh, places, set) => {
    places.forEach(([x, y], i) => {
      sharedDummy.position.set(x, groundHeight(x, y) - 0.05, -y);
      set();
      sharedDummy.updateMatrix();
      mesh.setMatrixAt(i, sharedDummy.matrix);
      mesh.setColorAt(i, tint.setScalar(0.72 + random() * 0.42));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  };
  const between = ([a, b]) => a + random() * (b - a);
  STONE_KINDS.forEach(({ shape, look, high, wide }, k) => {
    const mesh = new THREE.InstancedMesh(shape(), paint(...look), kinds[k].length);
    place(mesh, kinds[k], () => {
      sharedDummy.rotation.set((random() - 0.5) * 0.07, ROW_ANGLE + (random() - 0.5) * 0.08, 0);
      sharedDummy.scale.set(between(wide), between(high), 1);
    });
  });
  const bed = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    paint('#5f6b3a', { kind: 4 }),
    beds.length,
  );
  place(bed, beds, () => {
    sharedDummy.rotation.set(0, ROW_ANGLE, 0);
    sharedDummy.scale.set(0.8 + random() * 0.3, 0.32, 0.6 + random() * 0.3);
  });
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
}
