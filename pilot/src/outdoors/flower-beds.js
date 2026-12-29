/**
 * @file Flowers along the walls of the houses, and high grass and cow parsley along the fences, in the gardens that
 * have a file of their own. Beds can be seen in some of the photos, but not what grew in them. The plants are assumed.
 */
import { foliageMaterial } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { TOWN } from '../houses/town-records.js';
import { surfaceAt } from '../sound/ground-surface.js';
import { isFree } from '../visitor/collision.js';
import { FLOWERS, FLOWER_NAMES, drawPlants } from './flower-pictures.js';

/** What stands together in a bed. The low ones come first. */
const BORDERS = [
  ['marigold', 'marguerite', 'hollyhock'],
  ['marguerite', 'phlox', 'larkspur'],
  ['marigold', 'rose'],
  ['marguerite', 'rose', 'hollyhock'],
  ['phlox', 'larkspur', 'hollyhock'],
];

/** Metres from the visitor where the plants are too small to be seen. */
const FLOWER_SIGHT = 95;

/**
 * The four walls of a building: a place on each from its share of the length, the way out, and where the doors are.
 *
 * @param {Object} building - from the file of the house
 */
function wallsOf({ box: [x, y, angle, length, width], walls = {} }) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return ['l1', 'l-1', 'g1', 'g-1'].map((key) => {
    const side = Number(key.slice(1));
    const isLong = key[0] == 'l';
    const [long, half] = isLong ? [length, width / 2] : [width, length / 2];
    // the way out from the wall, and the way along it
    const [ox, oy] = isLong ? [side * sin, -side * cos] : [side * cos, side * sin];
    const [ax, ay] = isLong ? [cos, sin] : [sin, -cos];
    return {
      long,
      south: -oy,
      doors: (walls[key] ?? []).filter(([kind]) => /^D/.test(kind)).map(([, share]) => share - 0.5),
      at: (along, out) => [x + ox * (half + out) + ax * along, y + oy * (half + out) + ay * along],
    };
  });
}

/**
 * Chooses the plants along one wall.
 *
 * @param {Object} wall - from wallsOf
 * @param {function(): number} random - random numbers
 * @param {Array} plants - receives the name, metres east and north, and the size
 */
function plantBorder(wall, random, plants) {
  const border = wall.south < -0.3 ? ['fern'] : BORDERS[Math.floor(random() * BORDERS.length)];
  const from = -wall.long / 2 + 0.5 + random() * wall.long * 0.25;
  const to = Math.min(wall.long / 2 - 0.5, from + 2 + random() * 4);
  for (let along = from; along < to; along += border[0] == 'fern' ? 0.6 : 0.24) {
    // the photos do not always tell which end of the wall the door is nearest to
    if (wall.doors.some((share) => Math.abs(Math.abs(share * wall.long) - Math.abs(along)) < 1.1)) continue;
    if (!isFree(...wall.at(along, 1.1))) continue;
    // the low ones in front of the high ones, and the same kind in groups
    border.forEach((name, row) => {
      if (border.length > 1 && Math.sin(along * 1.9 + row * 2.1 + from * 7) < -0.45) return;
      const place = wall.at(along + (random() - 0.5) * 0.18, 0.72 - row * 0.22 + random() * 0.1);
      if (surfaceAt(...place) == 'grass') plants.push([name, ...place, 0.72 + random() * 0.4]);
    });
  }
}

/**
 * Lets the grass grow high along a fence, where the scythe does not reach.
 *
 * @param {number[][]} line - corners in metres
 * @param {function(): number} random - random numbers
 * @param {Array} plants - receives the name, metres east and north, and the size
 */
function plantAlongFence(line, random, plants) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      // in stretches, with bare grass between them
      if (Math.sin(x * 0.41 + y * 0.29) + Math.sin(x * 1.3 - y * 0.9) * 0.5 < -0.2) return;
      const out = (random() < 0.5 ? -1 : 1) * (0.12 + random() * 0.3);
      const [px, py] = [x - Math.sin(angle) * out, y + Math.cos(angle) * out];
      const name = random() < 0.18 ? 'parsley' : 'hay';
      if (surfaceAt(px, py) == 'grass') plants.push([name, px, py, 0.35 + random() * 0.5]);
    },
    0.32,
  );
}

/**
 * Plants the flowers of all gardens as one mesh.
 */
export function plantFlowers() {
  const plants = [];
  for (const { id, buildings, garden } of TOWN) {
    if (!/^(AASGAARDSTRAND|BORRE)-/.test(id)) continue;
    const random = createRandom(Number(id.replace(/\D/g, '')) * 97 + 5);
    const home = buildings.find(({ isOutbuilding, street }) => !isOutbuilding && !street);
    if (home) {
      const sunny = wallsOf(home).sort((a, b) => b.south - a.south);
      plantBorder(sunny[0], random, plants);
      if (random() < 0.6) plantBorder(sunny[1], random, plants);
      if (random() < 0.3) plantBorder(sunny[3], random, plants);
    }
    for (const [line, kind] of garden?.fences ?? [])
      if (kind != 'capped') plantAlongFence(line, random, plants);
    plants.push(...(garden?.flowers ?? []));
  }
  const [map, alphaMap] = drawPlants();
  const shape = new THREE.BufferGeometry();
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
  shape.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(corners, 2));
  shape.setAttribute('normal', new THREE.Float32BufferAttribute(ups, 3));
  const kinds = Float32Array.from(plants, ([name]) => FLOWER_NAMES.indexOf(name));
  shape.setAttribute('plantKind', new THREE.InstancedBufferAttribute(kinds, 1));
  const material = foliageMaterial(
    { map, alphaMap, alphaTest: 0.35, alphaToCoverage: true, side: 2 },
    {
      sway: 2,
      translucent: 1,
      vertexHead: 'attribute float plantKind;uniform vec3 uCamera;',
      vertexBody: `
  vUv = vec2((uv.x + plantKind) / ${FLOWER_NAMES.length.toFixed(1)}, uv.y);
  if (distance(instanceMatrix[3].xyz, uCamera) > ${FLOWER_SIGHT.toFixed(1)}) transformed *= 0.;
`,
    },
  );
  const mesh = new THREE.InstancedMesh(shape, material, plants.length);
  const [spot, tint] = [new THREE.Object3D(), new THREE.Color()];
  plants.forEach(([name, x, y, size], i) => {
    const { high, wide } = FLOWERS[name];
    spot.position.set(x, groundHeight(x, y) - 0.03, -y);
    spot.rotation.y = x * 7 + y * 3;
    spot.scale.set(wide * size, high * size, wide * size);
    spot.updateMatrix();
    mesh.setMatrixAt(i, spot.matrix);
    mesh.setColorAt(i, tint.setScalar(0.82 + ((i * 7) % 10) / 32));
  });
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  scene.add(mesh);
}
