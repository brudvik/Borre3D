/**
 * @file Shop windows of a travel agency, with its posters, and of a car dealer, with cars that face the street.
 */

/** The posters: sky, land, what stands on it, and the band with the name of the place. */
const TRAVEL_POSTERS = [
  { sky: '#7fb4cf', land: '#2f5d6e', figure: 'peak', band: '#f1ead6' },
  { sky: '#e3b94a', land: '#b8632e', figure: 'sun', band: '#8c2f26' },
  { sky: '#b9d3d8', land: '#28557f', figure: 'ship', band: '#f1ead6' },
  { sky: '#e9d9b4', land: '#5f7a45', figure: 'peak', band: '#2f5d6e' },
  { sky: '#5f93b5', land: '#c9a55c', figure: 'sun', band: '#f1ead6' },
  { sky: '#d9e2dc', land: '#7c2f35', figure: 'train', band: '#e3b94a' },
];

/**
 * A travel poster.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its left edge
 * @param {number} y - its lower edge
 * @param {number[]} size - width and height
 * @param {Object} poster - from TRAVEL_POSTERS
 */
function drawPoster({ rect, poly, oval, line }, x, y, [wide, high], { sky, land, figure, band }) {
  const at = (u, v) => [x + u * wide, y + v * high];
  rect(x - 0.01, y - 0.01, wide + 0.02, high + 0.02, '#f4efdf');
  rect(x, y, wide, high, sky);
  if (figure == 'sun') oval(...at(0.62, 0.72), wide * 0.17, wide * 0.17, '#f6e6a8');
  if (figure == 'peak') {
    poly([at(0, 0.3), at(0.36, 0.8), at(0.72, 0.3)], '#5b7f8c');
    poly([at(0.27, 0.675), at(0.36, 0.8), at(0.45, 0.675)], '#f6f4ec');
    poly([at(0.4, 0.3), at(0.76, 0.62), at(1, 0.34), at(1, 0.3)], '#46687a');
  }
  rect(x, y, wide, high * 0.34, land);
  if (figure == 'ship') {
    poly([at(0.14, 0.44), at(0.9, 0.44), at(0.78, 0.3), at(0.24, 0.3)], '#1f2c38');
    rect(...at(0.3, 0.44), wide * 0.42, high * 0.07, '#f4efdf');
    rect(...at(0.46, 0.51), wide * 0.1, high * 0.1, '#b3392c');
  }
  if (figure == 'train') {
    poly([at(0.2, 0.2), at(0.2, 0.52), at(0.3, 0.6), at(0.7, 0.6), at(0.8, 0.52), at(0.8, 0.2)], '#8e3a30');
    rect(...at(0.28, 0.42), wide * 0.44, high * 0.1, '#20303a');
    for (const u of [0.3, 0.7]) line(...at(0.5 + (u - 0.5) * 0.7, 0.2), ...at(u, 0.14), 0.014, '#d9d4c4');
  }
  rect(x, y, wide, high * 0.13, band);
  rect(
    x + wide * 0.18,
    y + high * 0.045,
    wide * 0.64,
    high * 0.045,
    band == '#f1ead6' ? '#26323a' : '#f4efdf',
  );
}

/**
 * A car of the early 1960s, seen from the front.
 *
 * @param {Object} pen - from createPen
 * @param {number} x - its middle
 * @param {string} colour - of its paint
 */
function drawCarFront({ rect, poly, oval, line, shade }, x, colour) {
  for (const e of [-1, 1]) rect(x + e * 0.58 - 0.1, 0, 0.2, 0.3, '#161718');
  poly(
    [
      [x - 0.5, 0.86],
      [x - 0.4, 1.3],
      [x - 0.3, 1.36],
      [x + 0.3, 1.36],
      [x + 0.4, 1.3],
      [x + 0.5, 0.86],
    ],
    colour,
  );
  poly(
    [
      [x - 0.45, 0.88],
      [x - 0.36, 1.26],
      [x + 0.36, 1.26],
      [x + 0.45, 0.88],
    ],
    '#33444c',
  );
  poly(
    [
      [x - 0.2, 0.88],
      [x - 0.05, 1.26],
      [x + 0.1, 1.26],
      [x - 0.02, 0.88],
    ],
    'rgba(214,228,232,.35)',
  );
  rect(x - 0.76, 0.3, 1.52, 0.5, colour);
  rect(x - 0.68, 0.78, 1.36, 0.1, colour);
  shade(x - 0.76, 0.3, 1.52, 0.5);
  rect(x - 0.7, 0.44, 1.4, 0.2, '#2a2d2f');
  for (let i = 0; i < 5; i++) line(x - 0.68, 0.46 + i * 0.04, x + 0.68, 0.46 + i * 0.04, 0.012, '#c9cccb');
  for (const e of [-1, 1]) {
    oval(x + e * 0.58, 0.55, 0.115, 0.115, '#d5d8d6');
    oval(x + e * 0.58, 0.55, 0.09, 0.09, '#f2f0dd');
    oval(x + e * 0.62, 0.38, 0.06, 0.03, '#d98a34');
  }
  rect(x - 0.8, 0.27, 1.6, 0.075, '#c3c7c6');
  rect(x - 0.8, 0.32, 1.6, 0.02, '#eef0ee');
  rect(x - 0.24, 0.17, 0.48, 0.1, '#f2f0e4');
}

/** How each kind is drawn. */
export const TRAVEL_WINDOWS = {
  // a travel agency: posters side by side, a model of a ship, and timetables
  travel: {
    front(pen) {
      const { rect, poly } = pen;
      [0.04, 0.58, 1.66, 2.2, 2.72].forEach((x, i) =>
        drawPoster(pen, x, 0.03, [0.44, 0.68], TRAVEL_POSTERS[i]),
      );
      for (const x of [1.12, 1.27, 1.42]) {
        rect(x, 0, 0.12, 0.18, x < 1.2 ? '#b3392c' : x < 1.3 ? '#f1ead6' : '#3c6a86');
        rect(x + 0.02, 0.12, 0.08, 0.025, 'rgba(30,34,38,.7)');
      }
      poly(
        [
          [1.1, 0.34],
          [1.58, 0.34],
          [1.52, 0.25],
          [1.16, 0.25],
        ],
        '#1f2c38',
      );
      rect(1.2, 0.34, 0.26, 0.05, '#f4efdf');
      rect(1.29, 0.39, 0.06, 0.07, '#b3392c');
      rect(1.08, 0.22, 0.52, 0.03, '#8b7a5c');
    },
    back(pen) {
      pen.rect(0, 0, 3.2, 1.45, '#d8cfb8');
      [0.2, 0.95, 1.7, 2.45].forEach((x, i) =>
        drawPoster(pen, x, 0.5, [0.52, 0.82], TRAVEL_POSTERS[(i + 2) % 6]),
      );
      pen.rect(0, 0, 3.2, 0.42, '#8a6a45');
    },
  },
  // a car dealer: new cars that face the street
  cars: {
    front(pen) {
      const { rect, text, line } = pen;
      drawCarFront(pen, 0.86, '#c9d6d2');
      drawCarFront(pen, 2.52, '#a8453a');
      line(1.69, 0, 1.69, 0.5, 0.02, '#55595a');
      rect(1.57, 0.5, 0.24, 0.3, '#f6f2e4');
      text('NYHET', 1.69, 0.7, 0.07, '#a3201a');
    },
    back({ rect, along }) {
      rect(0, 0, 3.2, 1.45, '#cfcabb');
      along(1.6, (x) => {
        rect(x - 0.3, 0.55, 0.6, 0.6, '#f1ead6');
        rect(x - 0.24, 0.72, 0.48, 0.18, '#5f93b5');
        rect(x - 0.2, 0.62, 0.4, 0.04, '#26323a');
      });
    },
  },
};
