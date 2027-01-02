/**
 * @file Shop windows with things for the house: china, furniture and electrical goods. Each kind has goods in front,
 * behind the glass, and a row further in. What lay in each window is assumed from what the shop sold.
 */
/**
 * A wireless set of teak with a cloth front, a scale and two knobs.
 *
 * @param {Object} pen - from createPen
 * @param {number[]} place - left and lower edge
 * @param {number} wide - metres
 */
function standRadio({ rect, oval, shade }, [x, y], wide) {
  const high = wide * 0.5;
  rect(x, y, wide, high, '#7a4a2a');
  rect(x + 0.02, y + high * 0.42, wide - 0.04, high * 0.5, '#c9b58a');
  rect(x + 0.02, y + high * 0.12, wide - 0.04, high * 0.24, '#26231f');
  rect(x + wide * 0.3, y + high * 0.18, wide * 0.4, high * 0.1, '#e8d492');
  for (const k of [0.12, 0.88]) oval(x + wide * k, y + high * 0.24, high * 0.09, high * 0.09, '#e6dcc4');
  shade(x, y, wide, high);
}

/**
 * A television set on thin legs, with a grey picture.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 */
function standTelevision({ rect, oval, line }, x) {
  for (const side of [-1, 1]) line(x + side * 0.2, 0.3, x + side * 0.25, 0, 0.022, '#4a2f1c');
  rect(x - 0.29, 0.28, 0.58, 0.46, '#6f4327');
  rect(x - 0.25, 0.33, 0.39, 0.36, '#1d1f20');
  rect(x - 0.235, 0.345, 0.36, 0.33, '#93a3a8');
  rect(x - 0.15, 0.345, 0.17, 0.2, '#4d585c');
  oval(x - 0.065, 0.58, 0.05, 0.06, '#c9d2d4');
  for (const y of [0.42, 0.52]) oval(x + 0.215, y, 0.026, 0.026, '#d8c592');
  for (const side of [-1, 1]) line(x, 0.74, x + side * 0.2, 1.08, 0.008, '#b9bbb8');
}

/**
 * A lamp with a shade, on a foot.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 * @param {number} high - to the shade
 * @param {string} colour - of the shade
 */
function standShadeLamp({ rect, poly, oval }, x, high, colour) {
  rect(x - 0.01, 0, 0.02, high, '#b08a45');
  oval(x, 0.015, 0.1, 0.018, '#8a6a35');
  poly(
    [
      [x - 0.15, high - 0.02],
      [x + 0.15, high - 0.02],
      [x + 0.08, high + 0.2],
      [x - 0.08, high + 0.2],
    ],
    colour,
  );
  oval(x, high - 0.02, 0.14, 0.02, '#fff2c8');
}

/** How each kind is drawn. */
export const HOUSEHOLD_WINDOWS = {
  // glass and china: a dinner service, vases and glasses on shelves of glass
  glass: {
    front({ oval, rect, tag, poly, along }) {
      along(0.53, (x, i) => {
        const rim = ['#3c6a86', '#b5762c', '#5c7a48'][i % 3];
        if (i % 2 == 0) {
          for (const [u, r] of [
            [-0.1, 0.125],
            [0.12, 0.1],
          ]) {
            oval(x + u, r, r, r, rim);
            oval(x + u, r, r * 0.9, r * 0.9, '#f4f2ea');
            oval(x + u, r, r * 0.6, r * 0.6, '#e6e4da');
          }
          tag(x, 0.27, '6,20', 0.055);
        } else {
          poly(
            [
              [x - 0.06, 0],
              [x + 0.06, 0],
              [x + 0.1, 0.18],
              [x + 0.035, 0.34],
              [x - 0.035, 0.34],
              [x - 0.1, 0.18],
            ],
            ['#2f6a64', '#a8372e', '#3f5b8e'][i % 3],
          );
          rect(x - 0.05, 0.05, 0.02, 0.2, 'rgba(255,255,255,.5)');
          // a coffee pot with its cups
          oval(x + 0.2, 0.1, 0.07, 0.1, '#f4f2ea');
          rect(x + 0.18, 0.19, 0.04, 0.04, rim);
        }
      });
    },
    back({ shelf, along, rect, oval, line }) {
      for (const y of [0.1, 0.45, 0.8, 1.1]) {
        shelf(y, '#b4c4c2');
        along(0.13, (x, i) => {
          if (y > 0.7) {
            rect(x - 0.035, y + 0.08, 0.07, 0.11, 'rgba(214,230,230,.75)');
            line(x, y, x, y + 0.08, 0.01, '#d6e6e6');
            rect(x - 0.03, y, 0.06, 0.008, '#d6e6e6');
          } else if (i % 3) oval(x, y + 0.055, 0.055, 0.055, i % 2 ? '#efece0' : '#a9c0cc');
          else rect(x - 0.045, y, 0.09, 0.2, ['#a8372e', '#2f6a64', '#d6b24c'][i % 3]);
        });
      }
    },
  },
  // armchairs, lamps and a low table
  furniture: {
    front(pen) {
      const { rect, line, tag, oval } = pen;
      for (const [x, colour] of [
        [0.5, '#5c7a48'],
        [2.15, '#a5573a'],
      ]) {
        rect(x - 0.28, 0.34, 0.56, 0.46, colour);
        rect(x - 0.28, 0.18, 0.56, 0.18, colour);
        rect(x - 0.24, 0.34, 0.48, 0.035, 'rgba(0,0,0,.3)');
        for (const side of [-1, 1]) {
          line(x + side * 0.33, 0, x + side * 0.31, 0.46, 0.035, '#8a5a34');
          line(x + side * 0.38, 0.46, x + side * 0.24, 0.47, 0.035, '#8a5a34');
        }
        tag(x, 0.02, '285,-');
      }
      standShadeLamp(pen, 1.12, 1.05, '#e6d3a0');
      rect(1.38, 0.3, 0.44, 0.028, '#8a5a34');
      for (const k of [1.42, 1.78]) line(k, 0.3, k, 0, 0.022, '#8a5a34');
      oval(1.6, 0.39, 0.05, 0.065, '#3c6a86');
      standShadeLamp(pen, 2.85, 0.95, '#c98a5a');
    },
    back({ along, rect, line, oval }) {
      rect(0, 0, 3.2, 1.45, '#cdbf9f');
      along(1.06, (x, i) => {
        rect(x - 0.4, 0.05, 0.8, 0.62, '#8a5a34');
        for (const k of [-0.13, 0.13]) line(x + k, 0.08, x + k, 0.64, 0.01, '#5a3a1e');
        rect(x - 0.24, 0.85, 0.48, 0.36, '#6a4a2c');
        rect(x - 0.2, 0.89, 0.4, 0.28, ['#8fa9a8', '#a8b087', '#c9a078'][i % 3]);
        oval(x + 0.05, 0.98, 0.13, 0.06, ['#4f6a4a', '#5f7a86', '#7a5a38'][i % 3]);
      });
    },
  },
  // wireless sets, a television set, an iron, a cooker and lamps
  electrical: {
    front(pen) {
      const { rect, oval, tag, line } = pen;
      standTelevision(pen, 0.4);
      tag(0.4, 0.02, '1480,-', 0.065);
      standRadio(pen, [0.85, 0], 0.5);
      standRadio(pen, [0.92, 0.26], 0.36);
      tag(1.25, 0.46, '425,-', 0.06);
      rect(1.55, 0, 0.46, 0.66, '#eceae2');
      rect(1.6, 0.1, 0.36, 0.3, '#d9d6cb');
      for (let i = 0; i < 4; i++) oval(1.63 + i * 0.1, 0.55, 0.022, 0.022, '#26282a');
      for (const x of [1.68, 1.88]) oval(x, 0.67, 0.08, 0.014, '#26282a');
      tag(1.78, 0.2, '590,-', 0.06);
      for (const x of [2.16, 2.42]) {
        rect(x - 0.1, 0, 0.2, 0.05, '#c9cfd2');
        oval(x, 0.07, 0.08, 0.045, '#a8372e');
        line(x - 0.07, 0.13, x + 0.06, 0.13, 0.022, '#1c1b1b');
      }
      tag(2.29, 0.18, '39,-', 0.055);
      standShadeLamp(pen, 2.75, 0.42, '#d8745a');
      standShadeLamp(pen, 3.02, 0.62, '#e9e6dc');
    },
    back(pen) {
      const { along, oval, line, shelf } = pen;
      along(0.3, (x, i) => {
        line(x, 1.45, x, 1.3, 0.007, '#26282a');
        oval(x, 1.24, 0.11, 0.07, ['#f0e2b6', '#d8745a', '#a9c0b0', '#e9e6dc'][i % 4]);
      });
      for (const y of [0.1, 0.55]) {
        shelf(y);
        along(0.45, (x, i) => standRadio(pen, [x - 0.2, y], i % 2 ? 0.34 : 0.4));
      }
    },
  },
};
