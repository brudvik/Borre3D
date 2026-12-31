/**
 * @file Measures of T. Braathen's shop at Røre (GRANLY-001). X runs north along the house, Z runs east towards
 * Strømsveien, and heights are above the floor of the shop.
 *
 * The house of 1960 is the middle part. The aerial photo of 18 May 1964 shows how far it had grown to the south and the
 * north, and that the roof went on down over a new part to the west. Where the doors, the windows and the walls inside
 * were is assumed.
 */

/** The main part: half its length and half its width, and the heights of the eaves and of the ridge. */
export const SHOP_HALF = { long: 8.2, wide: 4.6, eaves: 4.5, ridge: 6.5 };

/** The part under the longer roof: where it starts along the house, how far it goes out, and its ceiling. */
export const SHOP_LEAN = { x0: 0, x1: 8.2, out: -6.9, ceiling: 2.45 };

/** The low part with a flat roof at the north end, for goods. */
export const GOODS_SHED = { x0: 8.2, x1: 11.6, z0: -8.2, z1: 5.6, high: 2.5 };

/** Height of the rooms. */
export const SHOP_CEILING = 2.75;

/** From here to the north, the ground floor is a store. */
export const STORE_WALL = 4;

/** Shop windows: from, to, lower and upper edge. Two look east to the road, and one south to the yard. */
export const SHOP_WINDOWS = {
  east: [
    [-7.8, -4.1, 0.55, 2.35],
    [-0.6, 2.4, 0.55, 2.35],
  ],
  south: [[-0.9, 3.1, 0.55, 2.35]],
};

/** The door to the shop: its middle along the house, and its width and height. */
export const WAY_IN = { at: -2.05, width: 1.5, high: 2.25 };

/** The slab of concrete in front of the shop, with its height. */
export const FRONT_SLAB = { x0: -8.4, x1: 3.2, z0: 4.6, z1: 6.1, top: -0.14 };

/** The yard for empty crates behind the southern part, inside a fence of boards. */
export const CRATE_YARD = { x0: -7.4, x1: -0.35, z0: -7.4, z1: -4.6, high: 1.9 };
