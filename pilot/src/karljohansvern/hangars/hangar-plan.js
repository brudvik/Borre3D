/**
 * @file The measures and the looks of the two hangars of Horten Flyfabrikk at Møringa, from 1939 and 1942.
 *
 * X runs to the north along a hangar, with the middle of its arch at 0, and Z is positive towards the east. The large
 * doors are in the west. Lengths and heights are from the laser model, and the fronts from Widerøe 191466.
 */
import { paint } from '../../core/materials.js';

/** The arch of the roof: half its span, where it starts, how much it rises, and how thick the roof is. */
export const HANGAR_ARCH = { half: 21, spring: 8.6, rise: 7.3, thick: 0.45 };

/** Half the length of the hall inside. */
export const HANGAR_WITHIN = HANGAR_ARCH.half - 0.35;

/** The doors: how many leaves, how wide and high each is, and how far the open one is pushed to the north. */
export const HANGAR_DOORS = { count: 8, wide: 5.25, high: 7.7, open: 3, aside: 3.2 };

/**
 * The hangars. `deep` is half the way from the doors to the back wall, `wings` where the lower parts are along X, and
 * `beam` from where to where the white beam over the doors reaches.
 */
export const HANGARS = [
  {
    name: 'hangar sør',
    at: [2222, 5261],
    angle: (80.1 * Math.PI) / 180,
    deep: 16,
    wings: [[21, 31.2]],
    beam: [-26.5, 21.4],
    roof: '#77756d',
    rim: '#b57d56',
    lantern: { long: 15, wide: 4.6, high: 2.2 },
  },
  {
    name: 'hangar nord',
    at: [2213.7, 5460.6],
    angle: (79.6 * Math.PI) / 180,
    deep: 14.8,
    wings: [
      [-31, -21],
      [21, 32.2],
    ],
    beam: [-21.4, 27],
    roof: '#55524f',
    rim: '#9b917d',
    lantern: null,
  },
];

/** The radius of the arch. */
const RADIUS = (HANGAR_ARCH.half ** 2 + HANGAR_ARCH.rise ** 2) / (2 * HANGAR_ARCH.rise);

/**
 * The height of the roof.
 *
 * @param {number} X - metres from the middle of the arch
 * @param {number} [below] - how far under the top of the roof
 */
export const hangarRoofAt = (X, below = 0) =>
  HANGAR_ARCH.spring + HANGAR_ARCH.rise - RADIUS + Math.sqrt((RADIUS - below) ** 2 - X * X);

/**
 * Points along the arch, from the south to the north.
 *
 * @param {number} count - how many pieces
 * @param {number} half - half the span that is wanted
 * @param {number} [below] - how far under the top of the roof
 */
export const hangarArch = (count, half, below = 0) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const X = -half + (2 * half * i) / count;
    return [X, hangarRoofAt(X, below)];
  });

/** Where the opening in the doors is along X. */
export const doorGap = () => {
  const { count, wide, open, aside } = HANGAR_DOORS;
  const south = (count * wide) / 2 - (open + 1) * wide;
  return [south, south + aside];
};

/** The materials outside. */
export const hangarLooks = ({ roof, rim }) => ({
  brick: paint('#ad7c5c', { kind: 6, side: 2 }),
  edge: paint('#9c6d4e', { kind: 6, side: 2 }),
  frame: paint('#e4e0d2', { side: 2 }),
  sill: paint('#b9b2a2'),
  roof: paint(roof, { side: 2, roughness: 0.95 }),
  rim: paint(rim, { side: 2 }),
  white: paint('#e2dfd2', { roughness: 0.8 }),
  bar: paint('#5b6462', { roughness: 0.7 }),
  flat: paint('#8d8b81'),
  iron: paint('#43474a', { roughness: 0.7 }),
});
