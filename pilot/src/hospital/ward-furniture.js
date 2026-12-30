/**
 * @file Furniture for the wards: beds on rubber wheels, night tables, bed lamps, cots, screens and trolleys.
 *
 * Gjengangeren told on 23 April 1954 that the beds had backs that could be raised, and wheels of rubber that
 * could be drawn up, and that the lamp over each bed was a cylinder on a bar from the wall. Shapes and colours
 * are assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { standHere } from '../indoors/furniture.js';

/** Paint that many of the things here share. */
export const wardPaint = (house) => ({
  enamel: indoorPaint(house.name, '#f0eee6', { roughness: 0.35 }),
  linen: indoorPaint(house.name, '#f7f6f1', { roughness: 0.9 }),
  steel: indoorPaint(house.name, '#b9bdbb', { metalness: 0.6, roughness: 0.3 }),
  rubber: indoorPaint(house.name, '#2b2b2a', { roughness: 0.8 }),
  birch: indoorPaint(house.name, '#c9a577', { roughness: 0.55 }),
});

/**
 * A white bed with its head at the back, seen from its foot without a turn.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {{blanket: string, isRaised: boolean, floor: number}} [options] - colour of the blanket, whether the back is
 *   raised, and the height of the floor
 */
export function placeBed(house, X, Z, turn, options = {}) {
  const { blanket = '#a9bccb', isRaised = false, floor } = options;
  const { enamel, linen, rubber } = wardPaint(house);
  const wool = indoorPaint(house.name, blanket, { roughness: 0.95 });
  const { box, add, block } = standHere(house, X, Z, turn, floor);
  for (const v of [-1, 1]) {
    const high = v < 0 ? 1.02 : 0.88;
    for (const u of [-0.43, 0.43]) {
      box(0.035, high - 0.1, 0.035, enamel, u, 0.1, v);
      const wheel = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12);
      add(wheel.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2)), rubber, u, 0.06, v);
    }
    box(0.9, 0.035, 0.035, enamel, 0, high - 0.02, v);
    box(0.86, 0.3, 0.018, enamel, 0, high - 0.36, v);
  }
  box(0.88, 0.05, 1.96, enamel, 0, 0.42, 0);
  box(0.86, 0.13, 1.92, linen, 0, 0.47, 0);
  if (isRaised) {
    const back = new THREE.BoxGeometry(0.84, 0.12, 0.78);
    add(back.applyMatrix4(new THREE.Matrix4().makeRotationX(0.62)), linen, 0, 0.78, -0.6);
    const pillow = new THREE.BoxGeometry(0.62, 0.13, 0.36);
    add(pillow.applyMatrix4(new THREE.Matrix4().makeRotationX(0.75)), linen, 0, 0.98, -0.72);
  } else box(0.64, 0.12, 0.38, linen, 0, 0.6, -0.74);
  box(0.92, 0.09, 1.28, wool, 0, 0.56, 0.32);
  box(0.93, 0.095, 0.2, linen, 0, 0.56, -0.38);
  for (const u of [-0.455, 0.455]) box(0.015, 0.2, 1.24, wool, u, 0.4, 0.32);
  block(0.62, 1.12);
}

/**
 * A night table with a leaf that can be turned out over the bed.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} [number] - decides what stands on it
 */
export function placeNightTable(house, X, Z, turn, number = 0) {
  const { enamel, steel, birch } = wardPaint(house);
  const { box, add } = standHere(house, X, Z, turn);
  box(0.42, 0.6, 0.4, enamel, 0, 0.14, 0);
  box(0.46, 0.03, 0.44, birch, 0, 0.74, 0);
  box(0.36, 0.13, 0.01, birch, 0, 0.56, 0.205);
  box(0.12, 0.015, 0.02, steel, 0, 0.62, 0.215);
  for (const u of [-0.17, 0.17]) for (const v of [-0.16, 0.16]) box(0.03, 0.14, 0.03, steel, u, 0, v);
  const glass = indoorPaint(house.name, '#cfe0e2', { roughness: 0.1, transparent: true, opacity: 0.55 });
  add(new THREE.CylinderGeometry(0.032, 0.028, 0.11, 10), glass, 0.12, 0.83, 0.08);
  if (number % 3 == 0) {
    const vase = indoorPaint(house.name, '#7f9fae', { roughness: 0.3 });
    add(new THREE.CylinderGeometry(0.035, 0.05, 0.15, 10), vase, -0.1, 0.84, -0.06);
    const bloom = indoorPaint(house.name, ['#d9a53a', '#c5544c', '#e7d9ec'][(number / 3) % 3]);
    const leaf = indoorPaint(house.name, '#5d7d48');
    for (let i = 0; i < 5; i++) {
      const [u, v] = [-0.1 + 0.06 * Math.cos(i * 1.26), -0.06 + 0.06 * Math.sin(i * 1.26)];
      box(0.01, 0.16, 0.01, leaf, u, 0.88, v);
      add(new THREE.SphereGeometry(0.032, 8, 6), bloom, u, 1.05 + 0.02 * (i % 3), v);
    }
  } else if (number % 3 == 1)
    for (const [i, colour] of ['#7d3b34', '#39536b'].entries())
      box(0.14, 0.03, 0.2, indoorPaint(house.name, colour), -0.08, 0.77 + i * 0.03, -0.04);
}

/**
 * The lamp over a bed: a cylinder that hangs on a bar out from the wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians; the bar points towards +Z without a turn
 * @param {number} [reach] - length of the bar
 */
export function hangBedLamp(house, X, Z, turn, reach = 0.5) {
  const { steel, enamel, rubber } = wardPaint(house);
  const { box, add } = standHere(house, X, Z, turn);
  box(0.09, 0.22, 0.03, enamel, 0, 1.62, 0.015);
  box(0.018, 0.018, reach, steel, 0, 1.76, reach / 2);
  add(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 14), enamel, 0, 1.6, reach);
  add(new THREE.CylinderGeometry(0.057, 0.057, 0.03, 14), steel, 0, 1.49, reach);
  // the headphones for the radio hang below the switch
  box(0.012, 0.16, 0.012, rubber, 0.03, 1.46, 0.03);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), rubber, 0.03, 1.44, 0.04);
}

/**
 * A cot for a newborn child: a basket of cloth on a white stand.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {string} blanket - colour of the blanket
 */
export function placeCot(house, X, Z, turn, blanket) {
  const { enamel, linen } = wardPaint(house);
  const { box, block } = standHere(house, X, Z, turn);
  for (const u of [-0.2, 0.2]) for (const v of [-0.34, 0.34]) box(0.025, 0.75, 0.025, enamel, u, 0, v);
  box(0.42, 0.02, 0.74, enamel, 0, 0.2, 0);
  for (const u of [-0.215, 0.215]) box(0.015, 0.26, 0.76, linen, u, 0.72, 0);
  for (const v of [-0.375, 0.375]) box(0.43, 0.26, 0.015, linen, 0, 0.72, v);
  box(0.4, 0.1, 0.72, linen, 0, 0.7, 0);
  box(0.38, 0.05, 0.46, indoorPaint(house.name, blanket, { roughness: 0.95 }), 0, 0.8, 0.1);
  box(0.26, 0.05, 0.16, linen, 0, 0.8, -0.25);
  block(0.4, 0.55);
}

/**
 * A folding screen of cloth in three parts.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeScreen(house, X, Z, turn) {
  const { enamel, linen } = wardPaint(house);
  for (const [u, swing] of [
    [-0.6, 0.35],
    [0, 0],
    [0.6, -0.35],
  ]) {
    const { box } = standHere(house, X + Math.cos(turn) * u, Z - Math.sin(turn) * u, turn + swing);
    for (const e of [-0.3, 0.3]) box(0.025, 1.65, 0.025, enamel, e, 0.05, 0);
    for (const y of [0.25, 1.62]) box(0.6, 0.02, 0.02, enamel, 0, y, 0);
    box(0.57, 1.34, 0.008, linen, 0, 0.27, 0);
  }
  standHere(house, X, Z, turn).block(1, 0.3);
}

/**
 * A steel trolley with two or three shelves.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {{length: number, load: string}} [options] - its length, and what lies on it: `instruments`, `dishes`, `linen`
 */
export function placeTrolley(house, X, Z, turn, { length = 0.8, load = 'instruments' } = {}) {
  const { steel, linen, rubber, enamel } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  for (const u of [-length / 2, length / 2])
    for (const v of [-0.22, 0.22]) {
      box(0.022, 0.84, 0.022, steel, u, 0.06, v);
      box(0.03, 0.07, 0.05, rubber, u, 0, v);
    }
  for (const y of [0.28, 0.84]) box(length, 0.018, 0.46, steel, 0, y, 0);
  if (load == 'linen')
    for (const [u, y] of [
      [-0.2, 0.3],
      [0.18, 0.3],
      [-0.18, 0.86],
      [0.2, 0.86],
    ])
      box(0.32, 0.16, 0.38, linen, u, y, 0);
  else if (load == 'dishes')
    for (const [u, y] of [
      [-0.25, 0.86],
      [0.05, 0.86],
      [0.3, 0.86],
      [-0.1, 0.3],
      [0.2, 0.3],
    ]) {
      add(new THREE.CylinderGeometry(0.11, 0.08, 0.05, 14), enamel, u, y + 0.025, 0.04);
      add(new THREE.CylinderGeometry(0.1, 0.08, 0.05, 14), enamel, u, y + 0.075, 0.04);
    }
  else {
    box(length * 0.9, 0.006, 0.4, linen, 0, 0.86, 0);
    add(new THREE.CylinderGeometry(0.1, 0.07, 0.07, 16), enamel, -length * 0.3, 0.9, 0);
    for (let i = 0; i < 6; i++) box(0.012, 0.008, 0.16, steel, -0.05 + i * 0.055, 0.868, 0.02);
    box(0.2, 0.05, 0.12, enamel, length * 0.3, 0.3, 0);
  }
  block(length / 2 + 0.15, 0.4);
}

/**
 * An armchair with an open frame of light wood.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {string} [cloth] - colour of the cloth
 */
export function placeArmchair(house, X, Z, turn, cloth = '#8a9a6a') {
  const { birch } = wardPaint(house);
  const wool = indoorPaint(house.name, cloth, { roughness: 0.95 });
  const { box, add, block } = standHere(house, X, Z, turn);
  box(0.56, 0.13, 0.54, wool, 0, 0.33, 0.02);
  const back = new THREE.BoxGeometry(0.56, 0.56, 0.1);
  add(back.applyMatrix4(new THREE.Matrix4().makeRotationX(-0.24)), wool, 0, 0.68, -0.29);
  for (const u of [-0.32, 0.32]) {
    box(0.035, 0.56, 0.04, birch, u, 0, 0.26);
    box(0.035, 0.52, 0.04, birch, u, 0, -0.26);
    box(0.055, 0.03, 0.62, birch, u, 0.55, 0);
  }
  block(0.42, 0.42);
}
