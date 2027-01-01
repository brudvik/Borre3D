/**
 * @file The yard of Sande sag (SKOPPUM-095): planks in stacks with strips between the layers, planks that lean to dry,
 * logs in heaps, and the silo for shavings with its pipe. Places and sizes are from the aerial photo of 1964.
 *
 * In August 1959 the sawmill advertised shavings from its silo (Tønsbergs Blad, 14 August 1959). How the silo looked
 * from the side is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import {
  LEANING_PLANKS,
  LOG_HEAPS,
  PLANK_STACKS,
  SHAVINGS_HEAP,
  SHAVINGS_PIPE,
  SHAVINGS_SILO,
} from './lumber-plan.js';

/** Planks in three tones each, the dark between them, bark, cut ends, and the sheets of the silo. */
const LUMBER = {
  old: ['#a59a86', '#9a8f7c', '#b0a58f'].map((colour) => paint(colour, { kind: 1 })),
  fresh: ['#d9c49a', '#cfb98d', '#e0cda6'].map((colour) => paint(colour, { kind: 1 })),
  gap: paint('#4c4235'),
  bark: ['#6b5745', '#77614c', '#5f4d3e'].map((colour) => paint(colour, { roughness: 1 })),
  cut: paint('#d2b887', { roughness: 0.9 }),
  sheets: paint('#9a9a94', { roughness: 0.6 }),
  shavings: paint('#dcc79c', { roughness: 1 }),
};

/** Metres from one layer of planks to the next, with the strip between them. */
const STACK_LAYER = 0.17;

/**
 * Lays one stack: layers of planks on strips, on beams that keep it off the ground.
 *
 * @param {number[]} stack - as in PLANK_STACKS
 * @param {string} age - `old` or `fresh`
 * @param {Function} random - from createRandom
 */
function layLumberStack([x, y, angle, long, wide, high], age, random) {
  const low = groundHeight(x, y);
  const build = createBuilder(x, y, low, angle, sharedTile(x, y));
  const tones = LUMBER[age];
  const toneOf = () => tones[Math.floor(random() * tones.length)];
  // planks of about five metres lie side by side in a long row
  const parts = Math.max(1, Math.round(long / 5.6));
  const each = long / parts;
  for (let part = 0; part < parts; part++) {
    const X = -long / 2 + each * (part + 0.5);
    const top = high * (parts > 1 ? 0.84 + random() * 0.18 : 1);
    for (const u of [-0.32, 0.32]) build.box(0.2, 0.5, wide - 0.1, LUMBER.gap, X + u * each, -0.25, 0);
    const layers = Math.max(3, Math.round((top - 0.25) / STACK_LAYER));
    build.box(each - 0.5, 0.2 + (layers - 1) * STACK_LAYER, wide - 0.35, LUMBER.gap, X, 0, 0);
    for (let i = 0; i < layers; i++) {
      const [slip, short] = [(random() - 0.5) * 0.16, random() * 0.2];
      build.box(
        each - 0.16 - short,
        0.105,
        wide - random() * 0.12,
        toneOf(),
        X + slip,
        0.25 + i * STACK_LAYER,
        0,
      );
    }
    if (age == 'fresh') continue;
    // a cover of boards that lets the rain run off to the north
    const boards = Math.max(3, Math.round(each / 0.8));
    for (let i = 0; i < boards; i++) {
      const u = X - each / 2 + (each * (i + 0.5)) / boards;
      const lift = 0.06 + random() * 0.05;
      build.box(each / boards - 0.04, 0.04, wide + 0.6, toneOf(), u, top + 0.16 + lift, 0, -0.05);
    }
  }
  obstacles.push([x, y, angle, long / 2 + 0.3, wide / 2 + 0.3]);
}

/**
 * Leans planks on both sides of a trestle.
 *
 * @param {number[]} row - as in LEANING_PLANKS
 * @param {Function} random - from createRandom
 */
function leanPlanks([x, y, angle, long], random) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const beam = 2.3;
  for (const X of [-long / 2, 0, long / 2])
    for (const side of [-1, 1])
      build.box(0.12, beam + 0.15, 0.12, LUMBER.old[1], X, -0.1, side * 0.45, -side * 0.38);
  build.box(long + 0.5, 0.14, 0.14, LUMBER.old[0], 0, beam - 0.15, 0);
  for (const side of [-1, 1])
    for (let X = -long / 2; X < long / 2; X += 0.22) {
      if (random() < 0.16) continue;
      const [reach, lean] = [3.6 + random() * 0.9, 0.5 + random() * 0.07];
      const tone = LUMBER.fresh[Math.floor(random() * 3)];
      build.box(
        0.16,
        reach,
        0.035,
        tone,
        X,
        (Math.cos(lean) * reach - reach) / 2,
        side * (1.15 - random() * 0.1),
        -side * lean,
      );
    }
  obstacles.push([x, y, angle, long / 2 + 0.3, 1.9]);
}

/**
 * Heaps logs, which lie nearly the same way.
 *
 * @param {number[]} heap - as in LOG_HEAPS
 * @param {Function} random - from createRandom
 */
function heapLogs([x, y, angle, long, count], random) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const wide = Math.ceil((count * 2) / 5);
  for (let i = 0, layer = 0, place = 0; i < count; i++, place++) {
    if (place >= wide - layer * 2) [layer, place] = [layer + 1, 0];
    const thick = 0.15 + random() * 0.09;
    const Z = (place - (wide - layer * 2 - 1) / 2) * 0.46 + (random() - 0.5) * 0.08;
    const turn = (random() - 0.5) * 0.14;
    const reach = long * (0.85 + random() * 0.2);
    const log = new THREE.CylinderGeometry(thick * 0.82, thick, reach, 9, 1, true).rotateZ(Math.PI / 2);
    const [X, Y] = [(random() - 0.5) * 0.7, 0.2 + layer * 0.36];
    build.add(log, LUMBER.bark[i % 3], X, Y, Z, 0, turn);
    for (const end of [-1, 1]) {
      const disc = new THREE.CircleGeometry(end > 0 ? thick : thick * 0.82, 9).rotateY((end * Math.PI) / 2);
      build.add(disc.translate((end * reach) / 2, 0, 0), LUMBER.cut, X, Y, Z, 0, turn);
    }
  }
  obstacles.push([x, y, angle, long / 2 + 0.3, wide * 0.23 + 0.3]);
}

/** Raises the silo on its legs, with the pipe from the mill and the heap of shavings beside it. */
function raiseShavingsSilo() {
  const { at, radius, foot, wall, top } = SHAVINGS_SILO;
  const low = groundHeight(...at);
  const build = createBuilder(...at, low, 0.3, sharedTile(...at));
  const { sheets, gap } = LUMBER;
  build.add(new THREE.CylinderGeometry(radius, radius, wall - foot, 24), sheets, 0, (wall + foot) / 2, 0);
  build.add(new THREE.ConeGeometry(radius + 0.15, top - wall, 24), sheets, 0, (wall + top) / 2, 0);
  build.add(new THREE.CylinderGeometry(radius, 0.45, 1, 24), sheets, 0, foot - 0.5, 0);
  for (const y of [foot, (foot + wall) / 2, wall - 0.1])
    build.add(new THREE.CylinderGeometry(radius + 0.04, radius + 0.04, 0.08, 24), gap, 0, y, 0);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      build.box(0.2, foot + 1.2, 0.2, LUMBER.old[1], a * 1.22, -0.4, b * 1.22);
      build.box(0.1, 2.6, 0.08, LUMBER.old[1], 0, 0.2, b * 1.22, 0, 0, a * 0.95);
    }
  obstacles.push([...at, 0.3, radius, radius]);
  const ends = SHAVINGS_PIPE.map(([x, y, up]) => new THREE.Vector3(x - at[0], up, at[1] - y));
  const pipes = createBuilder(...at, low, 0, sharedTile(...at));
  for (const [i, end] of ends.slice(1).entries()) {
    const way = end.clone().sub(ends[i]);
    const pipe = new THREE.CylinderGeometry(0.2, 0.2, way.length() + 0.2, 12);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      way.clone().normalize(),
    );
    pipe.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    pipes.add(pipe, sheets, ...ends[i].clone().add(end).multiplyScalar(0.5).toArray());
  }
  const [x, y] = SHAVINGS_HEAP.at;
  const heap = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  heap.scale(SHAVINGS_HEAP.half[0], SHAVINGS_HEAP.high + 0.25, SHAVINGS_HEAP.half[1]);
  pipes.add(heap, LUMBER.shavings, x - at[0], groundHeight(x, y) - low - 0.25, at[1] - y);
}

/**
 * Lays out the yard of the sawmill.
 */
export function layLumberYard() {
  const random = createRandom(1920);
  for (const age of ['old', 'fresh'])
    for (const stack of PLANK_STACKS[age]) layLumberStack(stack, age, random);
  for (const row of LEANING_PLANKS) leanPlanks(row, random);
  for (const heap of LOG_HEAPS) heapLogs(heap, random);
  raiseShavingsSilo();
}
