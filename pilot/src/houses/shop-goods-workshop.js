/**
 * @file Shop windows with tools, paint and things for the car. Each kind has goods in front, behind the glass, and a
 * row further in. What lay in each window is assumed from what the shop sold.
 */
import { DYES } from './shop-pen.js';

/** How each kind is drawn. */
export const WORKSHOP_WINDOWS = {
  // an ironmonger: pans and tools in front, and spades and rakes behind
  hardware: {
    front({ oval, rect, line, tag, tin, poly }) {
      for (const [x, size, colour] of [
        [0.22, 0.17, '#a8372e'],
        [0.58, 0.14, '#e6dcc4'],
        [0.9, 0.12, '#3c6a86'],
      ]) {
        rect(x - size, 0, size * 2, size * 1.15, colour);
        oval(x, size * 1.15, size, size * 0.2, '#26282a');
        oval(x, size * 1.28, size * 0.9, size * 0.17, colour);
        oval(x, size * 1.5, 0.022, 0.02, '#1c1b1b');
        for (const side of [-1, 1]) rect(x + side * size - 0.025, size * 0.8, 0.05, 0.03, '#26282a');
      }
      tag(0.58, 0.28, '18,50');
      for (let i = 0; i < 4; i++) {
        // hammers and saws on a board
        const x = 1.2 + i * 0.17;
        line(x, 0.05, x, 0.4, 0.028, '#b98d55');
        rect(x - 0.055, 0.38, 0.12, 0.045, '#5d6468');
      }
      poly(
        [
          [1.9, 0.18],
          [2.4, 0.08],
          [2.4, 0.13],
          [1.95, 0.32],
        ],
        '#b9bec0',
      );
      rect(1.82, 0.16, 0.14, 0.17, '#8a5a34');
      tag(2.14, 0.34, '11,90');
      for (let i = 0; i < 3; i++) tin(2.5 + i * 0.13, 0, 0.12, 0.15, DYES[i * 2]);
      for (let i = 0; i < 2; i++) tin(2.565 + i * 0.13, 0.15, 0.12, 0.15, DYES[i * 3 + 1]);
      rect(2.94, 0, 0.2, 0.24, '#aab0ae');
      line(2.94, 0.24, 3.04, 0.36, 0.012, '#5d6468');
      line(3.14, 0.24, 3.04, 0.36, 0.012, '#5d6468');
    },
    back({ along, line, rect, shelf, pick, oval }) {
      along(0.2, (x, i) => {
        line(x, 0, x, 1.05, 0.026, '#b08a58');
        if (i % 3 == 0) rect(x - 0.08, 1.03, 0.16, 0.26, '#6f7678');
        else if (i % 3 == 1) {
          rect(x - 0.11, 1.05, 0.22, 0.025, '#6f7678');
          for (let k = -4; k < 5; k++) rect(x + k * 0.024, 1.07, 0.007, 0.08, '#6f7678');
        } else oval(x, 1.1, 0.05, 0.1, '#a8763f');
      });
      shelf(0.34);
      along(0.16, (x) =>
        rect(x - 0.07, 0.34, 0.14, 0.12, pick(['#8f8a78', '#a8372e', '#59605a', '#c9b58a'])),
      );
    },
  },
  // paint: tins in towers, brushes, rolls of wallpaper and a card of colours
  paint: {
    front({ tin, tag, rect, line, along }) {
      for (const [x, colour] of [
        [0.1, '#a8372e'],
        [1.0, '#3c6a86'],
        [2.1, '#d6b24c'],
      ]) {
        for (let row = 0; row < 3; row++)
          for (let i = 0; i < 3 - row; i++)
            tin(x + (i + row / 2) * 0.17, row * 0.18, 0.16, 0.175, row % 2 ? '#efe9da' : colour);
        tag(x + 0.25, 0.57, '9,75');
      }
      for (let i = 0; i < 5; i++) {
        const x = 0.68 + i * 0.055;
        line(x, 0.12, x, 0.3, 0.018, '#b98d55');
        rect(x - 0.02, 0.02, 0.04, 0.1, '#2b211c');
      }
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++)
          rect(1.62 + i * 0.075, 0.05 + j * 0.1, 0.068, 0.09, DYES[(i * 3 + j * 5) % 8]);
      along(
        0.11,
        (x, i) => i < 5 && rect(x + 2.62, 0, 0.09, 0.62 - (i % 2) * 0.06, DYES[(i * 3 + 1) % 8]),
        0.05,
      );
    },
    back({ along, rect, oval }) {
      // wallpaper that hangs down in lengths
      along(0.4, (x, i) => {
        const [ground, mark] = [
          ['#e4dcc8', '#7f9a68'],
          ['#c9d3d0', '#3c6a86'],
          ['#e6cfa4', '#b5483a'],
          ['#d8cdb6', '#8a6a45'],
        ][i % 4];
        rect(x - 0.19, 0, 0.38, 1.42, ground);
        for (let y = 0.08; y < 1.4; y += 0.16)
          for (const k of [-0.12, 0, 0.12]) oval(x + k, y + (k ? 0 : 0.08), 0.022, 0.034, mark);
      });
    },
  },
  // a garage: tins of oil, tyres, lamps and a battery
  motor: {
    front(pen) {
      const { oval, tin, tag, rect, text } = pen;
      for (const x of [0.34, 1.02, 2.3]) {
        oval(x, 0.31, 0.31, 0.31, '#1b1b1b');
        oval(x, 0.31, 0.25, 0.25, '#2c2c2b');
        oval(x, 0.31, 0.18, 0.18, x > 1 && x < 2 ? '#a8372e' : '#c9cccb');
        oval(x, 0.31, 0.06, 0.06, '#8d9292');
      }
      tag(0.68, 0.02, '142,-');
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 4 - row; i++)
          tin(1.42 + (i + row / 2) * 0.13, row * 0.155, 0.122, 0.15, row % 2 ? '#d6b24c' : '#2f5d46');
      tag(1.68, 0.66, 'OLJE', 0.07);
      rect(2.72, 0, 0.34, 0.2, '#26231f');
      for (const x of [2.8, 2.98]) rect(x - 0.02, 0.2, 0.04, 0.03, '#b9bbb8');
      text('12 V', 2.89, 0.1, 0.07, '#e6dcc4');
    },
    back({ along, rect, oval, shelf, pick, tin }) {
      shelf(0.12);
      shelf(0.5);
      for (const y of [0.12, 0.5]) along(0.15, (x) => tin(x - 0.06, y, 0.12, 0.2, pick(DYES)));
      along(0.8, (x, i) => {
        rect(x - 0.24, 0.86, 0.48, 0.5, ['#e6dcc4', '#d6b24c'][i % 2]);
        oval(x, 1.14, 0.16, 0.06, '#3c6a86');
        rect(x - 0.18, 1.05, 0.36, 0.06, '#3c6a86');
        for (const k of [-0.1, 0.1]) oval(x + k, 1.05, 0.035, 0.035, '#1b1b1b');
        rect(x - 0.16, 0.92, 0.32, 0.04, '#a8372e');
      });
    },
  },
  // a shop that is not open yet: a stepladder, a plank and tins of paint
  empty: {
    front({ line, tin, rect }) {
      for (const x of [0.5, 2.1]) {
        line(x - 0.2, 0, x - 0.03, 1.15, 0.035, '#b08a58');
        line(x + 0.2, 0, x + 0.03, 1.15, 0.035, '#b08a58');
        for (let y = 0.2; y < 1.1; y += 0.22)
          line(x - 0.18 + y * 0.14, y, x + 0.18 - y * 0.14, y, 0.03, '#a17a4a');
      }
      rect(0.5, 0.72, 1.6, 0.035, '#c2a26c');
      tin(1.1, 0, 0.17, 0.18, '#e6dcc4');
      tin(1.32, 0, 0.17, 0.18, '#e6dcc4');
      tin(1.2, 0.755, 0.15, 0.16, '#a7acac');
      line(1.28, 0.9, 1.4, 1.02, 0.016, '#b98d55');
    },
    back({ rect, along }) {
      rect(0, 0, 3.2, 1.45, '#cfc8b6');
      along(0.8, (x) => rect(x, 0, 0.012, 1.45, '#b3aa95'));
      rect(0.9, 0.1, 0.9, 0.5, '#b08a58');
    },
  },
};
