/**
 * @file Doors that open for the visitor when they are unlocked.
 */
import { createBuilder } from '../core/builder.js';
import { indoorPaint } from '../core/indoor-light.js';
import { paint } from '../core/materials.js';
import { oneWayPane } from '../core/open-walls.js';
import { state } from '../core/state.js';
import { announce } from '../hud/announce.js';
import { movingObstacles } from '../visitor/collision.js';

/** Metres from the visitor to a door when it opens. */
const OPENS_WITHIN = 1.9;

/** Seconds a door takes to open. */
const SWING_TIME = 0.7;

/** Doors wider than this have two leaves, in metres. */
const WIDEST_LEAF = 1.15;

/** Seconds between two messages about a locked door. */
const MESSAGE_PAUSE = 8;

/** Seconds since the last message about a locked door. */
let sinceMessage = MESSAGE_PAUSE;

/**
 * Builds one leaf with panels, and glass in the upper half when the door is glazed.
 *
 * @param {THREE.Group} leaf - gets the parts; the hinge is at its middle, and the leaf lies along X
 * @param {number} width - width, negative when the leaf lies the other way
 * @param {number} height - height
 * @param {{isGlazed: boolean, out: number, glass: THREE.Material}} door - glazed or not, the
 *   outside, and the glass there
 * @param {THREE.Material} material - of the wood
 */
function buildLeaf(leaf, width, height, { isGlazed, out, glass }, material) {
  const build = createBuilder(0, 0, 0, 0);
  const [size, middle] = [Math.abs(width), width / 2];
  const rail = 0.12;
  for (const u of [middle - size / 2 + rail / 2, middle + size / 2 - rail / 2])
    build.box(rail, height, 0.045, material, u, 0, 0);
  const glassFrom = isGlazed ? 0.95 : height * 0.56;
  const inner = size - 2 * rail + 0.03;
  for (const y of [0, glassFrom - rail, height - rail]) build.box(inner, rail, 0.045, material, middle, y, 0);
  build.box(inner, glassFrom - 2 * rail, 0.02, material, middle, rail, 0);
  if (!isGlazed) build.box(inner, height - glassFrom - rail, 0.02, material, middle, glassFrom, 0);
  const brass = paint('#a98f56', { metalness: 0.6, roughness: 0.4 });
  const handle = width - Math.sign(width) * 0.07;
  for (const e of [-1, 1])
    build.box(0.11, 0.025, 0.03, brass, handle - Math.sign(width) * 0.03, 1.02, e * 0.055);
  build.finish(leaf);
  if (!isGlazed || !out) return;
  const glazing = createBuilder(0, 0, 0, 0);
  oneWayPane(glazing, 'l', middle, glassFrom, [inner, height - glassFrom - rail], 0, out, glass);
  leaf.userData.glass = new THREE.Group();
  glazing.finish(leaf.userData.glass);
  leaf.add(leaf.userData.glass);
}

/**
 * Hangs a door in an opening.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} wall - the wall
 * @param {Object} opening - the door, with `buildLeaf` when its leaves have a look of their own
 */
export function hangDoor(house, { side, at, out = 0, bottom = house.look.floor ?? 0 }, opening) {
  const { width, y1, kind, isGlazed = false, colour = house.look.door } = opening;
  const material = out ? paint(colour) : indoorPaint(house.name, colour);
  const isDouble = width > WIDEST_LEAF;
  const size = isDouble ? width / 2 : width;
  const leaves = (isDouble ? [-1, 1] : [opening.hinge ?? -1]).map((hinge) => {
    const pivot = new THREE.Group();
    const leaf = new THREE.Group();
    // seen along X, the outside of a wall along Z is on the other side
    const [wide, high] = [-hinge * (size - 0.003), y1 - opening.y0 - 0.02];
    if (opening.buildLeaf) {
      const build = createBuilder(0, 0, 0, 0);
      opening.buildLeaf(build, wide, high);
      build.finish(leaf);
    } else buildLeaf(leaf, wide, high, { isGlazed, out, glass: house.look.glass }, material);
    pivot.add(leaf);
    const u = opening.at + (hinge * width) / 2;
    pivot.position.set(side == 'l' ? u : at, opening.y0 + 0.01, side == 'l' ? at : u);
    if (side == 'g') pivot.rotation.y = -Math.PI / 2;
    (out ? house.shell : house.inside).add(pivot);
    return { leaf, hinge };
  });
  const [X, Z] = side == 'l' ? [opening.at, at] : [at, opening.at];
  const [halfLength, halfWidth] = side == 'l' ? [width / 2, 0.45] : [0.45, width / 2];
  if (kind == 'shut') return house.block(X, Z, halfLength, halfWidth, bottom);
  const ground = house.toGround(X, Z);
  const floor = house.base + bottom;
  const obstacle = [
    ...ground,
    house.angle,
    halfLength,
    halfWidth,
    floor - 1,
    floor + Math.min(2.15, y1 - opening.y0),
  ];
  movingObstacles.push(obstacle);
  // doors swing into the house
  const swing = opening.swing ?? (out ? -out : 1);
  house.doors.push({ leaves, ground, floor, obstacle, isOuter: !!out, openness: 0, swing });
}

/**
 * Opens the doors near the visitor, and closes the others.
 *
 * @param {Object} house - from createOpenHouse
 * @param {boolean} isUnlocked - can the outer doors be opened?
 * @param {number} dt - time step in seconds
 */
export function moveDoors(house, isUnlocked, dt) {
  sinceMessage += dt / 2;
  for (const door of house.doors) {
    const feet = state.eyeHeight - 1.7;
    const away = Math.hypot(state.x - door.ground[0], state.y - door.ground[1]);
    const isNear =
      away < OPENS_WITHIN && Math.abs(feet - door.floor) < 1.6 && !state.flying && !state.passenger;
    const canOpen = isUnlocked || !door.isOuter;
    if (isNear && !canOpen && away < 1.2 && sinceMessage > MESSAGE_PAUSE) {
      sinceMessage = 0;
      announce(house.closedMessage ?? 'Døren er låst.');
    }
    const wanted = isNear && canOpen ? 1 : 0;
    if (door.openness == wanted) continue;
    const step = dt / SWING_TIME;
    door.openness += Math.max(-step, Math.min(step, wanted - door.openness));
    const angle = 1.5 * door.openness * door.openness * (3 - 2 * door.openness);
    for (const { leaf, hinge } of door.leaves) {
      leaf.rotation.y = angle * hinge * door.swing;
      // the glass shows an imagined room, which does not fit an open door
      if (leaf.userData.glass) leaf.userData.glass.visible = door.openness == 0;
    }
    door.obstacle[0] = door.openness > 0.45 ? 1e6 : door.ground[0];
  }
}
