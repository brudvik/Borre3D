/**
 * @file The whole bus: body, inside, wheels that turn, and the folding door.
 */
import { createBuilder } from '../core/builder.js';
import { indoorPaint } from '../core/indoor-light.js';
import { paint } from '../core/materials.js';
import { oneWayPane, openWall } from '../core/open-walls.js';
import { clearGlass } from '../core/clear-glass.js';
import { BUS_LAMPS, buildBusBody } from './bus-body.js';
import { buildBusInterior } from './bus-interior.js';
import { BUS } from './bus-shapes.js';

/**
 * One pair of wheels on their axle.
 *
 * @param {THREE.Group} group - the bus
 * @param {number} X - where the axle is
 * @param {number} width - width of the tyres
 * @returns {THREE.Group}
 */
function addWheels(group, X, width) {
  const axle = new THREE.Group();
  const build = createBuilder(0, 0, 0, 0);
  const tyre = paint('#191918', { roughness: 0.95 });
  const rim = paint('#8f9794', { metalness: 0.3, roughness: 0.5 });
  const disc = (radius, depth, material, Z) =>
    build.add(new THREE.CylinderGeometry(radius, radius, depth, 28), material, 0, 0, Z, Math.PI / 2);
  for (const side of [-1, 1]) {
    disc(BUS.wheel, width, tyre, side * (1.17 - width / 2));
    disc(0.29, 0.02, rim, side * 1.175);
    disc(0.09, 0.07, rim, side * 1.19);
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      build.box(0.05, 0.05, 0.012, tyre, 0.2 * Math.cos(angle), 0.2 * Math.sin(angle) - 0.025, side * 1.186);
    }
  }
  build.finish(axle);
  axle.position.set(X, BUS.wheel, 0);
  group.add(axle);
  return axle;
}

/**
 * One of the two leaves of the door.
 *
 * @param {THREE.Group} group - the bus
 * @param {number} end - 1 for the front leaf and -1 for the back one
 * @param {THREE.Material} glass - bare glass
 * @returns {THREE.Group} turns around its outer edge
 */
function addDoorLeaf(group, end, glass) {
  const { door, belt, window } = BUS;
  const leaf = new THREE.Group();
  const build = createBuilder(0, 0, 0, 0);
  const width = (door.to - door.from) / 2 - 0.01;
  const [from, to] = end > 0 ? [-width, 0] : [0, width];
  const middle = (from + to) / 2;
  const pane = [middle - 0.15, middle + 0.15, window.sill, window.top - 0.08];
  const blue = paint('#2c76a8', { roughness: 0.35, side: 2 });
  const grey = paint('#b3b8b8', { roughness: 0.4, side: 2 });
  const lining = indoorPaint(BUS_LAMPS, '#7d8a8c');
  for (const [bottom, top, material] of [
    [door.sill, belt, blue],
    [belt, door.top, grey],
  ])
    openWall(build, { side: 'l', at: 0, from, to, bottom, top, openings: bottom == belt ? [pane] : [] }, [
      { material, thickness: 0.02, offset: 0.01 },
      { material: lining, thickness: 0.015, offset: -0.012 },
    ]);
  oneWayPane(build, 'l', middle, pane[2], [0.3, pane[3] - pane[2]], 0.012, 1, glass);
  build.box(0.02, 0.5, 0.03, paint('#c9c8c0', { metalness: 0.6, roughness: 0.35 }), middle, 1.0, -0.04);
  build.finish(leaf);
  leaf.position.set(end > 0 ? door.to : door.from, 0, BUS.side - 0.03);
  group.add(leaf);
  return leaf;
}

/**
 * Builds the bus.
 *
 * @returns {{group: THREE.Group, inside: THREE.Group, glass: Object[], turnWheels: function(number): void,
 *   openDoor: function(number): void, showDestination: function(boolean): void}}
 */
export function buildBus() {
  const group = new THREE.Group();
  const bare = clearGlass(0.5);
  const { signs, saloon } = buildBusBody(group, bare);
  const [toHorten, toSkoppum] = signs;
  const inside = new THREE.Group();
  buildBusInterior(inside);
  group.add(inside);
  const wheels = [addWheels(group, BUS.axles.front, 0.24), addWheels(group, BUS.axles.back, 0.46)];
  const leaves = [-1, 1].map((end) => addDoorLeaf(group, end, bare.material));
  return {
    group,
    inside,
    glass: [bare, saloon],
    turnWheels: (metres) => {
      for (const axle of wheels) axle.rotation.z = -metres / BUS.wheel;
    },
    openDoor: (openness) => {
      const angle = openness * openness * (3 - 2 * openness) * 1.5;
      leaves[0].rotation.y = angle;
      leaves[1].rotation.y = -angle;
    },
    showDestination: (isHorten) => {
      toHorten.visible = isHorten;
      toSkoppum.visible = !isHorten;
    },
  };
}
