/**
 * @file Shelves with groceries for self-service shops: low ones on the floor with goods on both sides, and higher ones
 * along the walls.
 */
import { standHere } from '../indoors/furniture.js';
import { fillShelf } from './grocery-goods.js';

/** Height of the low shelves in metres, so that one can see the heads of the customers above them. */
const LOW_SHELVES = 1.3;

/** Colours of the uprights and of the boards. */
const shelfPaint = (house) => ({ steel: house.paint('#d9d6cb'), board: house.paint('#e6e2d4') });

/**
 * A low row with goods on both sides.
 *
 * @param {Object} house - from createOpenHouse
 * @param {{X: number, Z: number, long: number, seed: number}} row - its middle, its length, and what picks the goods
 * @param {boolean} [isAlongX] - does it run along the house, and not across it?
 */
export function raiseLowShelves(house, { X, Z, long, seed }, isAlongX = false) {
  const { steel, board } = shelfPaint(house);
  const turn = isAlongX ? 0 : Math.PI / 2;
  for (const e of [0, 1]) {
    const thing = standHere(house, X, Z, turn + e * Math.PI);
    for (const [k, y] of [0.14, 0.52, 0.9].entries()) {
      thing.box(long, 0.025, 0.36, board, 0, y - 0.025, 0.18);
      thing.box(long, 0.05, 0.012, steel, 0, y - 0.045, 0.365);
      const shelf = { from: -long / 2 + 0.03, to: long / 2 - 0.03, y, high: 0.36 };
      for (const v of [0.29, 0.13]) fillShelf(thing, house.name, { ...shelf, v, seed: seed + k * 5 + e * 3 });
    }
    thing.box(long, 0.1, 0.34, steel, 0, 0, 0.17);
  }
  const middle = standHere(house, X, Z, turn);
  middle.box(long, LOW_SHELVES, 0.03, steel, 0, 0, 0);
  for (const e of [-1, 1]) middle.box(0.03, LOW_SHELVES - 0.1, 0.76, board, (e * long) / 2, 0, 0);
}

/**
 * Higher shelves along a wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - the middle of the back along and across the house, and the turn: they are seen from +Z
 *   without one
 * @param {number} long - metres
 * @param {{seed: number, levels: number[]}} [goods] - what picks the goods, and the heights of the boards
 */
export function raiseWallShelves(house, [X, Z, turn], long, { seed, levels = [0.14, 0.5, 0.86, 1.2] }) {
  const { steel, board } = shelfPaint(house);
  const thing = standHere(house, X, Z, turn);
  for (const [k, y] of levels.entries()) {
    thing.box(long, 0.025, 0.36, board, 0, y - 0.025, 0.18);
    const shelf = { from: -long / 2 + 0.03, to: long / 2 - 0.03, y, v: 0.24, high: 0.33 };
    fillShelf(thing, house.name, { ...shelf, seed: seed + k * 7 });
  }
  const parts = Math.max(2, Math.round(long));
  for (let i = 0; i <= parts; i++)
    thing.box(0.03, levels.at(-1) + 0.35, 0.36, steel, (i / parts - 0.5) * long, 0, 0.18);
}
