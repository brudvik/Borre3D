/**
 * @file What lies about on the floor of a workshop: stains of oil, cables, boxes of tools, tyres and offcuts.
 *
 * That the floor looked like this is assumed. It gives the halls the look of a place where people have just left.
 */
import { indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { standHere } from '../indoors/furniture.js';

/** The stain, which all houses share. */
let stainPicture;

/**
 * Stains of oil and dust on the floor. They have no colour of their own, only shade.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[][]} areas - X from and to, Z from and to, and how many there are
 * @param {number} seed - for the random places
 */
export function stainFloor(house, areas, seed) {
  stainPicture ??= canvasTexture(256, 256, (c) => {
    const random = createRandom(77);
    for (let i = 0; i < 34; i++) {
      const [x, y, r] = [70 + random() * 116, 70 + random() * 116, 8 + random() * 44];
      const blot = c.createRadialGradient(x, y, 0, x, y, r);
      blot.addColorStop(0, 'rgba(24,21,18,.11)');
      blot.addColorStop(0.6, 'rgba(28,25,21,.055)');
      blot.addColorStop(1, 'rgba(30,27,23,0)');
      c.fillStyle = blot;
      c.fillRect(0, 0, 256, 256);
    }
  });
  const material = indoorPicture(house.name, stainPicture);
  Object.assign(material, { transparent: true, depthWrite: false, roughness: 0.45 });
  material.userData.noShadow = 1;
  const random = createRandom(seed);
  let layer = 0;
  for (const [x0, x1, z0, z1, count] of areas)
    for (let i = 0; i < count; i++) {
      const size = 0.8 + random() * 2.4;
      const blot = new THREE.PlaneGeometry(size, size * (0.6 + random() * 0.4));
      blot.rotateZ(random() * 6.3);
      layer = (layer + 1) % 8;
      const [X, Z] = [x0 + random() * (x1 - x0), z0 + random() * (z1 - z0)];
      house.inner.add(blot, material, X, 0.004 + layer * 0.0006, Z, -Math.PI / 2);
    }
}

/**
 * A cable or a hose that lies in bends on the floor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[][]} line - X and Z of the bends
 * @param {{colour: string, radius: number}} [look] - how it looks
 */
export function layCable(house, line, { colour = '#1e1f1f', radius = 0.014 } = {}) {
  const curve = new THREE.CatmullRomCurve3(line.map(([X, Z]) => new THREE.Vector3(X, radius, Z)));
  const tube = new THREE.TubeGeometry(curve, line.length * 9, radius, 6);
  house.inner.add(tube, house.paint(colour, { roughness: 0.7 }), 0, 0, 0);
}

/**
 * A box of tools with its lid open, or a low trolley with parts.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeToolbox(house, X, Z, turn) {
  const { box } = standHere(house, X, Z, turn);
  const red = house.paint('#8c3a30', { roughness: 0.5 });
  const steel = house.paint('#8b9193', { metalness: 0.4, roughness: 0.5 });
  for (const v of [-0.12, 0.12]) box(0.52, 0.2, 0.02, red, 0, 0, v);
  for (const u of [-0.25, 0.25]) box(0.02, 0.2, 0.24, red, u, 0, 0);
  box(0.5, 0.02, 0.22, steel, 0, 0.02, 0);
  for (const e of [-1, 1]) box(0.5, 0.05, 0.16, red, 0, 0.24, e * 0.24);
  box(0.44, 0.03, 0.03, steel, 0, 0.3, 0);
  for (let i = 0; i < 5; i++)
    box(0.3 - i * 0.03, 0.02, 0.025, steel, -0.05 + i * 0.02, 0.19, -0.08 + i * 0.04);
}

/**
 * Tyres in a stack.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} count - how many
 */
export function stackTyres(house, X, Z, count) {
  const rubber = house.paint('#1d1d1c', { roughness: 0.95 });
  for (let i = 0; i < count; i++)
    house.inner.add(
      new THREE.TorusGeometry(0.36, 0.125, 10, 24),
      rubber,
      X + ((i * 5) % 3) * 0.03,
      0.125 + i * 0.24,
      Z + ((i * 7) % 4) * 0.02,
      Math.PI / 2,
    );
  house.block(X, Z, 0.5, 0.5);
}

/**
 * Strips and corners of sheet metal that were cut off and swept together.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the heap
 * @param {number} Z - the middle of the heap
 * @param {number} count - how many pieces
 */
export function sweepOffcuts(house, X, Z, count) {
  const random = createRandom(Math.round(X * 31 + Z * 17) + 900);
  const bare = house.paint('#b9bfc0', { metalness: 0.5, roughness: 0.42 });
  for (let i = 0; i < count; i++) {
    const reach = random() ** 2 * 0.9;
    const angle = random() * 6.3;
    house.inner.box(
      0.05 + random() * 0.4,
      0.006,
      0.03 + random() * 0.1,
      bare,
      X + Math.cos(angle) * reach,
      0.01 + (1 - reach) * random() * 0.12,
      Z + Math.sin(angle) * reach,
      (random() - 0.5) * 0.5,
      random() * 6.3,
      (random() - 0.5) * 0.5,
    );
  }
}
