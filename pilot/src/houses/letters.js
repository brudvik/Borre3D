/**
 * @file Loose letters of metal or neon on the walls and roofs of shops, without a board behind them.
 */
import { paint, canvasTexture, standardMaterial } from '../core/materials.js';

/** How high the picture of the letters is, in pixels. */
const LETTER_HIGH = 128;

/** The kinds of letters: hand-written like the neon signs of the time, plain, and with serifs. */
const FONTS = {
  script: "italic 700 104px 'Brush Script MT','Segoe Script','Snell Roundhand',cursive",
  plain: '700 104px Arial,sans-serif',
  serif: '600 100px Georgia,serif',
};

/** Materials by text, colour, font and shape. */
const made = new Map();

/**
 * The material of a word, clear between the letters. The word fills the whole width.
 *
 * @param {string} text - the word
 * @param {string} colour - colour of the letters
 * @param {string} font - `script`, `plain` or `serif`
 * @param {number} shape - width divided by height
 */
function wordMaterial(text, colour, font, shape) {
  const wide = Math.max(64, Math.min(2048, Math.round(LETTER_HIGH * shape)));
  const key = [text, colour, font, wide].join('|');
  if (!made.has(key)) {
    const map = canvasTexture(wide, LETTER_HIGH, (c) => {
      c.font = FONTS[font];
      c.fillStyle = colour;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const stretch = (wide * 0.97) / c.measureText(text).width;
      c.setTransform(stretch, 0, 0, 1, wide / 2, LETTER_HIGH * 0.53);
      // a dark edge, since the letters stand out from the wall and cast a shadow
      c.strokeStyle = 'rgba(38,36,34,.9)';
      c.lineWidth = 8;
      c.lineJoin = 'round';
      c.strokeText(text, 1, 1);
      c.fillText(text, 0, 0);
    });
    made.set(key, standardMaterial({ map, transparent: true, alphaTest: 0.4, side: 2, roughness: 0.95 }));
  }
  return made.get(key);
}

/**
 * Letters on a wall.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} word - text, from, to, the height of its lower edge, how high it is, colour and font
 * @param {number} [out] - metres in front of the wall
 */
export function hangLetters(
  { house, point, turn },
  [text, from, to, low, high, colour, font = 'plain'],
  out = 0.16,
) {
  const [X, Y, Z] = point((from + to) / 2, low + high / 2, out);
  const material = wordMaterial(text, colour, font, (to - from) / high);
  house.build.add(new THREE.PlaneGeometry(to - from, high), material, X, Y, Z, 0, turn, 0);
}

/**
 * Letters on a frame of steel on the roof, which can be read from the street.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} word - text, from, to, metres above the walls, height, colour, font, and metres in from the wall
 */
export function raiseRoofLetters(board, [text, from, to, above, high, colour, font, back = 0.8]) {
  const low = board.house.eaves + above;
  const steel = paint('#4a4f50', { roughness: 0.6 });
  hangLetters(board, [text, from, to, low, high, colour, font], -back);
  const count = Math.max(2, Math.round((to - from) / 2.2));
  for (let i = 0; i <= count; i++) {
    const at = from + ((to - from) * i) / count;
    board.box(at - 0.025, at + 0.025, low - above, low + high * 0.7, 0.05, steel, -back - 0.08);
  }
  for (const Y of [low + high * 0.2, low + high * 0.65])
    board.box(from, to, Y, Y + 0.04, 0.04, steel, -back - 0.06);
}
