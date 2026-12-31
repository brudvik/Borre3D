/**
 * @file The rooms of T. Braathen's grocery (GRANLY-001): the shop with low shelves, a till by the door, a counter for
 * cheese and meat, milk and frozen food in the part to the west, and the store behind.
 *
 * That it was a grocery, and that it could sell beer from 1964, is in Gjengangeren. How the rooms were, and which goods
 * stood where, is assumed, after self-service shops of the time.
 */
import { lampGlobe } from '../core/indoor-light.js';
import { placeCoffeeMill, placeMagazines } from '../crossroads/self-service-extras.js';
import { checkedFloor, placeCheese, placeTill } from '../crossroads/self-service-inside.js';
import { raiseLowShelves, raiseWallShelves } from '../crossroads/shop-shelves.js';
import { hangClock, layFloorAndCeiling } from '../indoors/furniture.js';
import { SHOP_CEILING, WAY_IN, SHOP_HALF, SHOP_LEAN, SHOP_WINDOWS, STORE_WALL } from './granly-shop-plan.js';
import { furnishStore, placeColdCorner, placeFruit, placeSweets, showInWindow } from './granly-shop-goods.js';

/** From the outside of a wall to its middle. */
const SHOP_WALL_HALF = 0.11;

/** The places of the walls, in their middle. */
const SHOP_LINES = {
  south: -SHOP_HALF.long + SHOP_WALL_HALF,
  north: SHOP_HALF.long - SHOP_WALL_HALF,
  east: SHOP_HALF.wide - SHOP_WALL_HALF,
  west: -SHOP_HALF.wide + SHOP_WALL_HALF,
  far: SHOP_LEAN.out + SHOP_WALL_HALF,
  corner: SHOP_LEAN.x0 + SHOP_WALL_HALF,
};

/** An opening for a shop window. */
const shopPane = ([from, to, y0, y1]) => ({ at: (from + to) / 2, width: to - from, y0, y1, kind: 'pane' });

/** The walls of the ground floor. */
export function granlyShopWalls() {
  const { south, north, east, west, far, corner } = SHOP_LINES;
  const door = { at: WAY_IN.at, width: WAY_IN.width, y0: 0, y1: WAY_IN.high, kind: 'door' };
  const high = (at, width) => ({ at, width, y0: 1.5, y1: 2.15, kind: 'window', look: { crossBars: 0 } });
  const [first, second] = SHOP_WINDOWS.east.map(shopPane);
  const back = { at: -6.2, width: 0.95, y0: 0, y1: 2.1, kind: 'shut' };
  return [
    {
      ...{ side: 'l', at: east, from: south, to: north, out: 1 },
      openings: [first, { ...door, isGlazed: true }, second, high(6, 1.4)],
    },
    { side: 'g', at: south, from: west, to: east, out: -1, openings: SHOP_WINDOWS.south.map(shopPane) },
    { side: 'l', at: west, from: south, to: corner, out: -1, openings: [back] },
    { side: 'g', at: corner, from: far, to: west, out: -1 },
    { side: 'l', at: far, from: corner, to: north, out: -1, openings: [high(2.1, 1.2), high(6, 1.2)] },
    { side: 'g', at: north, from: far, to: east, out: 1, openings: [{ ...back, at: 2.6 }] },
    {
      ...{ side: 'g', at: STORE_WALL, from: far, to: east },
      openings: [{ at: -2.6, width: 0.95, y0: 0, y1: 2.1, kind: 'door' }],
    },
    // the beam where the outer wall was before the western part came
    { side: 'l', at: west, from: corner, to: STORE_WALL, bottom: SHOP_LEAN.ceiling },
  ];
}

/**
 * Floors, ceilings, and the glass of the shop windows.
 *
 * @param {Object} house - from createOpenHouse
 */
function layShopFloors(house) {
  const { south, north, east, west, far, corner } = SHOP_LINES;
  const tiles = (long, wide) => ({ map: checkedFloor(long, wide) });
  const white = { colour: '#efebdd' };
  layFloorAndCeiling(house, [south, STORE_WALL, west, east], tiles(12, 9), white);
  const low = { floor: 0, height: SHOP_LEAN.ceiling };
  layFloorAndCeiling(house, [corner, STORE_WALL, far, west], tiles(4, 2), white, low);
  layFloorAndCeiling(house, [STORE_WALL, north, far, east], { colour: '#8f8a7e' }, white);
  house.floor(south, STORE_WALL, west, east);
  house.floor(corner, STORE_WALL, far, west);
  house.floor(STORE_WALL, north, far, east);
  // the sill of the door
  house.floor(WAY_IN.at - 0.7, WAY_IN.at + 0.7, east, SHOP_HALF.wide + 0.1);
}

/**
 * Lamps under the ceiling: long ones over the shop, and globes in the store.
 *
 * @param {Object} house - from createOpenHouse
 */
function hangShopLamps(house) {
  for (const Z of [2.4, -0.5, -2.9])
    for (const X of [-6.3, -3.4, -0.5]) {
      house.inner.box(1.5, 0.06, 0.12, house.paint('#dedace'), X, SHOP_CEILING - 0.07, Z);
      house.inner.box(1.4, 0.045, 0.05, lampGlobe(house.name), X, SHOP_CEILING - 0.12, Z);
    }
  house.inner.box(0.05, 0.045, 1.4, lampGlobe(house.name), 2, SHOP_LEAN.ceiling - 0.06, -5.6);
  for (const Z of [2, -4.6])
    house.inner.add(new THREE.SphereGeometry(0.13, 16, 12), lampGlobe(house.name), 6, 2.45, Z);
}

/**
 * Furnishes the shop and the store.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishGranlyShop(house) {
  const { south, east, west } = SHOP_LINES;
  layShopFloors(house);
  hangShopLamps(house);
  for (const [Z, seed] of [
    [0.55, 4],
    [-1.75, 17],
  ]) {
    raiseLowShelves(house, { X: -2.7, Z, long: 6.4, seed }, true);
    house.block(-2.7, Z, 3.35, 0.5);
  }
  const wall = west + SHOP_WALL_HALF + 0.03;
  raiseWallShelves(house, [-2.6, wall, 0], 5.2, { seed: 9 });
  house.block(-2.6, wall + 0.2, 2.7, 0.3);
  placeTill(house, -5, 2.55);
  house.block(-5.3, 2.55, 1.6, 0.45);
  placeSweets(house, -3.75, 2.55);
  placeCheese(house, 2.3, 1.9, -Math.PI / 2);
  house.block(2.75, 1.9, 0.95, 2.45);
  placeMagazines(house, -0.35, east - 0.45, Math.PI);
  placeCoffeeMill(house, 1.2, east - 0.5);
  house.block(0.4, east - 0.4, 1.3, 0.35);
  placeColdCorner(house);
  placeFruit(house, south + 0.55);
  for (const [i, opening] of SHOP_WINDOWS.east.entries()) if (!i) showInWindow(house, opening, east - 0.42);
  hangClock(house, STORE_WALL - 0.08, -1.4, -Math.PI / 2, 2.4);
  furnishStore(house);
}
