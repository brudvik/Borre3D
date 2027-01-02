/**
 * @file A pen that draws goods for the shop windows in metres: x to the right, and y up from the shelf they stand on.
 */
import { createRandom } from '../core/random.js';

/** How wide a picture of goods is before it repeats, and how high a row is, in metres. */
export const GOODS_ROW = { wide: 3.2, high: 1.5 };

/** Muted colours of parcels, tins and cloth around 1960. */
export const DYES = ['#a8372e', '#d6b24c', '#3c6a86', '#e4dcc8', '#5c7a48', '#c46f3a', '#7a4a66', '#2f3d52'];

/**
 * Starts a pen for one row of goods.
 *
 * @param {CanvasRenderingContext2D} c - the picture
 * @param {number[]} area - left, top, width and height of the row in pixels
 * @param {number} seed - of the random numbers
 */
export function createPen(c, [left, top, width, height], seed) {
  const random = createRandom(seed);
  const [sx, sy] = [width / GOODS_ROW.wide, height / GOODS_ROW.high];
  const px = (x) => left + x * sx;
  const py = (y) => top + height - y * sy;
  /** One of the colours, by chance. */
  const pick = (list) => list[Math.floor(random() * list.length)];
  const rect = (x, y, w, h, colour) => {
    c.fillStyle = colour;
    c.fillRect(px(x), py(y + h), w * sx, h * sy);
  };
  const poly = (points, colour) => {
    c.fillStyle = colour;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(px(x), py(y));
    c.fill();
  };
  const oval = (x, y, rx, ry, colour) => {
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(px(x), py(y), rx * sx, ry * sy, 0, 0, Math.PI * 2);
    c.fill();
  };
  const line = (x, y, u, v, thick, colour) => {
    c.strokeStyle = colour;
    c.lineWidth = Math.max(1, thick * sx);
    c.beginPath();
    c.moveTo(px(x), py(y));
    c.lineTo(px(u), py(v));
    c.stroke();
  };
  /** A round shade across something that stands in a box, so that it looks like a body. */
  const shade = (x, y, w, h) => {
    const light = c.createLinearGradient(px(x), 0, px(x + w), 0);
    light.addColorStop(0, 'rgba(0,0,0,.28)');
    light.addColorStop(0.3, 'rgba(255,255,255,.22)');
    light.addColorStop(0.6, 'rgba(0,0,0,0)');
    light.addColorStop(1, 'rgba(0,0,0,.42)');
    c.fillStyle = light;
    c.fillRect(px(x), py(y + h), w * sx, h * sy);
  };
  const text = (words, x, y, size, colour, font = '700 {}px Arial,sans-serif') => {
    c.fillStyle = colour;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = font.replace('{}', Math.round(size * sy));
    c.fillText(words, px(x), py(y));
  };
  /** A tin with a label around it. */
  const tin = (x, y, w, h, colour) => {
    rect(x, y, w, h, '#b9b9b2');
    rect(x, y + h * 0.1, w, h * 0.8, colour);
    rect(x, y + h * 0.38, w, h * 0.26, 'rgba(244,236,214,.85)');
    shade(x, y, w, h);
  };
  /** A parcel or a box with a field for its name. */
  const parcel = (x, y, w, h, colour) => {
    rect(x, y, w, h, colour);
    rect(x + w * 0.12, y + h * 0.52, w * 0.76, h * 0.26, 'rgba(244,236,214,.8)');
    rect(x + w * 0.2, y + h * 0.6, w * 0.6, h * 0.06, 'rgba(40,34,30,.55)');
    rect(x + w * 0.86, y, w * 0.14, h, 'rgba(0,0,0,.25)');
  };
  /** A bottle with a cap and a label. */
  const bottle = (x, y, w, h, glass, label = '#eee3c6') => {
    rect(x, y, w, h * 0.62, glass);
    poly(
      [
        [x, y + h * 0.62],
        [x + w, y + h * 0.62],
        [x + w * 0.66, y + h * 0.78],
        [x + w * 0.34, y + h * 0.78],
      ],
      glass,
    );
    rect(x + w * 0.34, y + h * 0.78, w * 0.32, h * 0.18, glass);
    rect(x + w * 0.3, y + h * 0.94, w * 0.4, h * 0.06, '#b9913c');
    rect(x, y + h * 0.18, w, h * 0.28, label);
    shade(x, y, w, h * 0.62);
  };
  /** A white card with a price. */
  const tag = (x, y, price, size = 0.075) => {
    rect(x - size * 1.1, y, size * 2.2, size * 1.15, '#f6f2e4');
    text(price, x, y + size * 0.55, size * 0.95, '#a3201a');
  };
  /** A shelf across the whole row. */
  const shelf = (y, colour = '#8b7a5c') => {
    rect(0, y - 0.025, GOODS_ROW.wide, 0.025, colour);
    rect(0, y - 0.035, GOODS_ROW.wide, 0.01, 'rgba(0,0,0,.35)');
  };
  /** Calls a function for each place along the row, with a little disorder. */
  const along = (step, draw, from = step / 2) => {
    for (let x = from, i = 0; x < GOODS_ROW.wide - step * 0.4; x += step, i++)
      draw(x + (random() - 0.5) * step * 0.12, i);
  };
  const shapes = { rect, poly, oval, line, shade, text };
  return { ...shapes, tin, parcel, bottle, tag, shelf, along, pick, random };
}
