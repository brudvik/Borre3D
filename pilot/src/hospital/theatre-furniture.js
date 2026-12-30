/**
 * @file What stood in the operating theatres and around them: tables, lamps, sterilisers and the machine for
 * ether.
 *
 * Gjengangeren told on 23 April 1954 of two tables for 12 200 and 7000 kroner, lamps for 4500, green tiles that
 * did not reflect the light, and a modern plant for anaesthesia. The shapes are assumed.
 */
import { indoorPaint, lampGlobe } from '../core/indoor-light.js';
import { standHere } from '../indoors/furniture.js';
import { wardPaint } from './ward-furniture.js';

/**
 * An operating table on one foot, with a sheet over it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians; the head is at the back
 */
export function placeOperatingTable(house, X, Z, turn) {
  const { enamel, steel, linen, rubber } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  box(0.62, 0.16, 0.95, enamel, 0, 0, 0);
  add(new THREE.CylinderGeometry(0.14, 0.17, 0.62, 18), steel, 0, 0.46, 0);
  box(0.4, 0.12, 0.6, enamel, 0, 0.74, 0);
  for (const [length, v] of [
    [0.34, -0.86],
    [0.72, -0.3],
    [0.86, 0.52],
  ])
    box(0.56, 0.07, length, rubber, 0, 0.87, v);
  box(0.6, 0.012, 1.5, linen, 0, 0.94, 0.12);
  for (const u of [-0.31, 0.31]) box(0.012, 0.28, 1.4, linen, u, 0.67, 0.12);
  // the wheel that lifts it, and the pedal
  const wheel = new THREE.TorusGeometry(0.12, 0.012, 8, 20);
  add(wheel, steel, 0, 0.62, 0.36);
  box(0.1, 0.03, 0.22, rubber, 0, 0.1, 0.58);
  block(0.5, 1.1);
}

/**
 * The large lamp over the table: a dish with several lamps on an arm from the ceiling.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} [radius] - of the dish
 */
export function hangTheatreLamp(house, X, Z, radius = 0.46) {
  const { enamel, steel } = wardPaint(house);
  const { height } = house.look;
  const y = height - 0.82;
  house.inner.box(0.05, 0.6, 0.05, steel, X, height - 0.6, Z);
  house.inner.add(new THREE.SphereGeometry(radius, 28, 8, 0, 7, 0, 1.15), enamel, X, y - radius * 0.35, Z);
  const count = 6;
  for (let i = 0; i <= count; i++) {
    const [a, r] = [(i * 2 * Math.PI) / count, i == count ? 0 : radius * 0.58];
    const lamp = new THREE.CylinderGeometry(radius * 0.2, radius * 0.22, 0.05, 16);
    house.inner.add(lamp, lampGlobe(house.name), X + r * Math.cos(a), y + 0.03, Z + r * Math.sin(a));
  }
  house.inner.add(new THREE.TorusGeometry(radius * 0.92, 0.015, 8, 32), steel, X, y + 0.02, Z, Math.PI / 2);
}

/**
 * The machine for anaesthesia: bottles of gas on a trolley, with gauges and a bag.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeAnaesthesia(house, X, Z, turn) {
  const { enamel, steel, rubber } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  box(0.6, 0.04, 0.45, enamel, 0, 0.12, 0);
  box(0.6, 0.04, 0.45, enamel, 0, 0.92, 0);
  for (const u of [-0.28, 0.28]) box(0.03, 1.4, 0.03, steel, u, 0.12, -0.2);
  const bottles = ['#e9e6da', '#4a6f8a', '#3a3f3e'];
  bottles.forEach((colour, i) => {
    const u = -0.2 + i * 0.2;
    add(new THREE.CylinderGeometry(0.065, 0.065, 0.66, 16), indoorPaint(house.name, colour), u, 0.49, -0.1);
    add(new THREE.CylinderGeometry(0.02, 0.03, 0.08, 10), steel, u, 0.86, -0.1);
    const gauge = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16);
    add(gauge.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2)), enamel, u, 1.36, -0.17);
  });
  box(0.5, 0.18, 0.05, enamel, 0, 1.27, -0.21);
  add(new THREE.SphereGeometry(0.1, 14, 10), rubber, 0.36, 0.72, 0.12);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), steel, 0.1, 1.02, 0.08);
  block(0.45, 0.4);
}

/**
 * A steriliser: a drum of steel that lies on a stand, with a wheel on its door.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 */
export function placeSteriliser(house, X, Z, turn) {
  const { enamel, steel, rubber } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  for (const u of [-0.28, 0.28]) for (const v of [0.12, 0.72]) box(0.04, 0.72, 0.04, enamel, u, 0, v);
  const lying = () => new THREE.Matrix4().makeRotationX(Math.PI / 2);
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.82, 28).applyMatrix4(lying()), steel, 0, 1.02, 0.42);
  add(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 28).applyMatrix4(lying()), steel, 0, 1.02, 0.85);
  add(new THREE.TorusGeometry(0.16, 0.016, 8, 20), rubber, 0, 1.02, 0.92);
  for (let i = 0; i < 3; i++) box(0.31, 0.018, 0.018, rubber, 0, 1.01, 0.92, i);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16).applyMatrix4(lying()), enamel, 0.24, 1.5, 0.3);
  box(0.03, 0.7, 0.03, steel, 0.24, 1.35, 0.26);
  block(0.45, 0.6, 0, 0.45);
}

/**
 * The basins where the surgeons washed, with long taps that were moved with the elbows.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} [count] - number of basins
 */
export function hangScrubBasins(house, X, Z, turn, count = 2) {
  const { enamel, steel } = wardPaint(house);
  const { box } = standHere(house, X, Z, turn);
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * 0.8;
    box(0.62, 0.05, 0.46, enamel, u, 0.72, 0.25);
    for (const e of [-0.3, 0.3]) box(0.03, 0.22, 0.46, enamel, u + e, 0.72, 0.25);
    for (const v of [0.03, 0.47]) box(0.62, v < 0.1 ? 0.45 : 0.22, 0.03, enamel, u, 0.72, v);
    box(0.03, 0.03, 0.24, steel, u, 1.22, 0.15);
    box(0.03, 0.12, 0.03, steel, u, 1.1, 0.26);
    for (const e of [-0.12, 0.12]) box(0.025, 0.025, 0.26, steel, u + e, 1.16, 0.16);
    box(0.26, 0.1, 0.1, steel, u, 1.45, 0.06);
  }
}

/**
 * A drip on a stand.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeDrip(house, X, Z) {
  const { steel, rubber } = wardPaint(house);
  const { box, add } = standHere(house, X, Z, 0.3);
  for (const turn of [0, 1.05, 2.1]) box(0.46, 0.025, 0.03, steel, 0, 0.03, 0, turn);
  box(0.022, 1.85, 0.022, steel, 0, 0.05, 0);
  box(0.3, 0.018, 0.018, steel, 0, 1.88, 0);
  const glass = indoorPaint(house.name, '#d5dfd2', { roughness: 0.1, transparent: true, opacity: 0.7 });
  add(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 14), glass, 0.13, 1.72, 0);
  box(0.008, 0.6, 0.008, rubber, 0.13, 1.02, 0);
}
