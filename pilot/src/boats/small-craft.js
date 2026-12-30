/**
 * @file Small boats that move over the water with a visitor on board: the hull as one mesh, and the white water behind.
 */
import { createBuilder } from '../core/builder.js';
import { scene } from '../core/stage.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { HULL_HALF } from '../ferry/ship-plan.js';
import { buildWake } from '../ferry/wake.js';
import { createFleet } from '../landmarks/fleet.js';

/** The wake of a small boat, compared with the one behind the ferry. */
const SMALL_WAKE = 0.2;

/** Small boats are drawn when they are nearer than this, in metres. */
const CRAFT_SIGHT = 2600;

/**
 * Builds a boat that can move.
 *
 * @param {Object} shape - as for hullPoint in boat-hull.js
 * @param {number} deep - how deep it lies in the water, in metres
 * @param {Function} build - takes a builder and a function that adds a geometry with a colour
 * @returns {Object} the `group`, with X towards the stem and zero at the water, and what steers it: x, y, angle, speed
 */
export function buildCraft(shape, deep, build) {
  const parts = new Map();
  const builder = createBuilder(0, 0, -deep, 0, parts);
  build(builder, (geometry, colour) => builder.add(geometry, colour, 0, 0, 0));
  const fleet = createFleet();
  fleet.add(parts, [0, 0, 0], 0);
  const group = new THREE.Group();
  group.add(fleet.finish());
  scene.add(group);
  const wake = buildWake({
    scale: [shape.long / 2 / SMALL_WAKE / HULL_HALF.length, shape.beam / 2 / SMALL_WAKE / HULL_HALF.beam],
  });
  wake.mesh.scale.set(SMALL_WAKE, 1, SMALL_WAKE);
  return { shape, group, wake, x: 0, y: 0, angle: 0, speed: 0, clock: 0 };
}

/**
 * Shows a boat where it is, rocking a little.
 *
 * @param {Object} craft - from buildCraft
 * @param {number} dt - time step in seconds
 * @param {number[]} eyes - where the visitor is, metres east and north
 * @param {number} full - metres per second at full speed
 */
export function showCraft(craft, dt, [east, north], full) {
  const { group, wake, x, y, angle, speed } = craft;
  craft.clock += dt;
  const { clock } = craft;
  const pull = Math.min(1, Math.abs(speed) / full);
  group.position.set(x, SEA_LEVEL + 0.03 * Math.sin(clock * 1.1) + 0.02 * pull * Math.sin(clock * 2.3), -y);
  group.rotation.set(0.018 * Math.sin(clock * 1.35 + 1), angle, 0.008 * Math.sin(clock * 0.9) + 0.014 * pull);
  group.visible = Math.hypot(x - east, y - north) < CRAFT_SIGHT;
  wake.mesh.visible = group.visible && pull > 0.08;
  wake.mesh.position.set(x, wake.mesh.position.y, -y);
  wake.mesh.rotation.y = speed < 0 ? angle + Math.PI : angle;
  wake.strength.value = pull * 0.85;
}

/**
 * A point on a boat, on the map.
 *
 * @param {Object} craft - from buildCraft
 * @param {number} along - metres from the middle towards the stem
 * @param {number} across - metres to the right
 * @returns {number[]} metres east and north
 */
export function fromCraft({ x, y, angle }, along, across) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x + cos * along + sin * across, y + sin * along - cos * across];
}

/**
 * A point on the map, seen from a boat.
 *
 * @param {Object} craft - from buildCraft
 * @param {number} east - metres east of the origin
 * @param {number} north - metres north of the origin
 * @returns {number[]} metres along and across
 */
export function onCraft({ x, y, angle }, east, north) {
  const [dx, dy, cos, sin] = [east - x, north - y, Math.cos(angle), Math.sin(angle)];
  return [dx * cos + dy * sin, dx * sin - dy * cos];
}
