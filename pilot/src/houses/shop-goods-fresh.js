/**
 * @file Shop windows with meat, fish, bread, fruit and flowers. Each kind has goods in front, behind the glass, and a
 * row further in. What lay in each window is assumed from what the shop sold.
 */
/** Tiles of the walls at the butcher's and the fishmonger's. */
const WHITE_TILE = '#dfe6e2';

/**
 * A wall of white tiles.
 *
 * @param {Object} pen - from createPen
 */
function drawTiles({ rect, along }) {
  rect(0, 0, 3.2, 1.45, WHITE_TILE);
  for (let y = 0.15; y < 1.45; y += 0.15) rect(0, y, 3.2, 0.006, '#b9c4bf');
  along(0.16, (x) => rect(x, 0, 0.005, 1.45, '#b9c4bf'));
}

/** Fruit by name: colour and size. */
const FRUIT = { apple: ['#a93a2c', 0.045], orange: ['#d9832c', 0.048], lemon: ['#dcc03f', 0.04] };

/**
 * A crate with fruit in a heap.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 * @param {string} kind - one of FRUIT
 */
export function heapFruit({ rect, oval, tag }, x, kind) {
  const [colour, size] = FRUIT[kind];
  for (let row = 2; row >= 0; row--)
    for (let i = 0; i < 6 - row; i++) {
      const [u, v] = [x + (i - (5 - row) / 2) * size * 2, 0.16 + row * size * 1.5];
      oval(u, v, size, size, colour);
      oval(u - size * 0.3, v + size * 0.3, size * 0.3, size * 0.25, 'rgba(255,255,255,.35)');
    }
  rect(x - 0.3, 0, 0.6, 0.15, '#a98757');
  rect(x - 0.3, 0.07, 0.6, 0.012, '#6b5233');
  tag(x, 0.02, '1,95');
}

/**
 * A fish on ice, with its head to the left.
 *
 * @param {Object} pen - from createPen
 * @param {number[]} place - its middle
 * @param {number} long - half its length
 * @param {string} back - colour of its back
 */
function layFish({ oval, poly }, [x, y], long, back) {
  const tail = x + long * 0.9;
  poly(
    [
      [tail, y],
      [tail + long * 0.34, y + long * 0.2],
      [tail + long * 0.28, y],
      [tail + long * 0.34, y - long * 0.2],
    ],
    back,
  );
  oval(x, y, long, long * 0.22, '#c9ccc6');
  oval(x, y + long * 0.07, long * 0.96, long * 0.15, back);
  oval(x - long * 0.75, y + long * 0.04, 0.012, 0.012, '#1b1b1b');
}

/** How each kind is drawn. */
export const FRESH_WINDOWS = {
  // a butcher: dishes of meat in front, and hams and sausages on a rail
  meat: {
    front({ rect, oval, along, tag }) {
      rect(0, 0, 3.2, 0.09, '#e9ebe6');
      along(0.46, (x, i) => {
        oval(x, 0.12, 0.2, 0.05, '#f6f4ec');
        if (i % 3 == 0) for (let k = -2; k < 3; k++) oval(x + k * 0.062, 0.17, 0.045, 0.045, '#9c3a30');
        else if (i % 3 == 1) {
          oval(x, 0.18, 0.15, 0.075, '#b5584a');
          oval(x + 0.05, 0.19, 0.07, 0.04, '#e3c3ae');
        } else for (let k = -3; k < 4; k++) oval(x + k * 0.045, 0.16, 0.018, 0.06, '#a85a40');
        tag(x, 0.27, ['7,80', '12,-', '9,40'][i % 3]);
      });
    },
    back(pen) {
      drawTiles(pen);
      const { rect, oval, line, along } = pen;
      rect(0, 1.3, 3.2, 0.03, '#a7acac');
      along(0.2, (x, i) => {
        line(x, 1.3, x, 1.22, 0.01, '#8d9292');
        if (i % 4 == 0) oval(x, 1.02, 0.1, 0.2, '#a3563f');
        else if (i % 4 == 2) oval(x, 0.98, 0.09, 0.25, '#b8453a');
        else for (const k of [-0.03, 0.03]) oval(x + k, 1.02, 0.024, 0.2, '#7f2f24');
      });
    },
  },
  // a fishmonger: a slab with ice, cod, mackerel and plaice, and parsley and lemons
  fish: {
    front(pen) {
      const { rect, poly, oval, along, random, tag } = pen;
      poly(
        [
          [0, 0],
          [3.2, 0],
          [3.2, 0.42],
          [0, 0.42],
        ],
        '#dfe7e8',
      );
      for (let i = 0; i < 260; i++) {
        const [x, y] = [random() * 3.2, random() * 0.42];
        oval(x, y, 0.012 + random() * 0.014, 0.01, random() < 0.5 ? '#f6fafa' : '#b9c9cc');
      }
      along(0.62, (x, i) => {
        layFish(pen, [x, 0.3], 0.24, ['#6f7358', '#7c6a4a'][i % 2]);
        layFish(pen, [x + 0.06, 0.19], 0.17, '#35566a');
        layFish(pen, [x - 0.04, 0.11], 0.17, '#35566a');
      });
      for (const x of [0.62, 1.86]) {
        oval(x, 0.2, 0.1, 0.07, '#8a7350');
        for (let k = 0; k < 5; k++) oval(x - 0.05 + k * 0.025, 0.2 + (k % 2) * 0.03, 0.007, 0.006, '#c96a2c');
      }
      for (const x of [0.05, 1.27, 2.52, 3.1]) {
        oval(x, 0.05, 0.07, 0.04, '#3f6a34');
        oval(x + 0.08, 0.05, 0.035, 0.028, '#dcc03f');
      }
      tag(0.35, 0.42, 'TORSK', 0.06);
      tag(1.6, 0.42, 'MAKRELL', 0.06);
      tag(2.75, 0.42, 'FISKEKAKER', 0.055);
      rect(0, 0, 3.2, 0.025, '#9fa9aa');
    },
    back(pen) {
      drawTiles(pen);
      const { rect, oval, line } = pen;
      rect(0, 0.98, 3.2, 0.03, '#c9cfcc');
      for (let i = 0; i < 9; i++) pen.tin(0.2 + i * 0.13, 1.01, 0.115, 0.13, i % 2 ? '#3c6a86' : '#a8372e');
      // the scale with its round dial
      rect(2.2, 0.3, 0.3, 0.12, '#8d9292');
      oval(2.35, 0.62, 0.17, 0.17, '#f3f1e6');
      line(2.35, 0.62, 2.43, 0.72, 0.012, '#a3201a');
      rect(2.1, 0.8, 0.5, 0.02, '#a7acac');
    },
  },
  // a baker: cream cakes on stands, a kringle, buns and loaves
  cakes: {
    front({ rect, oval, along, tag, line }) {
      along(0.53, (x, i) => {
        if (i % 2) {
          for (let k = 0; k < 3; k++) oval(x - 0.13 + k * 0.13, 0.05, 0.1, 0.055, '#b87a3a');
          for (let k = 0; k < 2; k++) oval(x - 0.065 + k * 0.13, 0.13, 0.1, 0.055, '#c48a45');
          tag(x, 0.2, '0,35', 0.06);
          return;
        }
        rect(x - 0.015, 0, 0.03, 0.16, '#cfd4d2');
        oval(x, 0.17, 0.2, 0.022, '#e7ebe8');
        const isDark = i % 4 == 2;
        rect(x - 0.15, 0.18, 0.3, 0.13, isDark ? '#5f3722' : '#f0e4c8');
        oval(x, 0.31, 0.15, 0.03, isDark ? '#74452b' : '#fbf4e2');
        for (let k = -3; k < 4; k++) oval(x + k * 0.042, 0.33, 0.016, 0.016, isDark ? '#f0e4c8' : '#b5342f');
        tag(x, 0.02, isDark ? '8,50' : '9,-', 0.06);
      });
      line(0, 0.012, 3.2, 0.012, 0.03, '#eae4d4');
    },
    back({ shelf, along, oval, rect, line }) {
      rect(0, 0, 3.2, 1.45, '#d9ccb0');
      for (const y of [0.1, 0.5, 0.9]) {
        shelf(y, '#a98757');
        along(0.24, (x, i) => {
          if (y > 0.8 && i % 4 == 1) {
            // a kringle
            for (const k of [-0.07, 0.07]) {
              oval(x + k, y + 0.12, 0.08, 0.09, '#a9682e');
              oval(x + k, y + 0.12, 0.04, 0.05, '#d9ccb0');
            }
            return;
          }
          oval(x, y + 0.07, 0.11, 0.07, ['#9c6330', '#b87a3a', '#7d4a26'][i % 3]);
          for (const k of [-0.05, 0, 0.05]) line(x + k, y + 0.11, x + k + 0.02, y + 0.06, 0.008, '#e0b878');
        });
      }
    },
  },
  // fruit and vegetables in crates
  fruit: {
    front(pen) {
      ['apple', 'orange', 'lemon', 'apple', 'orange'].forEach((kind, i) =>
        heapFruit(pen, 0.32 + i * 0.64, kind),
      );
    },
    back({ along, oval, rect, line, shelf, pick }) {
      shelf(0.45, '#a98757');
      along(0.3, (x) => {
        oval(x, 0.57, 0.11, 0.11, pick(['#6f8f4a', '#8aa35a', '#c46f3a']));
        oval(x - 0.03, 0.6, 0.05, 0.05, 'rgba(240,245,220,.25)');
      });
      // bananas from hooks
      along(0.52, (x) => {
        line(x, 1.4, x, 1.3, 0.01, '#8d9292');
        for (let k = -3; k < 4; k++) line(x, 1.3, x + k * 0.05, 1.05 - Math.abs(k) * 0.02, 0.035, '#d9b93f');
      });
      rect(0, 0, 3.2, 0.3, '#8f7046');
      along(0.64, (x) => rect(x, 0, 0.03, 0.3, '#5f492c'));
    },
  },
  // flowers: tulips and roses in buckets, and plants in pots
  flowers: {
    front({ along, rect, poly, oval, line, tag, random }) {
      along(0.4, (x, i) => {
        const isPot = i % 2;
        const colour = ['#c23b32', '#d98a9c', '#dcc03f', '#f2eee2', '#a86fa0'][i % 5];
        for (let k = -4; k < 5; k++) {
          const [u, v] = [x + k * 0.034, 0.42 + random() * 0.14 - Math.abs(k) * 0.015];
          line(x + k * 0.014, 0.16, u, v, 0.009, '#4d6a34');
          oval(u + 0.02, v - 0.13, 0.022, 0.05, '#5a7a3c');
          oval(u, v, 0.028, isPot ? 0.026 : 0.04, colour);
          oval(u, v + 0.008, 0.012, 0.014, 'rgba(255,255,255,.35)');
        }
        poly(
          [
            [x - 0.085, 0],
            [x + 0.085, 0],
            [x + 0.12, 0.22],
            [x - 0.12, 0.22],
          ],
          isPot ? '#a5573a' : '#8d9292',
        );
        rect(x - 0.125, 0.19, 0.25, 0.03, isPot ? '#8f4830' : '#a7acac');
        if (i % 3 == 0) tag(x, 0.05, '3,50', 0.055);
      });
    },
    back({ along, line, oval, rect, shelf }) {
      along(0.62, (x, i) => {
        rect(x - 0.11, 0, 0.22, 0.2, '#a5573a');
        for (let k = -5; k < 6; k++) {
          const [u, v] = [x + k * 0.055, 0.95 - Math.abs(k) * 0.07 + (i % 2) * 0.12];
          line(x, 0.2, u, v, 0.014, '#3f6a34');
          oval(u, v, 0.045, 0.085, k % 2 ? '#4f7a3c' : '#3d6431');
        }
      });
      shelf(1.2);
    },
  },
};
