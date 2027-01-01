/**
 * @file The measures of Horten church in metres. X runs east along it, Z south, and heights are above the ground.
 *
 * The outline is from the map, and the heights of roofs and tower from the laser heights of Kartverket. What stands
 * between them is measured in two photos from 2006 (Harald Hansen, public domain) and in Widerøe 176046 from 1967.
 */
import { paint } from '../../core/materials.js';

/** Where the church stands: metres east and north, height of the ground, and direction in radians. */
export const NAVY_CHURCH = [2143, 4829, 6.3, (-1.95 * Math.PI) / 180];

/** The nave: its ends, half its width, its eaves and its ridge. */
export const LONG_NAVE = { west: -12.3, east: 12.3, half: 8.25, eaves: 10.1, ridge: 17.25, bay: 4.6 };

/** The choir: its corners from the nave on the south side and around, its eaves and its ridge. */
export const CHOIR = {
  corners: [
    [12.3, 5.4],
    [19.75, 5.4],
    [22.7, 2.4],
    [22.7, -1.6],
    [19.75, -4.6],
    [12.3, -4.6],
  ],
  middle: 0.4,
  eaves: 11.4,
  ridge: 15.9,
  hip: 17.9,
};

/** The sacristies: corners of the one in the south, from the choir and around. The one in the north is its mirror. */
export const VESTRY = {
  corners: [
    [12.6, 9],
    [13.7, 10.25],
    [15.5, 10.3],
    [16.9, 9],
    [16.9, 7],
    [15.7, 5.5],
  ],
  eaves: 4.9,
  peak: [14.9, 7.5, 7.3],
};

/** The houses for the stairs, beside the tower: corners of the one in the south, and its heights. */
export const STAIR_HOUSE = {
  corners: [
    [-14.4, 3.6],
    [-15.5, 4.9],
    [-15.5, 6.9],
    [-14.3, 8.15],
    [-12.3, 8.15],
  ],
  eaves: 7.2,
  peak: [-12.3, 5.2, 9.1],
};

/** The tower: its middle, half the width of the two stages, and the heights where each ends. */
export const NAVY_TOWER = {
  X: -16.1,
  lower: 2.85,
  upper: 2.45,
  stage: 16.6,
  eaves: 28.2,
  gable: 32,
  spire: 41.3,
};

/** The south side seen from above turned into the north side, with the outside still on the right. */
export const mirroredCorners = (corners) => corners.map(([X, Z]) => [X, -Z]).reverse();

/** The materials outside. */
export const navyChurchLooks = () => ({
  brick: paint('#93695a', { kind: 6 }),
  edge: paint('#96614d', { side: 2, roughness: 0.9 }),
  stone: paint('#a98d78', { roughness: 0.95 }),
  trace: paint('#6f4a3b', { side: 2, roughness: 0.9 }),
  lead: paint('#2c2d2e', { side: 2 }),
  copper: paint('#8ba596', { side: 2, roughness: 0.7 }),
  tiles: paint('#2b2c33', { kind: 3, side: 2, roughness: 0.85 }),
  glass: paint('#1d2226', { roughness: 0.12 }),
  base: paint('#776c62', { kind: 4 }),
});
