/**
 * @file Letters written with a broad pen, as in the name of a newspaper. No font on the computer of the visitor has
 * them, so every letter is a few strokes here, and the pen makes them thick and thin.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';

/** Half the edge of the pen, held at 42 degrees, when a small letter is 1 high. */
const NIB = [0.1, 0.09];

/** The strokes of each letter, on a line at 0 with small letters up to 1, and how wide the letter is. */
const STROKES = {
  G: [
    1.75,
    [
      [1.42, 1.36],
      [1.12, 1.62],
      [0.62, 1.62],
      [0.2, 1.28],
      [0.1, 0.72],
      [0.26, 0.2],
      [0.68, -0.08],
      [1.12, 0.02],
      [1.44, 0.3],
    ],
    [
      [1.44, 0.3],
      [1.44, 0.82],
      [1.24, 1],
      [1.02, 0.84],
    ],
    [
      [0.66, 1.5],
      [0.58, 1],
      [0.62, 0.3],
      [0.78, 0.14],
    ],
    [
      [0.92, 1.44],
      [0.9, 0.36],
    ],
    [
      [-0.06, 1.5],
      [0.1, 1.72],
      [0.34, 1.6],
    ],
  ],
  j: [
    0.42,
    [
      [0.08, 0.9],
      [0.2, 1],
      [0.2, -0.22],
      [-0.02, -0.46],
    ],
    [
      [0.14, 1.3],
      [0.26, 1.42],
    ],
  ],
  e: [
    0.7,
    [
      [0.34, 1],
      [0.14, 0.84],
      [0.14, 0.18],
      [0.32, 0.02],
      [0.56, 0.18],
    ],
    [
      [0.34, 1],
      [0.52, 0.82],
      [0.5, 0.66],
      [0.16, 0.46],
    ],
  ],
  n: [
    0.82,
    [
      [0.02, 0.86],
      [0.14, 0.98],
      [0.14, 0.12],
      [0.24, 0.02],
    ],
    [
      [0.16, 0.8],
      [0.42, 1],
      [0.56, 0.86],
      [0.56, 0.12],
      [0.68, 0.02],
    ],
  ],
  g: [
    0.76,
    [
      [0.34, 1],
      [0.14, 0.84],
      [0.14, 0.22],
      [0.32, 0.06],
      [0.54, 0.22],
    ],
    [
      [0.34, 1],
      [0.54, 0.86],
      [0.54, -0.2],
      [0.34, -0.44],
      [0.08, -0.3],
    ],
  ],
  a: [
    0.76,
    [
      [0.08, 0.84],
      [0.3, 1],
      [0.52, 0.84],
      [0.52, 0.12],
      [0.64, 0.02],
    ],
    [
      [0.52, 0.6],
      [0.18, 0.44],
      [0.14, 0.16],
      [0.3, 0.02],
      [0.5, 0.18],
    ],
  ],
  r: [
    0.6,
    [
      [0.02, 0.86],
      [0.14, 0.98],
      [0.14, 0.12],
      [0.26, 0.02],
    ],
    [
      [0.18, 0.82],
      [0.36, 1],
      [0.5, 0.86],
    ],
  ],
};

/** Room between two letters, when a small letter is 1 high. */
const GAP = 0.3;

/**
 * Writes a word on a canvas.
 *
 * @param {CanvasRenderingContext2D} c - the canvas
 * @param {string} word - the letters, which must be in STROKES
 * @param {number[]} place - left end, the line the letters stand on, and pixels for the height of a small letter
 */
export function writeBlackletter(c, word, [left, line, size]) {
  let at = 0;
  for (const letter of word) {
    const [wide, ...strokes] = STROKES[letter];
    for (const stroke of strokes)
      for (let i = 1; i < stroke.length; i++) {
        const corners = [stroke[i - 1], stroke[i]].flatMap(([x, y]) =>
          [-1, 1].map((e) => [left + (at + x + e * NIB[0]) * size, line - (y + e * NIB[1]) * size]),
        );
        c.beginPath();
        for (const n of [0, 1, 3, 2]) c.lineTo(...corners[n]);
        c.closePath();
        c.fill();
        c.stroke();
      }
    at += wide + GAP;
  }
}

/**
 * How wide a word is, when a small letter is 1 high.
 *
 * @param {string} word - the letters
 */
export const blackletterWidth = (word) =>
  [...word].reduce((sum, letter) => sum + STROKES[letter][0] + GAP, 0);

/**
 * Loose letters on a wall. They stand out from it, so the word is drawn several times, one in front of the other.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} word - the letters
 * @param {number[]} place - middle along X, the line the letters stand on, and where the wall is across the house
 * @param {number} size - height of a small letter in metres
 * @param {string[]} colours - of the side of the letters, and of the front
 */
export function hangBlackletter(build, word, [X, line, Z], size, [side, front]) {
  const wide = blackletterWidth(word);
  const pixels = Math.floor(2000 / wide);
  const [w, h] = [Math.ceil(wide * pixels), Math.ceil(2.6 * pixels)];
  const [side1, front1] = [side, front].map((colour) => {
    const map = canvasTexture(w, h, (c) => {
      c.fillStyle = c.strokeStyle = colour;
      c.lineWidth = 2;
      writeBlackletter(c, word, [pixels * 0.2, h - 0.65 * pixels, pixels]);
    });
    return standardMaterial({ map, transparent: true, alphaTest: 0.4, side: 2, roughness: 0.6 });
  });
  for (const [i, material] of [side1, side1, side1, front1].entries())
    build.add(
      new THREE.PlaneGeometry(wide * size, 2.6 * size),
      material,
      X,
      line + (1.3 - 0.65) * size,
      Z + 0.03 + i * 0.014,
    );
}
