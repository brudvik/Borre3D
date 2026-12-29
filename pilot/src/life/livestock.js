/**
 * @file Cows and horses at pasture, and the sheep in Borreparken. Which fields were pastures, and how many animals
 * there were, is assumed in Borre. The sheep are in Dagbladet's photos from the early 1960s.
 */
import { SCENE, TAU } from '../core/helpers.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { isFree } from '../visitor/collision.js';
import { cowShape, horseShape, sheepShape } from './animal-shapes.js';

/** The pastures: corners of the fence in metres, and the animals. The first corner is where the gate stands open.
 * `open` leaves out the fence, and `size` is half the length and width that stop the visitor. */
const PASTURES = [
  {
    // north of the railway, where three cows graze in Widerøe's photo 136524 of 14 July 1964
    shape: cowShape,
    count: 9,
    corners: [
      [-20, 268],
      [28, 270],
      [20, 314],
      [-28, 310],
    ],
  },
  {
    shape: cowShape,
    count: 7,
    corners: [
      [-168, -322],
      [-118, -298],
      [-62, -318],
      [-108, -368],
    ],
  },
  {
    shape: horseShape,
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
    shape: sheepShape,
    count: 11,
    open: true,
    size: [0.5, 0.25],
    corners: [
      [587, 44],
      [612, 40],
      [604, 4],
      [578, 8],
    ],
  },
  {
    // west of Damgata in Åsgårdstrand, in Widerøe's photo 115467 of 1963
    shape: cowShape,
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

/** What is needed to move the heads. */
const herds = [];

/** Helper for the matrices of bodies and posts. */
const animal = new THREE.Object3D();

/** Helper for the matrices of the heads. */
const head = new THREE.Object3D();

/**
 * Is a point inside a polygon?
 *
 * @param {number[][]} corners - corners of the polygon
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function isInside(corners, x, y) {
  let inside = false;
  corners.forEach(([ax, ay], i) => {
    const [bx, by] = corners[(i + 1) % corners.length];
    if (ay > y != by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}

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
 * Finds room for the animals: inside the fence, not in a tree, and not on top of each other.
 *
 * @param {Object} pasture - from PASTURES
 * @param {function(): number} random - random numbers
 */
function findRoom({ corners, count }, random) {
  const [xs, ys] = [0, 1].map((i) => corners.map((corner) => corner[i]));
  const between = (values) => Math.min(...values) + random() * (Math.max(...values) - Math.min(...values));
  const plants = [...SCENE.trees, ...SCENE.bushes];
  const found = [];
  for (let tries = 0; tries < 600 && found.length < count; tries++) {
    const [x, y] = [between(xs), between(ys)];
    const reach = [0, 1, 2, 3].every((k) => {
      const angle = (k * TAU) / 4;
      return isInside(corners, x + Math.cos(angle) * 2.5, y + Math.sin(angle) * 2.5);
    });
    if (!reach || !isFree(x, y) || found.some((other) => Math.hypot(other.x - x, other.y - y) < 4)) continue;
    if (plants.some(([, px, py]) => Math.hypot(px - x, py - y) < 3)) continue;
    // most of them face away from the wind
    found.push({
      x,
      y,
      angle: -0.4 + (random() - 0.5) * 3.4,
      size: 0.92 + random() * 0.16,
      phase: random() * 60,
    });
  }
  return found;
}

/**
 * Lets the animals out.
 */
export function buildLivestock() {
  const random = createRandom(1960);
  const coat = standardMaterial({ vertexColors: true, roughness: 0.85 });
  for (const pasture of PASTURES) {
    if (!pasture.open) buildFence(pasture.corners);
    const animals = findRoom(pasture, random);
    const { body, head: headGeometry, neck, graze } = pasture.shape();
    const [bodies, heads] = [body, headGeometry].map((geometry) => {
      const mesh = new THREE.InstancedMesh(geometry, coat, animals.length);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });
    const tint = new THREE.Color();
    animals.forEach(({ x, y, angle, size }, i) => {
      const slope = (dx, dy) => Math.atan2(groundHeight(x + dx, y + dy) - groundHeight(x - dx, y - dy), 1.6);
      animal.position.set(x, groundHeight(x, y) - 0.02, -y);
      animal.rotation.set(0, angle, slope(Math.cos(angle) * 0.8, Math.sin(angle) * 0.8));
      animal.scale.setScalar(size);
      animal.updateMatrix();
      animals[i].matrix = animal.matrix.clone();
      bodies.setMatrixAt(i, animal.matrix);
      const shade = 0.72 + random() * 0.5;
      for (const mesh of [bodies, heads]) mesh.setColorAt(i, tint.setRGB(shade, shade, shade));
      obstacles.push([x, y, angle, ...(pasture.size || [1.25, 0.6])]);
    });
    animal.scale.setScalar(1);
    herds.push({ animals, bodies, heads, neck, graze });
  }
}

/**
 * Moves the heads: they graze for a while, look up, and graze again.
 *
 * @param {number} time - seconds
 * @param {boolean} visible - false while the aerial photo is shown
 */
export function updateLivestock(time, visible) {
  for (const { animals, bodies, heads, neck, graze } of herds) {
    bodies.visible = heads.visible = visible;
    if (!visible) continue;
    animals.forEach(({ matrix, phase }, i) => {
      const calm = Math.sin(time * 0.13 + phase) + 0.6 * Math.sin(time * 0.071 + phase * 2);
      const down = Math.max(0, Math.min(1, 0.5 + (calm + 0.45) * 2.2));
      head.position.set(...neck);
      head.rotation.set(0, 0.35 * Math.sin(time * 0.3 + phase) * (1.2 - down), 0);
      head.rotation.z = graze * down + 0.05 * Math.sin(time * 2.1 + phase) * down;
      head.updateMatrix();
      head.matrix.premultiply(matrix);
      heads.setMatrixAt(i, head.matrix);
    });
    heads.instanceMatrix.needsUpdate = true;
  }
}
