/**
 * @file Puts the parts of a ferry together.
 */
import { createBuilder } from '../core/builder.js';
import { lampGlobe } from '../core/indoor-light.js';
import { scene } from '../core/stage.js';
import { addShipFlag } from '../landmarks/flags.js';
import { HULL_PAINT, buildHull } from './ship-hull.js';
import { BULWARK, DECKS, FLAGSTAFF, HULL_HALF, SHIP_GATES } from './ship-plan.js';
import { SHIP_LAMPS } from './ship-paint.js';
import { furnishSaloons } from './ship-rooms.js';
import { dressBulkheads } from './ship-walls.js';
import { addShipSafety, raiseFunnelShaft } from './ship-safety.js';
import { VARNISHED } from './ship-sundeck.js';
import { buildShipTop } from './ship-top.js';
import { buildWake } from './wake.js';

/**
 * Hangs the two gates in the bulwark. One of them is open when the ship lies by the stairs on the quay.
 *
 * @param {THREE.Group} group - the ship
 * @returns {THREE.Group[]} the gates, the one away from the bridge first
 */
function hangShipGates(group) {
  const high = BULWARK - DECKS.passengers;
  return SHIP_GATES.map(([from, to]) => {
    const gate = new THREE.Group();
    const build = createBuilder(0, 0, 0, 0);
    const [long, middle, Z] = [to - from, (from + to) / 2, 0.06 - HULL_HALF.beam];
    build.box(long, high - 0.04, 0.08, HULL_PAINT.white, middle, DECKS.passengers + 0.03, Z);
    build.box(long, 0.07, 0.16, VARNISHED, middle, BULWARK, Z);
    build.finish(gate);
    group.add(gate);
    return gate;
  });
}

/**
 * Builds a ferry, and adds it to the world.
 *
 * @param {Object} ship - from SHIPS
 * @returns {Object} the ship: `group`, what is `inside`, the `plank` to the stairs on the quay, the `gates` in the
 *   bulwark, and the `wake`
 */
export function buildShip(ship) {
  const [group, inside] = [new THREE.Group(), new THREE.Group()];
  const [outer, inner] = [createBuilder(0, 0, 0, 0), createBuilder(0, 0, 0, 0)];
  buildHull(outer, inner, { lamp: lampGlobe(SHIP_LAMPS) });
  buildShipTop(outer, ship);
  if (ship.funnels == 2) raiseFunnelShaft(outer);
  furnishSaloons(inner);
  dressBulkheads(inner);
  addShipSafety(inner);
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
  const [along, up] = FLAGSTAFF;
  addShipFlag(group, [along, 0, up + 2], 2.2);
  return { ...ship, group, inside, plank, gates: hangShipGates(group), wake: buildWake(ship) };
}
