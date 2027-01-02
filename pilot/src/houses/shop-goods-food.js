/**
 * @file Shop windows with groceries, tobacco, and the tables of a café. Each kind has goods in front, behind the
 * glass, and a row further in. What lay in each window is assumed from what the shop sold.
 */
import { heapFruit } from './shop-goods-fresh.js';
import { DYES } from './shop-pen.js';

/**
 * Shelves with parcels, tins and jars close together.
 *
 * @param {Object} pen - from createPen
 * @param {string} wood - colour of the shelves
 */
function fillShelves({ shelf, along, tin, parcel, bottle, pick, random, rect }, wood) {
  for (const y of [0.06, 0.5, 0.94]) {
    shelf(y, wood);
    along(0.125, (x, i) => {
      const high = 0.17 + random() * 0.16;
      if (i % 9 == 8) return;
      if (y > 0.9 && i % 2) bottle(x - 0.04, y, 0.08, high + 0.08, pick(['#3f5a34', '#6a3a22', '#a9c0b0']));
      else if (random() < 0.45) tin(x - 0.05, y, 0.1, high * 0.72, pick(DYES));
      else parcel(x - 0.052, y, 0.105, high, pick(DYES));
    });
  }
  for (const x of [0.02, 1.6, 3.14]) rect(x, 0, 0.04, 1.4, wood);
}

/**
 * Tins in a pyramid, four at the bottom.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 * @param {string} colour - of the labels
 */
function stackTins({ tin }, x, colour) {
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 4 - row; i++)
      tin(x + (i - (3 - row) / 2) * 0.115 - 0.052, row * 0.135, 0.104, 0.13, colour);
}

/** How each kind is drawn. */
export const FOOD_WINDOWS = {
  // a grocer: pyramids of tins, parcels, coffee and juice
  food: {
    front(pen) {
      const { parcel, bottle, tag, pick } = pen;
      stackTins(pen, 0.34, '#a8372e');
      tag(0.34, 0.56, '1,40');
      for (let i = 0; i < 4; i++) bottle(0.72 + i * 0.11, 0, 0.09, 0.3, '#7a2f22');
      tag(0.9, 0.33, '2,15');
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) parcel(1.25 + i * 0.15, j * 0.21, 0.14, 0.2, pick(DYES));
      stackTins(pen, 2.05, '#3c6a86');
      tag(2.05, 0.56, '0,95');
      for (let i = 0; i < 3; i++) parcel(2.44 + i * 0.13, 0, 0.12, 0.26, '#8a5a34');
      tag(2.62, 0.28, 'KAFFE', 0.06);
      heapFruit(pen, 2.92, 'apple');
    },
    back: (pen) => fillShelves(pen, '#8b7a5c'),
  },
  // fine groceries: cheeses, hams, tea in caddies, juices, chocolate, and a basket with things from far away
  delicacies: {
    front(pen) {
      const { oval, rect, poly, bottle, tag, tin, text, line } = pen;
      // three cheeses on a board: one with holes, one red, and one brown
      rect(0.08, 0, 0.86, 0.04, '#7c5836');
      oval(0.3, 0.16, 0.19, 0.12, '#d9b95a');
      rect(0.11, 0.05, 0.38, 0.11, '#cfae4e');
      for (const [x, y] of [
        [0.2, 0.1],
        [0.31, 0.13],
        [0.4, 0.09],
      ])
        oval(x, y, 0.02, 0.016, '#a5853a');
      oval(0.62, 0.13, 0.095, 0.095, '#a82c22');
      oval(0.59, 0.17, 0.03, 0.02, 'rgba(255,255,255,.4)');
      rect(0.76, 0.04, 0.15, 0.13, '#8d5429');
      tag(0.3, 0.3, 'SVEITSER', 0.05);
      for (let i = 0; i < 5; i++)
        tin(1.02 + i * 0.13, 0, 0.12, 0.2, ['#1f3d33', '#7a231d', '#22304a'][i % 3]);
      for (let i = 0; i < 4; i++)
        tin(1.085 + i * 0.13, 0.2, 0.12, 0.2, ['#7a231d', '#22304a', '#1f3d33'][i % 3]);
      tag(1.33, 0.43, 'TE', 0.07);
      for (let i = 0; i < 6; i++)
        bottle(1.74 + i * 0.1, 0, 0.085, 0.36, ['#6a1f28', '#b5762c', '#7f8f3a'][i % 3], '#f0e6ca');
      tag(2.04, 0.4, 'SAFT', 0.06);
      // the basket, with a pineapple
      poly(
        [
          [2.42, 0],
          [2.86, 0],
          [2.93, 0.19],
          [2.35, 0.19],
        ],
        '#a47b46',
      );
      for (let i = 0; i < 6; i++)
        oval(2.43 + i * 0.085, 0.2, 0.05, 0.05, ['#d9832c', '#dcc03f', '#a93a2c'][i % 3]);
      oval(2.64, 0.34, 0.075, 0.12, '#b0822f');
      for (let i = -3; i < 4; i++)
        line(2.64, 0.44, 2.64 + i * 0.03, 0.6 - Math.abs(i) * 0.03, 0.014, '#4d6a34');
      rect(2.98, 0, 0.2, 0.13, '#c9a94e');
      text('«', 3.08, 0.07, 0.08, '#6a1f28');
    },
    back(pen) {
      fillShelves(pen, '#5b3c24');
      const { line, oval, rect } = pen;
      // hams and sausages from the rail on top
      rect(0, 1.43, 3.2, 0.02, '#9a8a62');
      for (const x of [0.3, 0.62, 1.9, 2.3, 2.7]) {
        line(x, 1.43, x, 1.34, 0.008, '#d8cfb8');
        oval(x, 1.19, 0.085, 0.16, '#8f4a34');
      }
      for (const x of [0.95, 1.1, 1.25, 1.4]) oval(x, 1.22, 0.028, 0.19, '#7b2d22');
    },
  },
  // tobacco: pipes, cigars in open boxes, papers and sweets in jars
  tobacco: {
    front({ rect, oval, line, along, tag, parcel, pick }) {
      along(0.4, (x, i) => {
        if (i % 2) {
          rect(x - 0.15, 0, 0.3, 0.09, '#8a5a34');
          for (let k = 0; k < 7; k++) rect(x - 0.13 + k * 0.038, 0.08, 0.03, 0.05, '#6b4226');
          tag(x, 0.15, '1,10', 0.06);
        } else
          for (let k = 0; k < 3; k++)
            for (let j = 0; j < 3; j++) parcel(x - 0.15 + k * 0.1, j * 0.075, 0.09, 0.07, pick(DYES));
      });
      for (const x of [0.5, 1.3, 2.1, 2.9]) {
        line(x - 0.1, 0.36, x + 0.06, 0.32, 0.014, '#2b1a12');
        oval(x + 0.08, 0.34, 0.03, 0.045, '#5a2e1a');
      }
    },
    back({ rect, text, along, shelf, oval, pick, parcel }) {
      // weeklies on a line, and jars of sweets
      shelf(0.52);
      along(0.3, (x, i) => {
        rect(x - 0.12, 0.85, 0.24, 0.33, ['#b5342f', '#e6dcc4', '#3c6a86', '#d6b24c'][i % 4]);
        rect(x - 0.1, 0.89, 0.2, 0.18, '#cdb79a');
        oval(x, 0.99, 0.045, 0.06, '#8a5a44');
        text('UKEN', x, 1.13, 0.06, i % 4 == 1 ? '#8c2f2a' : '#f6f2e4');
      });
      along(0.2, (x) => {
        rect(x - 0.07, 0.52, 0.14, 0.2, 'rgba(200,215,210,.8)');
        rect(x - 0.06, 0.53, 0.12, 0.13, pick(DYES));
        rect(x - 0.05, 0.72, 0.1, 0.03, '#6a4a2c');
      });
      shelf(0.1);
      along(0.16, (x) => parcel(x - 0.07, 0.1, 0.14, 0.24, pick(DYES)));
    },
  },
  // a café: thin curtains to half height, and tables with cups behind
  cafe: {
    front({ rect, along, line }) {
      along(0.07, (x, i) => rect(x - 0.035, 0, 0.066, 0.62, i % 2 ? '#e9e2cf' : '#d6cdb6'));
      line(0, 0.63, 3.2, 0.63, 0.014, '#a98a45');
    },
    back({ along, oval, rect, line }) {
      along(1.05, (x) => {
        rect(x - 0.4, 0.5, 0.8, 0.03, '#a9784a');
        rect(x - 0.02, 0, 0.04, 0.5, '#3a2c22');
        for (const k of [-0.2, 0.2]) {
          oval(x + k, 0.545, 0.08, 0.012, '#f6f2e4');
          rect(x + k - 0.035, 0.55, 0.07, 0.055, '#f6f2e4');
        }
        rect(x - 0.03, 0.53, 0.06, 0.1, '#9fb5b0');
        for (const k of [-0.03, 0, 0.03]) oval(x + k, 0.68, 0.022, 0.03, '#b5342f');
        line(x - 0.5, 0, x - 0.5, 0.85, 0.03, '#6a4428');
      });
    },
  },
};
