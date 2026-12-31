/**
 * @file The terrace of Solhøiden by the yard, with its red chairs, and the chimney and the aerial on the roof.
 *
 * They are from the undated colour photo in Borreminne 2021. How many tables there were is assumed.
 */
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { startHouse } from '../horten/drawn-house.js';
import { drawingBoard } from '../houses/front-board.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { HILL_PLASTER, HOTEL_IRON } from './solhoiden.js';

/** Red paint of the chairs on the terrace. */
const CHAIR_RED = paint('#b23c2c');

/** The terrace by the yard: a slab on two walls, a rail of iron, and red chairs around two small tables. */
function buildYardTerrace() {
  const board = drawingBoard(startHouse('NYKIRKE-001', 0), 'g1');
  const { box, house } = board;
  const [a, b, deck, out] = [3.5, 10.5, -0.28, 2.6];
  box(a, b, deck - 0.2, deck, out, HILL_PLASTER, out / 2);
  for (const at of [a + 0.15, b - 0.15])
    box(at - 0.12, at + 0.12, -2.4, deck - 0.2, 0.3, HILL_PLASTER, out - 0.2);
  box(a + 3.4, b, -2.4, deck - 0.2, 0.2, HILL_PLASTER, out - 0.3);
  const posts = 26;
  for (let i = 0; i <= posts; i++) {
    const at = a + 0.04 + ((b - a - 0.08) * i) / posts;
    const thick = i % 5 ? 0.012 : 0.022;
    box(at - thick, at + thick, deck, deck + 0.95, thick * 2, HOTEL_IRON, out - 0.05);
  }
  for (const high of [0.08, 0.93]) {
    box(a, b, deck + high, deck + high + 0.04, 0.04, HOTEL_IRON, out - 0.05);
    for (const end of [a + 0.03, b - 0.03])
      box(end - 0.02, end + 0.02, deck + high, deck + high + 0.04, out, HOTEL_IRON, out / 2);
  }
  for (const [middle, turned] of [
    [4.7, 0.1],
    [8.9, -0.12],
  ]) {
    box(middle - 0.35, middle + 0.35, deck + 0.66, deck + 0.7, 0.7, whitePaint, 1.5 + turned);
    box(middle - 0.04, middle + 0.04, deck, deck + 0.66, 0.08, HOTEL_IRON, 1.5 + turned);
    for (const side of [-1, 1]) {
      const at = middle + side * 0.78;
      box(at - 0.22, at + 0.22, deck + 0.4, deck + 0.44, 0.44, CHAIR_RED, 1.5 - turned);
      box(
        at + side * 0.22 - 0.02,
        at + side * 0.22 + 0.02,
        deck + 0.44,
        deck + 0.86,
        0.44,
        CHAIR_RED,
        1.5 - turned,
      );
      for (const leg of [-0.2, 0.2])
        box(at + leg - 0.015, at + leg + 0.015, deck, deck + 0.4, 0.4, HOTEL_IRON, 1.5 - turned);
    }
  }
  house.build.obstruct(house.length / 2 + out / 2, house.width / 2 - (a + b) / 2, out / 2, (b - a) / 2);
  parkBicycles([-3047.9, 6300.3], [-3047.9, 6301.6]);
}

/** The chimney on the tower, and the mast of the aerial beside it. */
function raiseHotelChimney() {
  const { build } = startHouse('NYKIRKE-001', 0);
  build.box(0.9, 1.1, 0.65, foundationStone, -2, 6.4, -0.3);
  build.box(1, 0.1, 0.75, foundationStone, -2, 7.5, -0.3);
  build.box(0.05, 4.6, 0.05, HOTEL_IRON, -1.2, 6.5, -1);
  for (const [high, long] of [
    [10.2, 1.3],
    [10.7, 1],
  ])
    build.box(long, 0.025, 0.025, HOTEL_IRON, -1.2, high, -1);
}

/** Builds the terrace, the chimney and the aerial of Solhøiden. */
export function furnishSolhoiden() {
  if (!isStanding('NYKIRKE-001')) return;
  buildYardTerrace();
  raiseHotelChimney();
}
