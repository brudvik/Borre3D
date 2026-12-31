/**
 * @file Letters in stone: the words on the monuments, at the places and in the sizes that the photographs show.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';

/** Dots for each metre of a stone. */
const LETTER_DOTS = 900;

/** The part of the size of a font that a capital letter fills. */
const CAPITAL_SHARE = 0.715;

/**
 * Writes on a stone.
 *
 * @param {Object} build - builder of the monument
 * @param {Object} field - where the words are: `wide` and `high` in metres, and `at`, the X, Y and Z of its middle on
 *   the surface of the stone. `turn` is radians around the vertical axis (without it, it is read from +Z), and `tilt`
 *   radians that it leans backwards. `colour` is that of the letters, `font` their weight, style and family with # for
 *   the size, `frame` the width of a frame around the words in metres, and `dots` how many dots a metre has
 * @param {Array[]} lines - the words, metres from the upper edge to the middle of the line, height of a capital letter,
 *   the width of the line, and metres to the right of the middle
 */
export function writeOnStone(build, field, lines) {
  const { wide, high, at, turn = 0, tilt = 0, colour = '#2c2a28', frame = 0, dots = LETTER_DOTS } = field;
  const { font = '600 # "Arial Narrow",Arial,sans-serif' } = field;
  const map = canvasTexture(Math.round(wide * dots), Math.round(high * dots), (c, width, height) => {
    // nearly nothing in the colour of the letters, so that their edges do not get a dark or a light rim from afar
    c.globalAlpha = 0.004;
    c.fillStyle = colour;
    c.fillRect(0, 0, width, height);
    c.globalAlpha = 1;
    if (frame) {
      c.strokeStyle = colour;
      c.lineWidth = frame * dots;
      c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, width - c.lineWidth, height - c.lineWidth);
    }
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    for (const [words, down, capital, long, aside = 0] of lines) {
      const size = (capital * dots) / CAPITAL_SHARE;
      c.font = font.replace('#', `${size}px`);
      c.save();
      c.translate(width / 2 + aside * dots, (down + capital / 2) * dots);
      if (long) c.scale((long * dots) / c.measureText(words).width, 1);
      c.fillText(words, 0, 0);
      c.restore();
    }
  });
  map.anisotropy = 8;
  const offset = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
  const material = standardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.5, ...offset });
  build.add(new THREE.PlaneGeometry(wide, high), material, ...at, -tilt, turn);
}
