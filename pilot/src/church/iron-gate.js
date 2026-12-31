/**
 * @file The two leaves of wrought iron in the gate of the churchyard. They are gone today. Pictures of the street from
 * 2009, 2010, 2012 and 2017 show them, and a photo from 1950 shows the same bars in the same places.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { scene } from '../core/stage.js';
import { moveDoors } from '../indoors/doors.js';
import { movingObstacles } from '../visitor/collision.js';

/** Black iron, a little worn. */
const blackIron = paint('#25282a', { metalness: 0.45, roughness: 0.62 });

/** Where the double bars lie, in metres above the lowest one. */
const BAR_LEVELS = [0.08, 0.29, 0.5, 0.71, 0.92, 1.13];

/** Metres from the lowest bar to the ground. */
const UNDER_THE_LEAF = 0.06;

/** Width of the leaf in the north, which has three fields, and of the one in the south, which has one. */
const LEAF_WIDTHS = [2.02, 0.7];

/** The gate as something with doors, so that it opens for the visitor. */
const ironGate = { doors: [] };

/**
 * One field of a leaf: double bars from side to side, and between them a short bar that stands now to the right and now
 * to the left.
 *
 * @param {Object} build - builder of the leaf
 * @param {number} left - X of the left side
 * @param {number} wide - width in metres
 * @param {number} rows - how many rows of short bars there are, from below
 */
function forgeField(build, left, wide, rows) {
  const middle = left + wide / 2;
  build.box(wide, 0.022, 0.014, blackIron, middle, 0, 0);
  for (const level of BAR_LEVELS)
    for (const e of [-1, 1]) build.box(wide, 0.012, 0.014, blackIron, middle, level + e * 0.016 - 0.006, 0);
  for (let i = 0; i < rows; i++) {
    const tall = BAR_LEVELS[i + 1] - BAR_LEVELS[i] - 0.032;
    const X = i % 2 ? left + 0.135 : left + wide - 0.135;
    build.box(0.014, tall, 0.014, blackIron, X, BAR_LEVELS[i] + 0.016, 0);
  }
}

/**
 * Forges a leaf. It lies along X from its hinge.
 *
 * @param {THREE.Group} leaf - gets the parts
 * @param {number} wide - width in metres, negative when the leaf lies the other way
 * @param {number} fields - how many fields it has
 */
function forgeLeaf(leaf, wide, fields) {
  const build = createBuilder(0, 0, 0, 0);
  const [from, size, side] = [Math.min(0, wide), Math.abs(wide), Math.sign(wide)];
  const top = BAR_LEVELS[5];
  for (let i = 0; i <= fields; i++)
    build.box(0.03, top + 0.05, 0.03, blackIron, from + (size * i) / fields, -0.012, 0);
  const isNarrow = fields == 1;
  for (let i = 0; i < fields; i++)
    forgeField(build, from + (size * i) / fields, size / fields, isNarrow ? 3 : 5);
  // the boxes of the locks, on both sides of the slit where the leaves meet
  build.box(0.1, 0.19, 0.035, blackIron, wide - side * 0.065, BAR_LEVELS[3] + 0.01, 0);
  if (isNarrow) {
    // a cross in half a ring, over the way in
    const X = wide / 2;
    build.add(new THREE.TorusGeometry(0.155, 0.008, 6, 20, Math.PI), blackIron, X, top, 0, 0, 0, Math.PI);
    build.box(0.016, 0.28, 0.014, blackIron, X, top - 0.16, 0);
  } else build.box(0.11, 0.014, 0.05, blackIron, wide - side * 0.1, BAR_LEVELS[3] + 0.13, 0.03);
  for (const y of [0.02, 0.9])
    build.add(new THREE.CylinderGeometry(0.024, 0.024, 0.07, 8), blackIron, -side * 0.012, y + 0.035, 0);
  build.finish(leaf);
}

/**
 * Hangs both leaves on the pins in the pillars.
 *
 * @param {Object} place - where the gate is
 * @param {number[]} place.at - metres east and north, and the height of the ground
 * @param {number} place.angle - direction in radians
 * @param {number} place.half - half the width between the pillars
 * @param {number} place.Z - how far in front of the middle of the pillars the leaves hang
 */
export function hangIronGate({ at: [x, y, ground], angle, half, Z }) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const leaves = [-1, 1].map((hinge, i) => {
    const [X, leaf] = [hinge * (half - 0.03), new THREE.Group()];
    forgeLeaf(leaf, -hinge * LEAF_WIDTHS[i], i ? 1 : 3);
    leaf.position.set(x + X * cos + Z * sin, ground + UNDER_THE_LEAF, -(y + X * sin - Z * cos));
    const pivot = new THREE.Group();
    pivot.position.copy(leaf.position);
    pivot.rotation.y = angle;
    leaf.position.set(0, 0, 0);
    pivot.add(leaf);
    scene.add(pivot);
    return { leaf, hinge };
  });
  const middle = [x + Z * sin, y - Z * cos];
  const obstacle = [...middle, angle, half, 0.22, ground - 1, ground + 1.3];
  ironGate.doors.push({ leaves, ground: middle, floor: ground, obstacle, openness: 0, swing: -1 });
}

/**
 * Opens the gate for a visitor who comes near, and closes it again. It stops nobody before the first frame, since the
 * tall grass grows along what is closed, and it is planted while the model is built.
 *
 * @param {number} dt - time step in seconds
 */
export function updateIronGate(dt) {
  for (const { obstacle } of ironGate.doors)
    if (!movingObstacles.includes(obstacle)) movingObstacles.push(obstacle);
  moveDoors(ironGate, true, dt);
}
