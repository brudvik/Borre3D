/**
 * @file Bookcases with rows of books, for the library at Semb. Which books stood there is not known.
 */
import { indoorPaint, indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { standHere } from '../indoors/furniture.js';

/** Colours of the backs of the books: hue, saturation and light. */
const BOOK_BACKS = [
  [4, 42, 26],
  [140, 18, 24],
  [32, 42, 33],
  [214, 24, 25],
  [44, 28, 48],
  [350, 26, 22],
  [28, 30, 20],
];

/** Pictures of a row of books. They are shared by all shelves. */
let bookRows;

/**
 * Draws a row of books in half leather, with lines of gold.
 *
 * @param {number} seed - tells the rows from each other
 */
function drawBookRow(seed) {
  return canvasTexture(512, 160, (c, w, h) => {
    const random = createRandom(1908 + seed);
    c.fillStyle = '#120d0a';
    c.fillRect(0, 0, w, h);
    let x = 2;
    while (x < w - 8) {
      // now and then a work of several volumes
      const volumes = random() < 0.4 ? 3 + Math.floor(random() * 6) : 1;
      const [hue, saturation, light] = BOOK_BACKS[Math.floor(random() * BOOK_BACKS.length)];
      const [wide, tall] = [9 + random() * 11, h * (0.68 + random() * 0.27)];
      for (let i = 0; i < volumes && x + wide < w - 2; i++) {
        c.fillStyle = `hsl(${hue}, ${saturation}%, ${light + random() * 5}%)`;
        c.fillRect(x, h - tall, wide - 1, tall);
        c.fillStyle = 'rgba(255, 240, 200, .1)';
        c.fillRect(x + wide * 0.3, h - tall, wide * 0.25, tall);
        c.fillStyle = 'rgba(214, 178, 96, .75)';
        for (const at of [0.08, 0.3, 0.88]) c.fillRect(x + 1, h - tall * (1 - at), wide - 3, 1.5);
        c.fillRect(x + wide * 0.25, h - tall * 0.8, wide * 0.4, 4);
        x += wide;
      }
      if (random() < 0.12) x += 12 + random() * 18;
    }
  });
}

/**
 * A bookcase of dark wood, full of books.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians: where the books look
 * @param {number[]} size - width and height in metres
 */
export function placeBookcase(house, X, Z, turn, [width, height]) {
  bookRows ??= [0, 1, 2, 3].map(drawBookRow);
  const wood = indoorPaint(house.name, '#5b3222', { roughness: 0.4 });
  const { box, add, block } = standHere(house, X, Z, turn);
  const [deep, foot] = [0.32, 0.12];
  const columns = Math.round(width / 0.95);
  const rows = Math.round((height - foot - 0.1) / 0.36);
  const [wide, tall] = [width / columns, (height - foot - 0.1) / rows];
  box(width, height, 0.03, wood, 0, 0, 0.015);
  box(width, foot, deep, wood, 0, 0, deep / 2);
  box(width + 0.08, 0.08, deep + 0.05, wood, 0, height - 0.06, deep / 2);
  for (let i = 0; i <= columns; i++) box(0.035, height, deep, wood, i * wide - width / 2, 0, deep / 2);
  for (let row = 0; row <= rows; row++) box(width, 0.025, deep, wood, 0, foot + row * tall - 0.012, deep / 2);
  for (let i = 0; i < columns; i++)
    for (let row = 0; row < rows; row++) {
      const books = new THREE.PlaneGeometry(wide - 0.035, tall - 0.025);
      const map = bookRows[(i * 3 + row * 5 + Math.round(width * 10)) % bookRows.length];
      const u = (i + 0.5) * wide - width / 2;
      add(books, indoorPicture(house.name, map), u, foot + (row + 0.5) * tall, deep - 0.06);
    }
  block(width / 2 + 0.1, deep / 2 + 0.15, 0, deep / 2);
}
