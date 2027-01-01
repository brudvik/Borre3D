/**
 * @file The measures of Citadellet in metres, from the middle of the courtyard. Z runs towards the gate, X to the right
 * for those who come in, and heights are above the threshold of the gate.
 *
 * The outline is measured in the aerial photo of the day. The thickness of walls and roof is from Borreminne 2001, and
 * the heights from Wilse's photo from 1903, compared with photos from the 1950s and Widerøe 181761 from 1967.
 */
import { paint } from '../../core/materials.js';

/** Where the fort stands: metres east and north, height of the threshold, and direction in radians. */
export const CITADEL = [1836, 5018, 10.55, 0.425];

/** Distances from the middle: courtyard, rooms, gun rooms, the earth on the roof, outside, and the moat. */
export const FORT_RINGS = {
  yard: 9,
  rooms: 9.6,
  middle: 14.2,
  earth: 17.3,
  inner: 20.5,
  outer: 22,
  moat: 28.3,
};

/** Heights of the moat, the passage below the guns, its roof, the vaults, the roof, the earth and the parapets. */
export const FORT_LEVELS = {
  moat: -4,
  cellar: -3.2,
  cellarTop: -0.45,
  ceiling: 3.2,
  roof: 4.6,
  wall: 5,
  earth: 6.35,
  parapet: 6.35,
};

/** Number of gun rooms in the curve. */
export const GUN_ROOMS = 14;

/** Where the curve of rooms begins, in radians from the gate. It ends as far on the other side. */
export const CURVE_FROM = (49.2 * Math.PI) / 180;

/** The angle that one gun room takes. */
export const ROOM_TURN = (2 * Math.PI - 2 * CURVE_FROM) / GUN_ROOMS;

/** The corners of the front from left to right, seen from outside. The gate is between the two in the middle. */
export const FORT_FRONT = [
  [-14.9, 16.2],
  [-11.5, 10.1],
  [-6.6, 14.9],
  [-2.4, 11.6],
  [2.4, 11.6],
  [6.6, 14.9],
  [11.5, 10.1],
  [14.9, 16.2],
];

/** The gate: half its width, where its arch starts, and its top. */
export const FORT_GATE = { half: 1.25, spring: 1.85, top: 3.1, Z: 11.6 };

/** The stair towers: how far from the middle, the angle of the one that stands, the radius, and its top. */
export const FORT_TOWER = {
  away: 7.6,
  turn: -(CURVE_FROM + ROOM_TURN / 2),
  radius: 2.25,
  shaft: 1.8,
  brick: 9.3,
  top: 10.6,
};

/** A point at a distance from the middle, and at an angle from the gate. */
export const fortPoint = (radius, turn) => [radius * Math.sin(turn), radius * Math.cos(turn)];

/** The materials outside. They are seen from both sides. */
export const fortLooks = () => ({
  brick: paint('#8f6350', { kind: 6, side: 2 }),
  edge: paint('#8a5e4c', { side: 2, roughness: 0.92 }),
  coping: paint('#b3aa9a', { side: 2, roughness: 0.92 }),
  felt: paint('#5d6268', { side: 2, roughness: 0.96 }),
  roof: paint('#8b8774', { side: 2, roughness: 0.98 }),
  concrete: paint('#8c8172', { side: 2, roughness: 0.96 }),
  stone: paint('#7d776e', { kind: 4, side: 2 }),
  earth: paint('#6f7350', { side: 2, roughness: 1 }),
  gravel: paint('#958c7c', { side: 2, roughness: 1 }),
  iron: paint('#2d2d2c', { side: 2, roughness: 0.7 }),
  white: paint('#d9d8d0', { side: 2, roughness: 0.75 }),
  red: paint('#8f3b32', { side: 2, roughness: 0.75 }),
  slate: paint('#62686c', { side: 2, roughness: 0.85 }),
  gate: paint('#5a4a3a', { side: 2, roughness: 0.85 }),
});

/** Where the ground is dug away for the fort and its moat: metres east and north, and the radius. */
export const citadelPit = () => ({ round: [CITADEL[0], CITADEL[1], FORT_RINGS.moat + 0.45] });
