/**
 * @file Loose stones: field stones in walls, hewn blocks, boulders on the shore and the pebbles between them. Close to
 * the visitor they have worn edges, farther away they are simpler, and the smallest are left out.
 */
import { TAU } from '../core/helpers.js';
import { linearColour, standardMaterial } from '../core/materials.js';
import { createRandom, random, randomBetween } from '../core/random.js';
import { roundEdges } from '../core/round-edges.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Metres between the middles of the groups that are drawn, or left out, together. */
const STONE_GROUP = 50;

/** Metres from the visitor where stones become simpler, where pebbles disappear, and where all of them do. */
const STONE_REACH = { simple: 55, pebbles: 90, gone: 900 };

/** Random numbers for the stones, so that they do not disturb the rest of the village. */
const stoneRandom = createRandom(1932);

/**
 * How the kinds are cut: how many different stones there are, how finely they are divided, how boxy they are, how many
 * flat sides are worn into them, and how far in these lie.
 */
const STONE_CUTS = {
  field: { shapes: 3, detail: 3, boxy: 0.55, sides: 7, near: 0.36, far: 0.5 },
  block: { shapes: 2, detail: 3, boxy: 0.93, sides: 3, near: 0.46, far: 0.6 },
  boulder: { shapes: 5, detail: 4, boxy: 0.3, sides: 9, near: 0.27, far: 0.46 },
  pebble: { shapes: 2, detail: 2, boxy: 0.2, sides: 4, near: 0.36, far: 0.5 },
};

/** Shapes that are made already, by kind, number and whether they are close. */
const stoneShapes = new Map();

/** Groups of stones, with what is shown near by and far away. */
const stoneGroups = [];

/** Granite, which each stone tints. */
const stoneMaterial = standardMaterial({ color: '#ffffff', kind: STONE.boulder });

/** Helper object for places. */
const stoneDummy = new THREE.Object3D();

/** Helper colour. */
const stoneTintColour = new THREE.Color();

/**
 * Random number between two values, from the generator of the stones.
 *
 * @param {number} a - lowest value
 * @param {number} b - highest value
 */
export function stoneBetween(a, b) {
  return a + (b - a) * stoneRandom();
}

/**
 * An uneven stone, about one metre in every direction. The same number always gives the same stone.
 *
 * @param {string} kind - one of STONE_CUTS
 * @param {number} number - which of the shapes
 * @param {boolean} isClose - with worn edges
 */
function stoneShape(kind, number, isClose) {
  const key = kind + number + isClose;
  if (stoneShapes.has(key)) return stoneShapes.get(key);
  const { detail, boxy, sides, near, far } = STONE_CUTS[kind];
  const cut = createRandom(700 + number * 97 + kind.length * 13);
  const planes = Array.from({ length: sides }, () => {
    const [up, turn] = [cut() * 2 - 1, cut() * TAU];
    const flat = Math.sqrt(1 - up * up);
    const way = new THREE.Vector3(Math.cos(turn) * flat, up, Math.sin(turn) * flat);
    return [way, near + (far - near) * cut()];
  });
  let geometry = new THREE.BoxGeometry(1, 1, 1, ...Array(3).fill(isClose ? detail : 1));
  if (geometry.index) geometry = geometry.toNonIndexed();
  const { position } = geometry.attributes;
  const [point, ball] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    ball
      .copy(point)
      .normalize()
      .multiplyScalar(isClose ? 0.56 : 0.66);
    point.lerp(ball, 1 - boxy);
    for (const [way, reach] of planes) {
      const over = point.dot(way) - reach;
      if (over > 0) point.addScaledVector(way, -over * 0.92);
    }
    position.setXYZ(i, point.x, point.y, point.z);
  }
  roundEdges(geometry, kind == 'boulder' ? 24 : 52);
  stoneShapes.set(key, geometry);
  return geometry;
}

/** Sets the colour of one stone: grey granite, some of it dark and some of it reddish. */
function tintStone() {
  const kind = stoneRandom();
  if (kind < 0.1) return stoneTintColour.setHSL(0.06, 0.14, stoneBetween(0.2, 0.28));
  if (kind < 0.34) return stoneTintColour.setHSL(0.13, 0.1, stoneBetween(0.1, 0.16));
  return stoneTintColour.setHSL(stoneBetween(0.1, 0.18), 0.12, stoneBetween(0.17, 0.33));
}

/**
 * Draws one group of stones that have the same shape, once with worn edges and once simple.
 *
 * @param {Object} group - middle of the group and what it shows
 * @param {string} kind - field, block, boulder or pebble
 * @param {number} number - which of the shapes
 * @param {number[][]} stones - as in layStones
 */
function drawStones(group, kind, number, stones) {
  const box = new THREE.Box3();
  const matrices = stones.map(([x, y, z, length, height, thickness, direction, lean = 0.08]) => {
    stoneDummy.position.set(x, z, -y);
    stoneDummy.rotation.set(stoneBetween(-lean, lean), direction, stoneBetween(-lean, lean));
    stoneDummy.scale.set(length, height, thickness);
    stoneDummy.updateMatrix();
    box.expandByPoint(stoneDummy.position);
    return stoneDummy.matrix.clone();
  });
  const tints = stones.map((stone) => (stone[8] ?? tintStone()).clone());
  const sphere = box.expandByScalar(1.5).getBoundingSphere(new THREE.Sphere());
  for (const isClose of [true, false]) {
    // the shape is shared, but each group has its own place
    const geometry = new THREE.BufferGeometry();
    Object.assign(geometry.attributes, stoneShape(kind, number, isClose).attributes);
    geometry.boundingSphere = sphere;
    const instances = new THREE.InstancedMesh(geometry, stoneMaterial, stones.length);
    matrices.forEach((matrix, i) => {
      instances.setMatrixAt(i, matrix);
      instances.setColorAt(i, tints[i]);
    });
    instances.castShadow = instances.receiveShadow = true;
    instances.visible = !isClose;
    scene.add(instances);
    group[isClose ? 'close' : 'simple'].push(instances);
  }
}

/**
 * Draws many stones. They are drawn in groups, so that those behind the visitor cost nothing.
 *
 * @param {Array[]} stones - middle (x, y, height), length, height, thickness, direction, lean and colour of every stone
 * @param {string} kind - field, block, boulder or pebble
 */
export function layStones(stones, kind) {
  const reach = kind == 'pebble' ? STONE_REACH.pebbles : STONE_REACH.gone;
  const { shapes } = STONE_CUTS[kind];
  const groups = new Map();
  for (const stone of stones) {
    const [x, y] = stone.map((v) => Math.round(v / STONE_GROUP) * STONE_GROUP);
    const key = x + ',' + y;
    if (!groups.has(key)) groups.set(key, { x, y, reach, close: [], simple: [], stones: [] });
    groups.get(key).stones.push(stone);
  }
  for (const group of groups.values()) {
    for (let number = 0; number < shapes; number++) {
      const same = group.stones.filter((stone, i) => i % shapes == number);
      if (same.length) drawStones(group, kind, number, same);
    }
    delete group.stones;
    stoneGroups.push(group);
  }
}

/**
 * Shows the stones as the visitor would see them from here.
 *
 * @param {THREE.Vector3} eyes - where the camera is
 */
export function updateStones(eyes) {
  for (const { x, y, reach, close, simple } of stoneGroups) {
    const far = Math.max(0, Math.hypot(eyes.x - x, eyes.y, -eyes.z - y) - STONE_GROUP * 0.7);
    for (const mesh of close) mesh.visible = far < Math.min(reach, STONE_REACH.simple);
    for (const mesh of simple) mesh.visible = far >= STONE_REACH.simple && far < reach;
  }
}

/**
 * Lays pebbles on the ground around larger stones.
 *
 * @param {number[][]} stones - as in layStones
 * @param {number} [count] - around each stone
 */
export function layPebbles(stones, count = 3) {
  const pebbles = [];
  for (const [x, y, , length] of stones)
    for (let i = 0; i < count; i++) {
      const [turn, out, size] = [
        stoneBetween(0, TAU),
        length * stoneBetween(0.5, 1),
        stoneBetween(0.08, 0.3),
      ];
      const [a, b] = [x + Math.cos(turn) * out, y + Math.sin(turn) * out];
      const ground = groundHeight(a, b);
      if (ground > -0.4)
        pebbles.push([a, b, ground + size * 0.12, size * 1.25, size * 0.7, size, stoneBetween(0, TAU), 0.3]);
    }
  layStones(pebbles, 'pebble');
}

/**
 * Tips boulders on a shore or along a pier, with pebbles between them.
 *
 * @param {number[][]} stones - middle (x, y, height), length, height, thickness and maybe direction of every stone
 * @param {string} colour - CSS colour that the stones are tinted from
 */
export function scatterStones(stones, colour) {
  const base = linearColour(colour);
  const boulders = stones.map(([x, y, z, length, height, thickness, direction]) => {
    // these come from the random numbers of the village, in the order they always had
    const turn = [randomBetween(-0.3, 0.3), direction ?? random() * TAU, randomBetween(-0.3, 0.3)][1];
    const tint = new THREE.Color();
    if (random() < 0.2) tint.setHSL(0.2, 0.16, randomBetween(0.4, 0.55));
    else tint.setHSL(randomBetween(0.05, 0.12), 0.09, randomBetween(0.45, 0.95));
    return [x, y, z, length, height, thickness, turn, 0.3, tint.multiply(base)];
  });
  layStones(boulders, 'boulder');
  layPebbles(boulders);
}
