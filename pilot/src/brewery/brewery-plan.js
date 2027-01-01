/**
 * @file The measures and the surfaces of Horten Bryggeri at Sollistrand.
 *
 * All measures are worked out from Widerøe's photos of 6 June 1955 and 19 July 1960, together with the aerial photo of
 * 18 May 1964: the corners of the roofs were followed through five photos, and the cameras and the corners were solved
 * at the same time. They fit within about half a metre. In each house X runs along the ridge, and heights are above its
 * own ground floor.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** The store and bottling hall: its middle, the height of its floor and its direction. X runs north, and Z east. */
export const STORE_PLACE = [1437.77, 2504.2, 11.3, 1.1502];

/** Its two parts, with a fire wall between them, and the office floor that was added to the north part by 1960. */
export const STORE = {
  south: -18.35,
  fireWall: 4.45,
  north: 18.35,
  half: 10.1,
  eaves: 4.6,
  ridge: 10.95,
  office: 7.6,
};

/** The brewhouse: the middle of its west gable, the height of its floor and its direction. X runs east, Z south. */
export const BREWHOUSE_PLACE = [1401.62, 2522.99, 11.2, -0.4137];

/** The tall west part and the lower east part, as `from` and `to` along X. */
export const BREWHOUSE = {
  tall: { from: 0, to: 10.4, half: 6.15, eaves: 10.3, ridge: 13.9 },
  low: { from: 10.4, to: 25.5, half: 6.25, eaves: 8.5, ridge: 12.1 },
};

/** The two parts under lean-to roofs south of it: the tower with the cooling room, and the boiler house. */
export const LEAN_PARTS = {
  tower: { from: 2.9, to: 8.2, back: 6.1, front: 12.1, high: 8.9, low: 6.5 },
  boilers: { from: 8.3, to: 21.4, back: 6.2, front: 15.7, high: 5.4, low: 2.7 },
};

/** The tall chimney: where it stands, its square foot and its round shaft. */
export const BREWERY_CHIMNEY = { X: 16.35, Z: 7.15, foot: 2.1, shoulder: 8.9, top: 18.6 };

/** The surfaces of the brick houses. */
export const breweryLooks = () => ({
  brick: paint('#98604e', { kind: 6, side: 2 }),
  edge: paint('#86513f', { kind: 6, side: 2 }),
  coping: paint('#a9b3a4', { side: 2, roughness: 0.7 }),
  cap: paint('#c8c9c0', { kind: 5, side: 2 }),
  frame: paint('#d8d6cb', { side: 2 }),
  iron: paint('#4a4a47', { side: 2, roughness: 0.6 }),
  sill: paint('#b9b3a4', { side: 2 }),
  newTiles: paint('#b4705c', { kind: 3, side: 2 }),
  oldTiles: paint('#96594a', { kind: 3, side: 2 }),
  felt: paint('#8b9183', { kind: 5, side: 2 }),
  office: paint('#cdbb98', { kind: 5, side: 2 }),
  trim: paint('#7d8f78', { side: 2 }),
  hatch: paint('#4c423b', { kind: 1, side: 2 }),
  whiteHatch: paint('#dcd9cd', { kind: 1, side: 2 }),
  gutter: paint('#3d3b38', { side: 2, roughness: 0.6 }),
  soot: paint('#5a3d34', { kind: 6, side: 2 }),
  plaster: paint('#d5d2c6', { kind: 5, side: 2 }),
  concrete: paint('#a5a196', { kind: STONE.concrete, side: 2 }),
  boards: paint('#7c7468', { kind: 1, side: 2 }),
  slats: paint('#6f6a60', { kind: 1, side: 2 }),
});
