/**
 * @file Furniture that is made for Sjømilitære Samfund: a billiard table with its lamp and cues, and the long table
 * of the board. The house got a billiard table as a gift in 1882. What it looked like is assumed.
 */
import { indoorPaint } from '../../core/indoor-light.js';
import { hangLamp, standHere } from '../../indoors/furniture.js';
import { layBar } from '../ships/ship-hull.js';

/** The colours of the balls. */
const BILLIARD_BALLS = ['#f0ead8', '#f0ead8', '#9c2f2a'];

/**
 * A large billiard table with turned legs.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeBilliardTable(house, X, Z, turn) {
  const { box, add, at, block } = standHere(house, X, Z, turn);
  const wood = indoorPaint(house.name, '#5a3320', { roughness: 0.4 });
  const cloth = indoorPaint(house.name, '#2f6a48', { roughness: 1 });
  const [long, wide] = [2.9, 1.62];
  box(long, 0.16, wide, wood, 0, 0.62, 0);
  box(long - 0.24, 0.02, wide - 0.24, cloth, 0, 0.78, 0);
  for (const s of [-1, 1]) {
    box(long, 0.1, 0.13, wood, 0, 0.76, s * (wide / 2 - 0.02));
    box(0.13, 0.1, wide, wood, s * (long / 2 - 0.02), 0.76, 0);
    box(long - 0.24, 0.05, 0.05, cloth, 0, 0.79, s * (wide / 2 - 0.1));
    box(0.05, 0.05, wide - 0.24, cloth, s * (long / 2 - 0.1), 0.79, 0);
    for (const u of [-1.25, 0, 1.25]) {
      add(new THREE.CylinderGeometry(0.085, 0.055, 0.5, 12), wood, u, 0.37, s * 0.62);
      add(new THREE.SphereGeometry(0.085, 12, 8), wood, u, 0.1, s * 0.62);
    }
  }
  BILLIARD_BALLS.forEach((colour, i) => {
    const ball = new THREE.SphereGeometry(0.031, 14, 10);
    add(
      ball,
      indoorPaint(house.name, colour, { roughness: 0.15 }),
      [-0.7, 0.45, 0.8][i],
      0.831,
      [0.1, -0.22, 0.3][i],
    );
  });
  const cue = indoorPaint(house.name, '#b98a52');
  const [[ax, az], [bx, bz]] = [at(-1.1, -0.45), at(0.25, -0.1)];
  const floor = house.look.floor ?? 0;
  layBar(house.inner, cue, [ax, floor + 0.9, az], [bx, floor + 0.84, bz], 0.022);
  block(long / 2, wide / 2);
  for (const u of [-0.75, 0.75]) hangLamp(house, ...at(u, 0), { drop: 2.05, radius: 0.22 });
}

/**
 * A rack with cues on the wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 */
export function hangCues(house, X, Z, turn) {
  const { box } = standHere(house, X, Z, turn);
  const wood = indoorPaint(house.name, '#5a3320', { roughness: 0.5 });
  const cue = indoorPaint(house.name, '#b98a52');
  box(0.9, 0.09, 0.1, wood, 0, 1.45, 0.05);
  box(0.9, 0.07, 0.14, wood, 0, 0.3, 0.07);
  for (let i = 0; i < 6; i++) box(0.022, 1.42, 0.022, cue, -0.35 + i * 0.14, 0.37, 0.08);
}

/**
 * A long table with a green cloth that hangs down over the edges.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X and Z of its middle
 * @param {number[]} size - along X and along Z
 * @param {string} colour - of the cloth
 */
export function placeClothTable(house, [X, Z], [long, wide], colour) {
  const { box, block } = standHere(house, X, Z, 0);
  const cloth = indoorPaint(house.name, colour, { roughness: 1 });
  const wood = indoorPaint(house.name, '#4a2c1c', { roughness: 0.4 });
  box(long, 0.05, wide, cloth, 0, 0.72, 0);
  for (const s of [-1, 1]) {
    box(long + 0.02, 0.26, 0.015, cloth, 0, 0.5, (s * wide) / 2);
    box(0.015, 0.26, wide + 0.02, cloth, (s * long) / 2, 0.5, 0);
    for (const e of [-1, 1]) box(0.08, 0.72, 0.08, wood, s * (long / 2 - 0.15), 0, e * (wide / 2 - 0.15));
  }
  block(long / 2, wide / 2);
}
