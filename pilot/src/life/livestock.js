/**
 * @file Cows and horses at pasture, and the sheep in Borreparken. Which fields were pastures, and how many animals
 * there were, is assumed in Borre. The sheep are in Dagbladet's photos from the early 1960s.
 */
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { movingObstacles } from '../visitor/collision.js';
import { coatColour, coatMaterials } from './animal-coat.js';
import { cowShape } from './cow-shape.js';
import { changeMood, liveOn, openGround } from './grazing.js';
import { horseShape } from './horse-shape.js';
import { sheepShape } from './sheep-shape.js';

/**
 * The species. `coats` are their colours and `patches` how rare white patches are. `speed` is their walk in metres a
 * second, `size` half the length and width that stop the visitor, and `shy` how near one comes before they walk away.
 * The cows are red, as most cows in the east of Norway were, and the horses are brown or dun.
 */
const SPECIES = {
  cow: {
    build: cowShape,
    coats: ['#8a4c2f', '#743d27', '#9a5a38', '#643624'],
    patches: 0.71,
    fleece: 0,
    speed: 0.8,
    size: [1.25, 0.5],
    shy: 0,
    rests: true,
  },
  horse: {
    build: horseShape,
    coats: ['#744a2c', '#4a3122', '#ad895b'],
    patches: 9,
    fleece: 0,
    speed: 1.2,
    size: [1.3, 0.5],
    shy: 0,
    rests: false,
  },
  sheep: {
    build: sheepShape,
    coats: ['#ddd3bd', '#d0c5ac', '#e6decb'],
    patches: 9,
    fleece: 1,
    speed: 0.65,
    size: [0.6, 0.3],
    shy: 4.5,
    rests: true,
  },
};

/** Beyond this many metres from the visitor, a herd stands still. */
const FARTHEST = 420;

/** The pastures: corners of the fence in metres, and the animals. The first corner is where the gate stands open.
 * `open` leaves out the fence. */
const PASTURES = [
  {
    // north of the railway, where three cows graze in Widerøe's photo 136524 of 14 July 1964
    species: 'cow',
    count: 9,
    corners: [
      [-20, 268],
      [28, 270],
      [20, 314],
      [-28, 310],
    ],
  },
  {
    species: 'cow',
    count: 7,
    corners: [
      [-168, -322],
      [-118, -298],
      [-62, -318],
      [-108, -368],
    ],
  },
  {
    species: 'horse',
    count: 3,
    corners: [
      [48, 126],
      [42, 95],
      [-8, 100],
      [-13, 124],
    ],
  },
  {
    // the open ground in front of the house in the park, where the stone wall is the fence
    species: 'sheep',
    count: 11,
    open: true,
    corners: [
      [587, 44],
      [612, 40],
      [604, 4],
      [578, 8],
    ],
  },
  {
    // west of Damgata in Åsgårdstrand, in Widerøe's photo 115467 of 1963
    species: 'cow',
    count: 6,
    open: true,
    corners: [
      [-198, -3264],
      [-146, -3264],
      [-146, -3306],
      [-202, -3306],
    ],
  },
];

/** Width of the opening in the fence in metres. */
const GATE = 4;

/** Distance between the posts in metres. */
const POST_DISTANCE = 4;

/** The herds, with their animals. */
export const herds = [];

/** Helper for the matrices of animals and posts. */
const animal = new THREE.Object3D();

/**
 * Sets up posts and two wires around a pasture.
 *
 * @param {number[][]} corners - corners of the pasture
 */
function buildFence(corners) {
  const posts = [];
  const wires = [];
  let last = null;
  let walked = 0;
  walkAlong(
    [...corners, corners[0]],
    (x, y, length) => {
      walked += length;
      const z = groundHeight(x, y);
      if (last && walked > GATE)
        for (const height of [0.55, 1.0]) wires.push(last[0], last[2] + height, -last[1], x, z + height, -y);
      last = [x, y, z];
      posts.push(last);
    },
    POST_DISTANCE,
  );
  const mesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.045, 0.055, 1.5, 6),
    paint('#6f675b'),
    posts.length,
  );
  posts.forEach(([x, y, z], i) => {
    animal.position.set(x, z + 0.42, -y);
    animal.rotation.set(0.04 * Math.sin(x * 7), 0, 0.05 * Math.sin(y * 5));
    animal.updateMatrix();
    mesh.setMatrixAt(i, animal.matrix);
    obstacles.push([x, y, 0, 0.25, 0.25]);
  });
  mesh.castShadow = true;
  scene.add(mesh);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
  const material = new THREE.LineBasicMaterial({ color: '#4b4a46', transparent: true, opacity: 0.65 });
  scene.add(new THREE.LineSegments(geometry, material));
}

/**
 * Finds room for the animals, not on top of each other, and gives each its own looks.
 *
 * @param {Object} herd - its `ground`, `random` numbers and `species`
 * @param {number} count - how many
 */
function spreadOut({ ground, random }, count) {
  const animals = [];
  for (let tries = 0; tries < 900 && animals.length < count; tries++) {
    const [x, y] = ground.spots[Math.floor(random() * ground.spots.length)];
    if (animals.some((other) => Math.hypot(other.x - x, other.y - y) < 4)) continue;
    // most of them face away from the wind
    const beast = {
      x,
      y,
      angle: -0.4 + (random() - 0.5) * 3.4,
      size: 0.93 + random() * 0.14,
      seed: random(),
    };
    Object.assign(beast, { phase: random(), speed: 0, stride: 0, neck: 0, head: 0, yaw: 0, lie: 0 });
    animals.push(Object.assign(beast, { blocked: 0, curious: 0, isScared: false }));
  }
  return animals;
}

/**
 * Lets the animals out.
 */
export function buildLivestock() {
  const random = createRandom(1960);
  const shapes = {};
  for (const { species: name, count, corners, open } of PASTURES) {
    if (!open) buildFence(corners);
    const kind = SPECIES[name];
    shapes[name] ??= kind.build();
    const { geometry, ...joints } = shapes[name];
    const ground = openGround(corners, kind.size[0] + 0.9);
    const herd = { corners, ground, random, species: { ...kind, ...joints } };
    herd.animals = spreadOut(herd, count);
    const { coat, shadow } = coatMaterials(joints, kind.patches, kind.fleece);
    // the herds share the points of the skin, but every animal has its own pose
    const own = new THREE.BufferGeometry();
    for (const [key, attribute] of Object.entries(geometry.attributes)) own.setAttribute(key, attribute);
    for (const key of ['aPace', 'aTurn', 'aCoat'])
      own.setAttribute(key, new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4));
    herd.mesh = new THREE.InstancedMesh(own, coat, herd.animals.length);
    Object.assign(herd.mesh, { customDepthMaterial: shadow, castShadow: true, receiveShadow: true });
    herd.mesh.frustumCulled = false;
    scene.add(herd.mesh);
    herd.animals.forEach((beast, i) => {
      const colour = coatColour(kind.coats[Math.floor(random() * kind.coats.length)], 0.8 + random() * 0.4);
      own.attributes.aCoat.setXYZW(i, ...colour, beast.seed);
      beast.obstacle = [beast.x, beast.y, beast.angle, ...kind.size];
      movingObstacles.push(beast.obstacle);
      changeMood(beast, herd, random() < 0.7 ? 'graze' : kind.rests ? 'lie' : 'look');
      beast.timer *= random();
      if (beast.mood == 'lie') beast.lie = 1;
      if (beast.mood == 'graze') beast.neck = joints.graze[0];
    });
    moveHerd(herd, 0, 0);
    herds.push(herd);
  }
}

/**
 * Moves all animals in a herd.
 *
 * @param {Object} herd - from `herds`
 * @param {number} time - seconds
 * @param {number} dt - time step in seconds
 */
function moveHerd(herd, time, dt) {
  const { animals, mesh, species } = herd;
  const { aPace, aTurn } = mesh.geometry.attributes;
  const half = species.size[0] * 0.55;
  animals.forEach((beast, i) => {
    const { pace, turn } = liveOn(beast, herd, time, dt);
    const { x, y, angle, size } = beast;
    const [dx, dy] = [Math.cos(angle) * half, Math.sin(angle) * half];
    const [front, back] = [groundHeight(x + dx, y + dy), groundHeight(x - dx, y - dy)];
    animal.position.set(x, (front + back) / 2 - 0.015, -y);
    animal.rotation.set(0, angle, Math.atan2(front - back, 2 * half));
    animal.scale.setScalar(size);
    animal.updateMatrix();
    mesh.setMatrixAt(i, animal.matrix);
    aPace.setXYZW(i, ...pace);
    aTurn.setXYZW(i, ...turn);
    beast.obstacle.splice(0, 3, x, y, angle);
  });
  animal.scale.setScalar(1);
  for (const attribute of [mesh.instanceMatrix, aPace, aTurn]) attribute.needsUpdate = true;
}

/**
 * Lets the animals that are near enough to be seen live on.
 *
 * @param {number} time - seconds
 * @param {number} dt - time step in seconds
 * @param {boolean} visible - false while the aerial photo is shown
 */
export function updateLivestock(time, dt, visible) {
  for (const herd of herds) {
    herd.mesh.visible = visible;
    const [{ x, y }] = herd.animals;
    if (visible && Math.hypot(state.x - x, state.y - y) < FARTHEST) moveHerd(herd, time, Math.min(dt, 0.1));
  }
}
