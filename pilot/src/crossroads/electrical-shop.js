/**
 * @file What one sees through the windows of Borre Elektriske (BORRE-009): the goods in the three display windows, and
 * the shop behind them with a counter and shelves.
 *
 * The goods are those the shop advertised in Gjengangeren. Three days before the day that the model shows, it was the
 * family of Electrolux refrigerators of 60, 120, 160, 210 and 300 litres. The picture from about 1958 shows white
 * goods in the two large windows, and lampshades in the corner. Where each thing stood, and the room, is assumed.
 */
import { indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { standHere } from '../indoors/furniture.js';
import {
  hangShade,
  layVacuumCleaner,
  placeKitchenMachine,
  standCooker,
  standFreezer,
  standFridge,
  standLamp,
  standPanelOven,
  standWasher,
} from './electrical-goods.js';
import { DISPLAYS, KRONSTAD_HALF } from './kronstad-parts.js';

/** Height of the floor of the display windows, and how deep it is. */
const DISPLAY_FLOOR = { high: 0.48, deep: 0.85 };

/** The things in the windows look out at the road. */
const TO_ROAD = Math.PI;

/** The family of refrigerators: width, height and depth of the ones of 60, 120, 160, 210 and 300 litres. */
const FRIDGES = [
  [0.48, 0.62, 0.5],
  [0.5, 0.86, 0.54],
  [0.55, 1.12, 0.56],
  [0.58, 1.34, 0.58],
  [0.64, 1.56, 0.6],
];

/** Colours of lampshades. */
const SHADES = ['#efe6cc', '#d9a441', '#b4493a', '#7f9a86', '#e9e4d8', '#c9b48a'];

/**
 * A card with a few lines of text.
 *
 * @param {string[]} lines - the first one is large
 * @param {string} colour - of the first line
 */
function shopCard(lines, colour) {
  return canvasTexture(384, 192, (c, w, h) => {
    c.fillStyle = '#f2eddc';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    lines.forEach((line, i) => {
      c.fillStyle = i ? '#2a2825' : colour;
      c.font = `${i ? 600 : 800} ${i ? 32 : 50}px Arial,sans-serif`;
      c.fillText(line, w / 2, 66 + i * 50, w - 36);
    });
  });
}

/**
 * Stands a card in a display window.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - along the house
 * @param {number} Z - across the house
 * @param {string[]} lines - of text
 * @param {string} colour - of the first line
 */
function standCard(house, X, Z, lines, colour) {
  const thing = standHere(house, X, Z, TO_ROAD, DISPLAY_FLOOR.high);
  const card = indoorPicture(house.name, shopCard(lines, colour));
  const slanted = new THREE.PlaneGeometry(0.46, 0.23).rotateX(-0.25);
  thing.add(slanted, card, 0, 0.12, 0);
}

/**
 * Fills the three display windows.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} front - the inside of the front wall
 */
export function fillShopWindows(house, front) {
  const { high, deep } = DISPLAY_FLOOR;
  const cloth = house.paint('#d8d2c2');
  const corner = [-KRONSTAD_HALF.long + 0.22, -5.8];
  for (const [from, to] of [...DISPLAYS.map(([a, b]) => [a - 0.1, b + 0.1]), corner])
    house.inner.box(to - from, high, deep, cloth, (from + to) / 2, 0, front + deep / 2);
  const put = (X, Z = 0.42) => standHere(house, X, front + Z, TO_ROAD, high);
  // the family of refrigerators, from the smallest to the largest
  let at = DISPLAYS[1][0] + 0.12;
  for (const size of FRIDGES) {
    standFridge(house, put(at + size[0] / 2, 0.45), size);
    at += size[0] + 0.09;
  }
  standCard(house, -3.75, front + 0.12, ['ELECTROLUX', 'Kjøleskap i', '5 størrelser'], '#1f3f7a');
  standWasher(house, put(4.0), true);
  standWasher(house, put(3.25), false);
  standCooker(house, put(1.32, 0.45));
  layVacuumCleaner(house, put(2.62, 0.3));
  const table = put(2.2, 0.55);
  table.box(0.5, 0.42, 0.36, house.paint('#a58a63'), 0, 0, 0);
  placeKitchenMachine(house, standHere(house, 2.2, front + 0.55, TO_ROAD, high + 0.42));
  standCard(house, 3.62, front + 0.12, ['VOLTA', 'støvsugere'], '#a3282c');
  // lamps in the corner, as in the picture from about 1958
  for (const [i, [X, Z, tall]] of [
    [-6.6, 0.25, 0.42],
    [-6.25, 0.42, 0.5],
    [-6.62, 0.72, 1.35],
    [-6.02, 0.2, 0.36],
  ].entries())
    standLamp(house, put(X, Z), SHADES[i], tall);
  for (const [i, X] of [1.2, 1.75, 2.9, 3.5, -3.9, -3.3, -6.5].entries())
    hangShade(house, [X, 1.98 - (i % 3) * 0.08, front + 0.5], SHADES[i % SHADES.length], house.look.height);
}

/**
 * The shop behind the windows: a counter, shelves with small things, and more of the large goods along the wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {{south: number, north: number, rear: number}} room - its ends, and its rear wall
 */
export function fillShopRoom(house, { south, north, rear }) {
  const wood = house.paint('#a07c50');
  const top = house.paint('#5d6b63', { roughness: 0.4 });
  const counter = standHere(house, -0.1, rear - 1.15, TO_ROAD);
  counter.box(2.6, 0.88, 0.5, wood, 0, 0, 0);
  counter.box(2.7, 0.04, 0.6, top, 0, 0.88, 0);
  counter.box(0.34, 0.24, 0.32, house.paint('#5a5f61', { roughness: 0.4 }), -0.8, 0.92, 0);
  const colours = ['#c9b48a', '#8c3b2e', '#3f5b6e', '#e6dcc4', '#54683f', '#d8d2c2'];
  for (const [middle, wide] of [
    [-0.1, 3],
    [-3.6, 2.4],
  ]) {
    const shelf = standHere(house, middle, rear - 0.2, TO_ROAD);
    for (const u of [-wide / 2, 0, wide / 2]) shelf.box(0.03, 2.1, 0.3, wood, u, 0, 0);
    for (let row = 0; row < 5; row++) {
      shelf.box(wide, 0.025, 0.3, wood, 0, 0.3 + row * 0.42, 0);
      // boxes with bulbs, plugs and fuses
      for (let u = -wide / 2 + 0.14, i = row; u < wide / 2 - 0.1; u += 0.24, i += 5)
        if (i % 7 != 3)
          shelf.box(0.2, 0.14 + (i % 3) * 0.05, 0.2, house.paint(colours[i % 6]), u, 0.325 + row * 0.42, 0);
    }
  }
  standFreezer(house, standHere(house, 2.5, rear - 0.4, TO_ROAD));
  standCooker(house, standHere(house, 3.6, rear - 0.36, TO_ROAD));
  standPanelOven(house, standHere(house, north - 0.15, -2.2, -Math.PI / 2));
  standFridge(house, standHere(house, south + 0.4, rear - 0.4, TO_ROAD), FRIDGES[3]);
}
