/**
 * @file Shop windows with books, watches, cameras, toys and sports gear, and of offices. Each kind has goods in
 * front, behind the glass, and a row further in. What lay in each window is assumed from what the shop sold.
 */
import { DYES } from './shop-pen.js';

/**
 * The skirt and the blouse of a doll, as three blocks that grow wider.
 *
 * @param {Function} rect - from createPen
 * @param {number} x - its middle
 * @param {number} y - the shelf
 * @param {string} colour - of the cloth
 */
function dressDoll(rect, x, y, colour) {
  for (const [half, low, high] of [
    [0.1, 0, 0.08],
    [0.075, 0.08, 0.16],
    [0.05, 0.16, 0.24],
  ])
    rect(x - half, y + low, half * 2, high - low, colour);
}

/** How each kind is drawn. */
export const LEISURE_WINDOWS = {
  // books on steps with their covers forward, newspapers, fountain pens and a globe
  books: {
    front({ along, rect, tag, oval, line, pick }) {
      for (const [y, step] of [
        [0.3, 0.26],
        [0, 0.28],
      ]) {
        rect(0, y, 3.2, 0.012, '#cfc5ab');
        along(step, (x, i) => {
          if (y == 0 && i == 5) {
            line(x, 0, x, 0.07, 0.03, '#5a3a1e');
            oval(x, 0.19, 0.12, 0.12, '#4f7f96');
            oval(x - 0.03, 0.22, 0.05, 0.04, '#9a9a5a');
            oval(x + 0.05, 0.15, 0.04, 0.035, '#9a9a5a');
            return;
          }
          const high = 0.2 + ((i * 7) % 4) * 0.015;
          rect(x - 0.085, y + 0.012, 0.17, high, pick(DYES));
          rect(x - 0.06, y + high * 0.66, 0.12, 0.03, 'rgba(246,242,228,.9)');
          rect(x - 0.045, y + high * 0.52, 0.09, 0.012, 'rgba(246,242,228,.7)');
          if (i % 2) oval(x, y + high * 0.3, 0.035, 0.035, pick(DYES));
          if (i % 3 == 0) tag(x + 0.1, y + 0.015, pick(['12,50', '18,-', '24,80']), 0.05);
        });
      }
    },
    back({ shelf, along, rect, pick, random }) {
      for (const y of [0.04, 0.34, 0.64, 0.94]) {
        shelf(y, '#7a5a38');
        along(0.042, (x) => {
          const high = 0.17 + random() * 0.08;
          rect(x - 0.019, y, 0.038, high, pick([...DYES, '#54402e', '#2b2724']));
          rect(x - 0.019, y + high * 0.7, 0.038, 0.012, '#d9b95a');
        });
      }
    },
  },
  // watches, rings and silver, on dark velvet
  jewellery: {
    front({ rect, oval, along, line, tag }) {
      rect(0, 0, 3.2, 0.3, '#2a2340');
      along(0.3, (x, i) => {
        if (i % 3 == 0) {
          for (const k of [-0.07, 0, 0.07]) {
            line(x + k, 0.03, x + k, 0.25, 0.022, '#4a2f1c');
            oval(x + k, 0.14, 0.027, 0.029, '#d9b95a');
            oval(x + k, 0.14, 0.02, 0.022, '#f6f2e4');
          }
        } else if (i % 3 == 1)
          for (let k = 0; k < 8; k++)
            oval(x - 0.09 + (k % 4) * 0.06, 0.09 + (k > 3) * 0.1, 0.013, 0.014, '#e6c86a');
        else {
          oval(x, 0.02, 0.07, 0.012, '#c9cfd2');
          rect(x - 0.012, 0.02, 0.024, 0.16, '#c9cfd2');
          oval(x, 0.22, 0.055, 0.07, '#d9dfe2');
          oval(x - 0.02, 0.24, 0.012, 0.03, '#ffffff');
        }
        if (i % 2) tag(x + 0.14, 0.01, '145,-', 0.045);
      });
    },
    back({ along, rect, oval, line }) {
      rect(0, 0, 3.2, 1.45, '#5a4636');
      along(0.52, (x, i) => {
        // clocks on the wall
        if (i % 2) {
          rect(x - 0.13, 0.55, 0.26, 0.62, '#6b3f22');
          rect(x - 0.09, 0.6, 0.18, 0.25, '#2b1a10');
          oval(x, 0.72, 0.035, 0.035, '#d9b95a');
          oval(x, 1.02, 0.1, 0.1, '#f3efe0');
        } else oval(x, 0.95, 0.15, 0.15, '#b98d45');
        if (i % 2 == 0) oval(x, 0.95, 0.125, 0.125, '#f3efe0');
        const y = i % 2 ? 1.02 : 0.95;
        line(x, y, x + 0.05, y + 0.05, 0.01, '#1d1a18');
        line(x, y, x - 0.02, y + 0.085, 0.008, '#1d1a18');
      });
    },
  },
  // cameras, albums, and photos of children and of couples in frames, drawn as shapes
  photo: {
    front({ along, rect, oval, tag }) {
      along(0.4, (x, i) => {
        if (i % 2) {
          rect(x - 0.13, 0, 0.26, 0.34, '#b98d45');
          rect(x - 0.1, 0.03, 0.2, 0.28, '#d8d2c2');
          oval(x, 0.2, 0.045, 0.06, '#8d8478');
          rect(x - 0.07, 0.03, 0.14, 0.1, '#5d564d');
        } else {
          rect(x - 0.1, 0, 0.2, 0.12, '#26231f');
          rect(x - 0.1, 0.09, 0.2, 0.035, '#b9bbb8');
          oval(x, 0.06, 0.045, 0.045, '#8d9292');
          oval(x, 0.06, 0.03, 0.03, '#1b2230');
          tag(x, 0.17, '189,-', 0.055);
        }
      });
    },
    back({ along, rect, oval }) {
      for (const y of [0.2, 0.8])
        along(0.44, (x, i) => {
          rect(x - 0.17, y, 0.34, 0.46, i % 2 ? '#3a2c22' : '#a9784a');
          rect(x - 0.14, y + 0.03, 0.28, 0.4, '#cfc8b8');
          for (const k of i % 3 ? [0] : [-0.05, 0.05]) {
            oval(x + k, y + 0.28, 0.04, 0.055, '#8d8478');
            rect(x + k - 0.055, y + 0.03, 0.11, 0.17, '#5d564d');
          }
        });
    },
  },
  // toys: a doll's pram, a teddy bear, a train, blocks and a drum
  toys: {
    front({ oval, rect, line, tag, poly }) {
      for (const [x, y, r] of [
        [0.3, 0.14, 0.13],
        [0.3, 0.33, 0.09],
        [0.22, 0.41, 0.032],
        [0.38, 0.41, 0.032],
        [0.15, 0.2, 0.05],
        [0.45, 0.2, 0.05],
      ])
        oval(x, y, r, r, '#b0803f');
      for (const k of [-0.03, 0.03]) oval(0.3 + k, 0.35, 0.01, 0.01, '#1b1b1b');
      tag(0.3, 0.02, '22,-');
      for (let i = 0; i < 4; i++) {
        rect(0.62 + i * 0.22, 0.05, 0.19, i ? 0.1 : 0.14, ['#1f2a2a', '#a8372e', '#d6b24c', '#3c6a86'][i]);
        for (const k of [0.045, 0.145]) oval(0.62 + i * 0.22 + k, 0.04, 0.034, 0.034, '#26282a');
      }
      rect(0.65, 0.19, 0.03, 0.08, '#1f2a2a');
      for (let i = 0; i < 6; i++)
        rect(1.6 + (i % 3) * 0.1 + (i > 2) * 0.04, (i > 2) * 0.095, 0.092, 0.092, DYES[i + 1]);
      oval(1.72, 0.27, 0.07, 0.07, '#a8372e');
      poly(
        [
          [2.1, 0.16],
          [2.5, 0.16],
          [2.56, 0.36],
          [2.1, 0.36],
        ],
        '#3c6a86',
      );
      oval(2.18, 0.37, 0.14, 0.13, '#2f5266');
      for (const x of [2.16, 2.46]) {
        oval(x, 0.08, 0.08, 0.08, '#b9bbb8');
        oval(x, 0.08, 0.06, 0.06, '#54493b');
      }
      line(2.56, 0.36, 2.72, 0.48, 0.016, '#b9bbb8');
      tag(2.34, 0.55, '48,-');
      rect(2.82, 0, 0.28, 0.18, '#a8372e');
      for (const y of [0, 0.165]) rect(2.81, y, 0.3, 0.02, '#e6dcc4');
      for (let k = 0; k < 4; k++) line(2.84 + k * 0.07, 0.02, 2.88 + k * 0.07, 0.165, 0.008, '#e6dcc4');
    },
    back({ shelf, along, parcel, oval, rect, pick }) {
      for (const y of [0.1, 0.6]) {
        shelf(y);
        along(0.26, (x, i) => {
          if (i % 3 == 1) {
            // a doll
            dressDoll(rect, x, y, pick(DYES));
            oval(x, y + 0.29, 0.05, 0.06, '#e0b795');
            oval(x, y + 0.33, 0.058, 0.035, '#8a5a2c');
          } else parcel(x - 0.11, y, 0.22, 0.2 + (i % 2) * 0.1, pick(DYES));
        });
      }
      along(0.5, (x, i) => oval(x, 1.25, 0.1, 0.1, DYES[i % 8]));
    },
  },
  // for sport: rackets, balls, a tent, rucksacks and fishing rods
  sport: {
    front({ oval, line, rect, poly, tag }) {
      poly(
        [
          [0.05, 0],
          [0.75, 0],
          [0.4, 0.52],
        ],
        '#c98a3a',
      );
      poly(
        [
          [0.34, 0],
          [0.46, 0],
          [0.4, 0.4],
        ],
        '#5a3a1e',
      );
      tag(0.4, 0.55, '165,-');
      for (const x of [0.95, 1.16]) {
        oval(x, 0.13, 0.11, 0.11, x < 1 ? '#8a5230' : '#efeadb');
        for (const k of [-0.05, 0.05]) line(x + k, 0.04, x + k, 0.22, 0.008, 'rgba(0,0,0,.45)');
      }
      for (const x of [1.45, 1.72]) {
        oval(x, 0.55, 0.11, 0.15, '#a8683a');
        oval(x, 0.55, 0.09, 0.13, '#d9d2bd');
        line(x, 0.4, x, 0.05, 0.03, '#6a4028');
      }
      rect(2.0, 0, 0.34, 0.42, '#6d7350');
      rect(2.05, 0.05, 0.24, 0.16, '#59603f');
      line(2.0, 0.34, 2.34, 0.34, 0.03, '#4a3320');
      tag(2.17, 0.45, '58,-');
      for (let k = 0; k < 5; k++) line(2.55 + k * 0.09, 0, 2.68 + k * 0.1, 1.42, 0.012, '#8a6a3a');
      for (let k = 0; k < 5; k++) oval(2.57 + k * 0.09, 0.26, 0.028, 0.028, '#a7acac');
    },
    back({ along, line, poly, rect, pick }) {
      along(0.24, (x) => {
        const colour = pick(['#a8372e', '#3c6a86', '#e4dcc8', '#5c7a48']);
        poly(
          [
            [x - 0.1, 0.75],
            [x + 0.1, 0.75],
            [x + 0.1, 1.2],
            [x - 0.1, 1.2],
          ],
          colour,
        );
        rect(x - 0.1, 0.98, 0.2, 0.05, '#efeadb');
      });
      along(0.16, (x) => line(x, 0, x, 0.62, 0.04, '#a8763f'));
      rect(0, 1.24, 3.2, 0.02, '#a7acac');
    },
  },
  // an office: thin curtains, a counter with a lamp, and a plant in a pot
  office: {
    front({ along, rect, oval }) {
      along(0.09, (x, i) => (i < 9 || i > 26) && rect(x - 0.045, 0, 0.07, 1.5, 'rgba(226,220,200,.62)'));
      rect(1.5, 0, 0.18, 0.15, '#9a5236');
      for (const [x, y] of [
        [1.5, 0.26],
        [1.6, 0.34],
        [1.7, 0.27],
        [1.58, 0.2],
      ])
        oval(x, y, 0.07, 0.1, '#4c6b3c');
    },
    back({ rect, oval, along }) {
      rect(0, 0, 3.2, 0.55, '#7d5f3f');
      rect(0, 0.55, 3.2, 0.04, '#cdb98c');
      along(1.6, (x) => {
        rect(x - 0.012, 0.59, 0.024, 0.26, '#2f3a36');
        oval(x, 0.87, 0.12, 0.05, '#e3d6a2');
        rect(x + 0.3, 0.59, 0.25, 0.06, '#ece7d8');
        rect(x - 0.55, 0.59, 0.22, 0.13, '#4d5a52');
      });
    },
  },
};
