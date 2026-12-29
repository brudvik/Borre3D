/**
 * @file Puts the parts of a ferry together.
 */
import { createBuilder } from '../core/builder.js';
import { lampGlobe } from '../core/indoor-light.js';
import { scene } from '../core/stage.js';
import { buildHull } from './ship-hull.js';
import { DECKS } from './ship-plan.js';
import { SHIP_LAMPS, furnishSaloons } from './ship-rooms.js';
import { dressBulkheads } from './ship-walls.js';
import { buildShipTop } from './ship-top.js';
import { buildWake } from './wake.js';

/**
 * Builds a ferry, and adds it to the world.
 *
 * @param {Object} ship - from SHIPS
 * @returns {Object} the ship: `group`, what is `inside`, the `plank` to the stairs on the quay, and the `wake`
 */
export function buildShip(ship) {
  const [group, inside] = [new THREE.Group(), new THREE.Group()];
  const [outer, inner] = [createBuilder(0, 0, 0, 0), createBuilder(0, 0, 0, 0)];
  buildHull(outer, inner, { lamp: lampGlobe(SHIP_LAMPS) });
  buildShipTop(outer, ship);
  furnishSaloons(inner);
  dressBulkheads(inner);
  outer.finish(group);
  inner.finish(inside);
  group.add(inside);
  // the older ship is narrower, and needs a plank between her side and the stairs
  const plank = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.08, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: 0.9 }),
  );
  plank.position.set(0, DECKS.passengers + 0.02, -7.45);
  plank.visible = false;
  group.add(plank);
  group.scale.set(ship.scale[0], 1, ship.scale[1]);
  scene.add(group);
  return { ...ship, group, inside, plank, wake: buildWake(ship) };
}
