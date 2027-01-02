/**
 * @file Shop windows with things to wear, and what one sews and knits. Each kind has goods in front, behind the
 * glass, and a row further in. What lay in each window is assumed from what the shop sold.
 */
import { DYES } from './shop-pen.js';

/** Colours of dresses and coats in the spring. */
const DRESSES = ['#b5483a', '#e2c66b', '#4f7f96', '#e9e0cc', '#7f9a68', '#c98aa0'];

/** Colours of suits. */
const SUITS = ['#2f3740', '#4a4440', '#59605a', '#3b3f57'];

/** Skin of a figure of plaster. */
const FIGURE_SKIN = '#d9b795';

/**
 * A figure in a dress with a wide skirt.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 * @param {string} colour - of the dress
 */
function standLady({ poly, oval, rect, line }, x, colour) {
  for (const k of [-0.05, 0.05]) rect(x + k - 0.018, 0.03, 0.036, 0.4, FIGURE_SKIN);
  for (const k of [-0.05, 0.05]) oval(x + k, 0.03, 0.045, 0.022, '#5a2e1a');
  poly(
    [
      [x - 0.26, 0.4],
      [x + 0.26, 0.4],
      [x + 0.075, 0.82],
      [x - 0.075, 0.82],
    ],
    colour,
  );
  for (const k of [-0.15, -0.05, 0.06, 0.16]) line(x + k * 0.4, 0.8, x + k, 0.41, 0.012, 'rgba(0,0,0,.2)');
  poly(
    [
      [x - 0.075, 0.82],
      [x + 0.075, 0.82],
      [x + 0.13, 1.1],
      [x - 0.13, 1.1],
    ],
    colour,
  );
  rect(x - 0.08, 0.8, 0.16, 0.03, '#2f2a2a');
  for (const side of [-1, 1]) {
    line(x + side * 0.13, 1.08, x + side * 0.19, 0.86, 0.04, FIGURE_SKIN);
    line(x + side * 0.19, 0.86, x + side * 0.12, 0.72, 0.035, FIGURE_SKIN);
  }
  rect(x - 0.025, 1.09, 0.05, 0.08, FIGURE_SKIN);
  oval(x, 1.24, 0.062, 0.082, FIGURE_SKIN);
  oval(x, 1.28, 0.078, 0.06, ['#4a2f1e', '#b58a4a', '#2b211c'][Math.round(x * 10) % 3]);
}

/**
 * A figure in a suit, with a hat.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 * @param {string} colour - of the suit
 */
function standGentleman({ poly, oval, rect, line }, x, colour) {
  for (const k of [-0.055, 0.055]) {
    rect(x + k - 0.05, 0.03, 0.1, 0.55, colour);
    oval(x + k, 0.03, 0.06, 0.024, '#1d1a18');
  }
  poly(
    [
      [x - 0.14, 0.5],
      [x + 0.14, 0.5],
      [x + 0.18, 1.08],
      [x + 0.06, 1.14],
      [x - 0.06, 1.14],
      [x - 0.18, 1.08],
    ],
    colour,
  );
  for (const side of [-1, 1]) line(x + side * 0.18, 1.05, x + side * 0.2, 0.58, 0.07, colour);
  poly(
    [
      [x - 0.05, 1.13],
      [x + 0.05, 1.13],
      [x, 0.84],
    ],
    '#f2efe6',
  );
  line(x, 1.1, x, 0.88, 0.022, '#8c2f2a');
  line(x, 0.84, x, 0.52, 0.008, 'rgba(0,0,0,.5)');
  rect(x - 0.13, 0.96, 0.06, 0.018, '#f2efe6');
  oval(x, 1.23, 0.06, 0.08, FIGURE_SKIN);
  oval(x, 1.29, 0.12, 0.018, '#4a4440');
  rect(x - 0.065, 1.29, 0.13, 0.07, '#4a4440');
}

/**
 * A rail with clothes on hangers.
 *
 * @param {Object} pen - from createPen
 * @param {string[]} colours - of the clothes
 */
function hangRail({ rect, along, poly, line, pick }, colours) {
  rect(0, 1.28, 3.2, 0.02, '#a7acac');
  along(0.105, (x) => {
    const long = 0.62 + ((x * 37) % 1) * 0.16;
    line(x, 1.28, x, 1.22, 0.006, '#a7acac');
    poly(
      [
        [x - 0.05, 1.2],
        [x + 0.05, 1.2],
        [x + 0.06, 1.2 - long],
        [x - 0.06, 1.2 - long],
      ],
      pick(colours),
    );
    rect(x + 0.045, 1.2 - long, 0.014, long, 'rgba(0,0,0,.35)');
  });
}

/** How each kind is drawn. */
export const WEAR_WINDOWS = {
  // dresses on figures, with bags, gloves and folded cloth between them
  clothes: {
    front(pen) {
      const { along, rect, line, tag } = pen;
      along(0.8, (x, i) => {
        standLady(pen, x - 0.1, DRESSES[(i * 2 + 1) % DRESSES.length]);
        tag(x + 0.12, 0.02, ['89,-', '64,50', '112,-', '75,-'][i % 4]);
        if (i % 2) {
          rect(x + 0.2, 0, 0.19, 0.14, '#6b3a26');
          line(x + 0.24, 0.14, x + 0.35, 0.14, 0.02, '#4a2618');
        } else
          for (let k = 0; k < 4; k++) rect(x + 0.18, k * 0.045, 0.24, 0.04, DYES[(k * 3 + i) % DYES.length]);
      });
    },
    back: (pen) => hangRail(pen, DRESSES),
  },
  // suits on figures, with shirts, ties and hats
  suits: {
    front(pen) {
      const { along, rect, poly, oval, line, tag } = pen;
      along(0.8, (x, i) => {
        if (i % 2 == 0) standGentleman(pen, x, SUITS[i % SUITS.length]);
        else {
          for (const k of [-0.18, 0.1]) {
            rect(x + k - 0.1, 0.02, 0.22, 0.28, k < 0 ? '#f2efe6' : '#c6d3dc');
            poly(
              [
                [x + k - 0.03, 0.3],
                [x + k + 0.05, 0.3],
                [x + k + 0.01, 0.2],
              ],
              '#d8d2c2',
            );
            line(x + k + 0.01, 0.27, x + k + 0.01, 0.05, 0.03, k < 0 ? '#3c6a86' : '#8c2f2a');
          }
          line(x, 0.3, x, 0.55, 0.014, '#6a4a2c');
          oval(x, 0.56, 0.15, 0.02, '#59605a');
          rect(x - 0.08, 0.56, 0.16, 0.1, '#59605a');
          rect(x - 0.08, 0.56, 0.16, 0.025, '#2b2724');
        }
        tag(x + 0.3, 0.02, ['298,-', '24,50', '345,-', '19,-'][i % 4]);
      });
    },
    back: (pen) => hangRail(pen, SUITS),
  },
  // pairs of shoes on steps, and boxes of cardboard behind
  shoes: {
    front({ along, rect, oval, poly, tag, pick }) {
      for (const [y, step] of [
        [0.34, 0.34],
        [0.17, 0.36],
        [0, 0.38],
      ]) {
        rect(0, y, 3.2, 0.012, '#dfe3dc');
        along(step, (x, i) => {
          const colour = pick(['#231d1a', '#6a4028', '#8c2f2a', '#d8cdb6', '#3a4450']);
          for (const k of [0.05, -0.03]) {
            const [a, b] = [x - 0.1 + k, y + 0.014];
            poly(
              [
                [a, b],
                [a + 0.19, b],
                [a + 0.185, b + 0.035],
                [a + 0.09, b + 0.055],
                [a + 0.07, b + 0.095],
                [a, b + 0.095],
              ],
              colour,
            );
            rect(a, b - 0.008, 0.055, 0.014, '#1a1614');
            oval(a + 0.035, b + 0.095, 0.034, 0.01, '#c9b596');
          }
          if (i % 2) tag(x + 0.02, y + 0.13, pick(['29,80', '34,50', '42,-']), 0.05);
        });
      }
    },
    back({ along, rect }) {
      for (let y = 0; y < 1.35; y += 0.11)
        along(0.27, (x, i) => {
          rect(x - 0.13, y, 0.262, 0.105, ['#d9cfb4', '#cbbf9f', '#b9c0b4'][(i + Math.round(y * 9)) % 3]);
          rect(x - 0.05, y + 0.03, 0.1, 0.045, '#f4efe0');
          rect(x - 0.13, y, 0.262, 0.008, 'rgba(0,0,0,.35)');
        });
    },
  },
  // skeins of yarn and bolts of cloth, a knitted jumper, and an embroidered cloth
  yarn: {
    front({ along, oval, rect, poly, line, tag, pick }) {
      along(0.64, (x, i) => {
        if (i % 2) {
          const dye = ['#2f3d52', '#a8372e', '#5c7a48'][i % 3];
          poly(
            [
              [x - 0.17, 0.12],
              [x + 0.17, 0.12],
              [x + 0.18, 0.6],
              [x - 0.18, 0.6],
            ],
            dye,
          );
          for (const side of [-1, 1]) line(x + side * 0.17, 0.58, x + side * 0.27, 0.2, 0.08, dye);
          // a pattern of stars across the yoke
          for (let k = -3; k < 4; k++) {
            oval(x + k * 0.048, 0.5, 0.014, 0.02, '#f2ead6');
            oval(x + k * 0.048, 0.44, 0.008, 0.01, '#f2ead6');
          }
          tag(x, 0.02, '78,-');
        } else {
          for (let row = 0; row < 3; row++)
            for (let k = 0; k < 5 - row; k++) {
              const [u, v] = [x + (k - (4 - row) / 2) * 0.115, 0.055 + row * 0.09];
              const dye = pick(DYES);
              oval(u, v, 0.058, 0.052, dye);
              for (const turn of [-0.02, 0.015])
                line(u - 0.045, v + turn, u + 0.045, v - turn, 0.006, 'rgba(0,0,0,.3)');
            }
          tag(x, 0.34, '2,85', 0.06);
        }
      });
      rect(0, 0, 3.2, 0.01, '#d8cfb8');
    },
    back({ along, rect, oval, pick }) {
      for (let y = 0.05; y < 1.3; y += 0.21)
        along(0.2, (x) => {
          rect(x - 0.1, y, 0.196, 0.2, '#5f4d37');
          const dye = pick(DYES);
          for (const [u, v] of [
            [-0.045, 0.05],
            [0.045, 0.05],
            [0, 0.12],
          ])
            oval(x + u, y + v, 0.043, 0.04, dye);
        });
    },
  },
};
