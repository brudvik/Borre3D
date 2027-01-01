/**
 * @file One simple house out in the landscape: walls, roof, windows and chimney as coloured polygons.
 */

import { drawSimpleHipRoof } from './simple-hip-roof.js';

/** Wall colours of barns and sheds, when nothing else is known. */
const BARN_WALLS = ['#5f302c', '#66332f', '#5f4034'];

/** Wall colours of houses, when nothing else is known. */
const HOUSE_WALLS = ['#cfcdc4', '#cbc8bc', '#c9b98c', '#d2d0c8', '#c6c1ae', '#66332f', '#cfcdc4'];

/** Windows with a lamp behind; `kind` is not a surface, and `lamp` makes them glow in the evening. */
const LIT_PANE = { colour: '#4a4238', kind: 0, lamp: true };

/** Dark glass. */
const PANE = '#2f363b';

/** White window frames. */
const FRAME = '#dedcd2';

/** Surfaces that people come close to; the numbers are those of `photoSurface`. */
const SURFACE = { upright: 1, cladding: 2, tiles: 3, stone: 4, plaster: 5 };

/** How far the roof reaches outside the walls, in metres. */
const OVERHANG = 0.4;

/**
 * Colour of a roof, from how light it is in the aerial photo of 1964.
 *
 * @param {number} brightness - 0 to 255
 * @param {number} seed - number that belongs to the house
 */
function roofColour(brightness, seed) {
  if (brightness > 150) return ['#8d8b84', '#7d5042'][seed % 2];
  return brightness > 115 ? ['#7d5042', '#6d534a'][seed % 2] : '#6b6762';
}

/**
 * Measures and colours of a house. What the data does not tell is assumed from its size.
 *
 * @param {Array} house - x, y, angle, length, width, roof brightness, and perhaps height, wall colour and roof
 *   colour; the roof may also be `flat`. Then `house` when it is large but no barn, or `hip` when it also has a hipped
 *   roof, and last the height of the eaves
 */
export function describeHouse([x, y, , length, width, brightness, top, wall, roof, use, low]) {
  const seed = [...String(x * 7 + y)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) | 0, 3) >>> 0;
  const area = length * width;
  const isFlat = roof == 'flat';
  const isOutbuilding = area < 62;
  const isBarn = !isFlat && !use && area > (top ? 260 : 190);
  let eaves = isBarn ? 4.8 : isOutbuilding ? 2.4 : seed % 3 ? 3.4 : 5.2;
  let ridge = eaves + (width / 2) * (isBarn ? 0.85 : 0.72);
  if (top) {
    ridge = top;
    eaves = low ?? (isFlat ? top : Math.max(2.2, top - (width / 2) * 0.78));
  }
  const plain = isBarn || (isOutbuilding && seed % 2) ? BARN_WALLS[seed % 3] : HOUSE_WALLS[seed % 7];
  return {
    isBarn,
    isOutbuilding,
    isFlat,
    isHip: use == 'hip',
    eaves,
    ridge,
    wall: wall ?? plain,
    roof: isFlat ? '#8b8a85' : (roof ?? roofColour(brightness, seed)),
  };
}

/**
 * Draws the windows on the long walls and the gables, one or two storeys high.
 *
 * @param {Object} house - from describeHouse
 * @param {number} length - length in metres
 * @param {number} width - width in metres
 * @param {function(string, ...number[][]): void} polygon - draws one polygon
 * @param {function(number, number, number): number[]} at - a point: along, across and up
 * @param {boolean} isNear - whether people can walk there, so that the windows need frames
 */
function drawWindows({ isBarn, isOutbuilding, isFlat, isHip, eaves }, length, width, polygon, at, isNear) {
  const isHome = !isBarn && !isOutbuilding && !isFlat;
  const pane = (place, Y, w, h, e) => {
    if (isNear && !isBarn)
      polygon(
        FRAME,
        place(-w - 0.09, Y - 0.09, e * 0.03),
        place(w + 0.09, Y - 0.09, e * 0.03),
        place(w + 0.09, Y + h + 0.09, e * 0.03),
        place(-w - 0.09, Y + h + 0.09, e * 0.03),
      );
    // about two windows in five have a lamp behind, and which ones only depends on the place
    const [px, , pz] = place(0, Y, 0);
    const isLit = isHome && Math.abs(Math.sin(px * 12.9898 + pz * 78.233 + Y * 3) * 43758.5) % 1 < 0.4;
    const colour = isBarn ? '#d8d3c4' : isLit ? LIT_PANE : PANE;
    for (const [a, b] of isNear && !isBarn
      ? [
          [-w, -0.03],
          [0.03, w],
        ]
      : [[-w, w]])
      polygon(
        colour,
        ...[a, b].map((u) => place(u, Y, e * 0.05)),
        ...[b, a].map((u) => place(u, Y + h, e * 0.05)),
      );
  };
  const count = Math.max(2, Math.round(length / (isBarn ? 6 : 3.2)));
  const storeys = eaves > 5 && !isBarn ? [1, 3.7] : [1];
  for (const e of [-1, 1]) {
    for (const Y of storeys)
      for (let i = 0; i < count; i++) {
        const u = -length / 2 + ((i + 0.5) * length) / count;
        pane(
          (a, h, out) => at(u + a, (e * width) / 2 + out, h),
          Y,
          isBarn ? 0.4 : 0.55,
          isBarn ? 0.9 : 1.2,
          e,
        );
      }
    if (isBarn || isOutbuilding || isFlat) continue;
    const gables = !isHip && eaves + 1.4 < eaves + (width / 2) * 0.78 ? [[0, eaves]] : [];
    for (const [v, Y] of [[-width / 4, 1], [width / 4, 1], ...gables])
      pane((a, h, out) => at((e * length) / 2 + out, v + a, h), Y, 0.5, 1.2, e);
  }
}

/**
 * Draws a door with a step on the long side towards the south or the east.
 *
 * @param {number} length - length in metres
 * @param {number} width - width in metres
 * @param {function(string, ...number[][]): void} polygon - draws one polygon
 * @param {function(number, number, number): number[]} at - a point: along, across and up
 */
function drawDoor(length, width, polygon, at) {
  const [d, u] = [-width / 2 - 0.06, -length * 0.06];
  polygon(FRAME, at(u - 0.6, d, 0), at(u + 0.6, d, 0), at(u + 0.6, d, 2.2), at(u - 0.6, d, 2.2));
  polygon(
    '#5b4a36',
    ...[-0.45, 0.45].map((a) => at(u + a, d - 0.02, 0)),
    at(u + 0.45, d - 0.02, 2.05),
    at(u - 0.45, d - 0.02, 2.05),
  );
}

/**
 * Draws the boards under the edge of one side of the roof: along the eaves, and up both gables.
 *
 * @param {number} side - -1 or 1
 * @param {number} l - half the length of the roof
 * @param {number} w - half the width of the roof
 * @param {number} low - height of the eaves
 * @param {number} high - height of the ridge
 * @param {function(string, ...number[][]): void} polygon - draws one polygon
 * @param {function(number, number, number): number[]} at - a point: along, across and up
 */
function drawBargeboards(side, l, w, low, high, polygon, at) {
  const [b, deep] = [side * w, 0.2];
  polygon(FRAME, at(-l, b, low - deep), at(l, b, low - deep), at(l, b, low), at(-l, b, low));
  for (const a of [-l, l])
    polygon(FRAME, at(a, b, low - deep), at(a, 0, high - deep), at(a, 0, high), at(a, b, low));
}

/**
 * Draws one house.
 *
 * @param {Array} data - as in describeHouse
 * @param {number} ground - height of the ground in metres
 * @param {function((string|Object), ...number[][]): void} polygon - draws one polygon, in a colour or as
 *   `{ colour, kind }` with a surface
 * @param {boolean} isNear - whether people can walk there
 * @param {number} foot - how far below `ground` the walls must reach, as a negative height
 */
export function drawHouse(data, ground, polygon, isNear, foot) {
  const [x, y, angle, length, width] = data;
  const house = describeHouse(data);
  const { isBarn, isOutbuilding, isFlat, isHip, eaves, ridge, wall, roof } = house;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const covered = (colour, kind) => (isNear ? { colour, kind } : colour);
  const boards = isBarn || isOutbuilding ? SURFACE.upright : SURFACE.cladding;
  const outside = covered(wall, isFlat || (length > 32 && !isBarn) ? SURFACE.plaster : boards);
  const at = (a, b, h) => [x + cos * a - sin * b, ground + h, -(y + sin * a + cos * b)];
  const [l, w] = [length / 2, width / 2];
  for (const e of [-1, 1]) {
    polygon(outside, at(-l, e * w, foot), at(l, e * w, foot), at(l, e * w, eaves), at(-l, e * w, eaves));
    polygon(
      outside,
      at(e * l, -w, foot),
      at(e * l, w, foot),
      at(e * l, w, eaves),
      at(e * l, 0, isHip ? eaves : ridge),
      at(e * l, -w, eaves),
    );
    if (isNear)
      polygon(
        covered('#77746c', SURFACE.stone),
        at(-l, e * (w + 0.04), foot),
        at(l, e * (w + 0.04), foot),
        at(l, e * (w + 0.04), 0.3),
        at(-l, e * (w + 0.04), 0.3),
      );
    if (isNear)
      polygon(
        covered('#77746c', SURFACE.stone),
        at(e * (l + 0.04), -w, foot),
        at(e * (l + 0.04), w, foot),
        at(e * (l + 0.04), w, 0.3),
        at(e * (l + 0.04), -w, 0.3),
      );
  }
  drawWindows(house, length, width, polygon, at, isNear);
  if (isNear && !isBarn && !isOutbuilding) drawDoor(length, width, polygon, at);
  const o = OVERHANG;
  if (isFlat) {
    polygon(
      roof,
      at(-l - o, -w - o, ridge),
      at(l + o, -w - o, ridge),
      at(l + o, w + o, ridge),
      at(-l - o, w + o, ridge),
    );
    for (const e of [-1, 1]) {
      const [a, b] = [e * (l + o), e * (w + o)];
      polygon(
        FRAME,
        at(-l - o, b, ridge - 0.35),
        at(l + o, b, ridge - 0.35),
        at(l + o, b, ridge),
        at(-l - o, b, ridge),
      );
      polygon(
        FRAME,
        at(a, -w - o, ridge - 0.35),
        at(a, w + o, ridge - 0.35),
        at(a, w + o, ridge),
        at(a, -w - o, ridge),
      );
    }
    return;
  }
  if (isHip) drawSimpleHipRoof([l, w], eaves, ridge, covered(roof, SURFACE.tiles), FRAME, polygon, at);
  const slope = (ridge - eaves) / w;
  for (const e of isHip ? [] : [-1, 1]) {
    const edge = eaves - o * slope + 0.1;
    if (isNear) drawBargeboards(e, l + o, w + o, edge, ridge + 0.1, polygon, at);
    polygon(
      covered(roof, SURFACE.tiles),
      at(-l - o, e * (w + o), edge),
      at(l + o, e * (w + o), edge),
      at(l + o, 0, ridge + 0.1),
      at(-l - o, 0, ridge + 0.1),
    );
  }
  if (isBarn || isOutbuilding) return;
  const corners = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([a, b]) => [length * 0.12 + a * 0.3, b * 0.3]);
  corners.forEach(([a, b], i) => {
    const [c, d] = corners[(i + 1) % 4];
    polygon(
      '#6e463b',
      at(a, b, ridge - 0.4),
      at(c, d, ridge - 0.4),
      at(c, d, ridge + 0.9),
      at(a, b, ridge + 0.9),
    );
  });
}
