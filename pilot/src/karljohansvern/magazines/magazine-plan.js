/**
 * @file The measures and the looks of the two magazines by the basin, Magasin A from 1861–64 and Magasin B from
 * 1839.
 *
 * X runs to the north-east along a magazine, and Z is positive towards the south-east. The windows are placed in
 * bays of equal length, in groups between flat pillars.
 */
import { paint } from '../../core/materials.js';
import { STONE } from '../../shading/masonry.js';

/** Length of a bay, the wall outside the first and the last of them, and half the width of a magazine. */
export const MAGAZINE = { bay: 4.8, end: 1.7, half: 7.85 };

/** Heights above the ground: the band over the ground floor, the cornice, the eaves and the ridge. */
export const MAGAZINE_HEIGHTS = { band: 3.8, cornice: 14.3, eaves: 16.3, ridge: 20.9 };

/** The windows of the four storeys: lower edge, where the flat arch starts, and top. */
export const STOREY_WINDOWS = [
  [1.35, 2.75, 2.95],
  [5, 6.45, 6.65],
  [8.25, 9.7, 9.9],
  [11.4, 12.85, 13.05],
];

/** The place of a magazine: the middle of its south-west end, its direction, and how many bays each group has. */
export const MAGAZINES = {
  a: { from: [1922.15, 4658.9], turn: 53, groups: [4, 9, 6, 9, 4] },
  b: { from: [1894.2, 4678.9], turn: 54, groups: [3, 9, 7, 1] },
};

/** The length of a magazine in metres. */
export const magazineLength = ({ groups }) =>
  MAGAZINE.end * 2 + MAGAZINE.bay * groups.reduce((sum, count) => sum + count, 0);

/** Where the middle of a bay is, in metres from the south-west end. */
export const bayAt = (i) => MAGAZINE.end + MAGAZINE.bay * (i + 0.5);

/** The bay with the door to the museum, counted from the south-west. */
export const MUSEUM_BAY = 26;

/** The round doorways on the ground floor: half the width, where the arch starts, and its top. */
export const MAGAZINE_DOOR = { half: 1.3, spring: 1.75, top: 3.05 };

/** The materials outside. */
export const magazineLooks = () => ({
  brick: paint('#a0765e', { kind: 6, side: 2 }),
  edge: paint('#97694f', { kind: 6, side: 2 }),
  pale: paint('#b8937a', { kind: 6, side: 2 }),
  quoin: paint('#b5a184', { kind: STONE.granite, side: 2 }),
  band: paint('#8c7f72', { kind: STONE.granite }),
  corbel: paint('#9c6c52', { side: 2, roughness: 0.9 }),
  frame: paint('#b9bab4', { side: 2 }),
  dark: paint('#2b2826', { side: 2, roughness: 0.8 }),
  iron: paint('#3a3936', { side: 2, roughness: 0.7 }),
  gate: paint('#5b4a3b', { kind: 1, side: 2, roughness: 0.8 }),
  slate: paint('#87836f', { kind: 4, side: 2, roughness: 0.9 }),
  metal: paint('#98a3a5', { kind: 1, side: 2, roughness: 0.55, metalness: 0.15 }),
  concrete: paint('#8f8b82', { kind: STONE.concrete, side: 2 }),
  shed: paint('#a19f92', { kind: 1, side: 2, roughness: 0.7 }),
});
