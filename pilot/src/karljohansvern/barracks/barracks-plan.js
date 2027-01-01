/**
 * @file The measures and the looks of the barracks. X runs along a house, and Z is positive towards the street.
 */
import { paint } from '../../core/materials.js';

/** Half the length, and where the walls are towards the yard and the street. */
export const BARRACK_SIDES = { half: 33.45, yard: -4.85, street: 7.75, cut: 2.25 };

/** Heights: the cellar, the floor, the band, the cornice, the eaves and the ridge. */
export const BARRACK_HEIGHTS = { plinth: 0.75, floor: 0.9, band: 4.4, cornice: 7, eaves: 7.6, ridge: 12.65 };

/** The materials of the barracks. */
export const barracksLooks = () => ({
  end: paint('#b7bab9', { kind: 5 }),
  front: paint('#d2d1c8', { kind: 5 }),
  yard: paint('#ddd1b4', { kind: 5 }),
  band: paint('#d9dad6'),
  groove: paint('#9da1a1'),
  cornice: paint('#8b979d'),
  plinth: paint('#4c4845', { kind: 5 }),
  roof: paint('#94553f', { kind: 3, side: 2, roughness: 0.9 }),
  fire: paint('#6d3b3c', { roughness: 0.8 }),
  brick: paint('#8a5646', { kind: 6 }),
  cap: paint('#8f8a80', { roughness: 0.95 }),
  frame: paint('#eeeee8'),
  door: paint('#4a3527', { roughness: 0.7 }),
  stone: paint('#8b857b', { kind: 11 }),
  iron: paint('#2d2d2c', { roughness: 0.7 }),
  slate: paint('#63666a', { side: 2, roughness: 0.9 }),
});

/**
 * A wall along some corners, which are given from left to right as seen from outside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the wall
 * @param {number[][]} corners - X and Z
 * @param {number} low - lower edge in metres
 * @param {number} high - upper edge in metres
 */
export function wallAround(build, material, corners, low, high) {
  for (let i = 1; i < corners.length; i++) {
    const [[a, b], [c, d]] = [corners[i - 1], corners[i]];
    build.face(material, [a, low, b], [c, low, d], [c, high, d], [a, high, b]);
  }
}
