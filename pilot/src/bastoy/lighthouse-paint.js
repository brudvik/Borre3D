/**
 * @file Colours of the lighthouse on Bastøy, from Widerøe's colour photo of 1970.
 */
import { paint } from '../core/materials.js';

/** White plaster and boards, dark slate, and the red of the gallery. */
export const LIGHT_PAINT = {
  plaster: paint('#f4f2ec', { kind: 5, side: 2 }),
  boards: paint('#eae8e0', { kind: 1, side: 2 }),
  trim: paint('#f1efe8', { side: 2 }),
  slate: paint('#5f6566', { kind: 4, side: 2 }),
  red: paint('#7d2f29', { kind: 1, side: 2 }),
  sheet: paint('#8d4a3d', { side: 2, metalness: 0.15, roughness: 0.6 }),
  stone: paint('#8a857b', { kind: 3, side: 2 }),
  concrete: paint('#a5a196', { kind: 5, side: 2 }),
  iron: paint('#4a4b48', { metalness: 0.4, roughness: 0.6, side: 2 }),
  door: paint('#5b4334', { kind: 1 }),
};
