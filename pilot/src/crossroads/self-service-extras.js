/**
 * @file Three things that people remember from Ludv. Amundsen's shop (BORRE-288), told in Borreminne 2020, pages 156 to
 * 159: the rack with magazines right inside the door, the old coffee mill that the customers could use, and the large
 * wall of glass between the shop and the office, with a picture blown into it.
 *
 * Where the mill and the glass wall stood, how they looked, and what the picture showed, is not told. It is assumed.
 */
import { standardMaterial } from '../core/materials.js';
import { standHere } from '../indoors/furniture.js';

/** Colours of the covers in the rack. No real magazines are shown. */
const COVERS = ['#b8413a', '#e3cf74', '#5f8aa6', '#dedacb', '#7d9b62', '#d58a4a', '#94647f'];

/**
 * The rack with magazines, in four rows that lean back.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - which way it faces
 */
export function placeMagazines(house, X, Z, turn) {
  const { box } = standHere(house, X, Z, turn);
  const wire = house.paint('#8d9192', { metalness: 0.6, roughness: 0.4 });
  for (const u of [-0.5, 0.5]) box(0.025, 1.6, 0.3, wire, u, 0, 0);
  for (let row = 0; row < 4; row++) {
    const y = 0.3 + row * 0.33;
    box(1, 0.02, 0.1, wire, 0, y - 0.02, 0.1 - row * 0.05);
    for (let i = 0; i < 5; i++) {
      const cover = house.paint(COVERS[(row * 3 + i * 2) % COVERS.length]);
      const [u, v] = [-0.39 + i * 0.195, 0.09 - row * 0.05];
      box(0.17, 0.25, 0.012, cover, u, y, v, -0.2);
      box(0.13, 0.045, 0.013, house.paint('#f3efe2'), u, y + 0.185, v - 0.034, -0.2);
    }
  }
}

/**
 * The coffee mill on a small cupboard: red iron, with a funnel for the beans.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeCoffeeMill(house, X, Z) {
  const { box, add } = standHere(house, X, Z, 0);
  const red = house.paint('#8f2d27', { roughness: 0.4 });
  const steel = house.paint('#b7bbbc', { metalness: 0.7, roughness: 0.3 });
  box(0.55, 0.8, 0.5, house.paint('#a07a4e', { roughness: 0.6 }), 0, 0, 0);
  box(0.26, 0.06, 0.34, red, 0, 0.8, 0);
  box(0.16, 0.26, 0.2, red, 0, 0.86, -0.04);
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 16).rotateX(Math.PI / 2), red, 0, 1.17, 0);
  add(new THREE.CylinderGeometry(0.13, 0.04, 0.2, 16), steel, 0, 1.36, 0.02);
  box(0.09, 0.14, 0.07, steel, 0, 0.98, 0.13);
}

/**
 * The wall of glass in front of the office, with a pale field where the picture was blown.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} span - from and to along the shop
 * @param {number} Z - where it stands
 */
export function raiseOfficeGlass(house, [from, to], Z) {
  const { box, add } = standHere(house, (from + to) / 2, Z, 0);
  const [wide, wood] = [to - from, house.paint('#a07a4e', { roughness: 0.6 })];
  const glass = (opacity) =>
    standardMaterial({ color: '#dfeae8', roughness: 0.2, transparent: true, opacity, depthWrite: false });
  box(wide, 0.9, 0.06, wood, 0, 0, 0);
  box(wide, 0.06, 0.08, wood, 0, 2.5, 0);
  for (const u of [-wide / 2, wide / 2]) box(0.07, 2.5, 0.08, wood, u, 0, 0);
  add(new THREE.PlaneGeometry(wide - 0.07, 1.6), glass(0.18), 0, 1.7, 0);
  add(new THREE.CircleGeometry(0.62, 40), glass(0.5), 0, 1.7, 0.01);
}
