/**
 * @file The case with three posters by the doors of Horten kino.
 *
 * Gjengangeren of 15 May 1964 tells what the cinema showed at Whitsun and in the week after: «Leoparden» at the last
 * performance on Monday 18 May, and «Scaramouche» on Tuesday and Wednesday. «Spartacus» came on 11 June. Its poster is
 * the American one of 1960 by Reynold Brown, which is in the public domain. The other two are drawn for the model.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { POSTER, drawLeopard, drawScaramouche } from './film-poster-art.js';

/** The size of the picture of the case in pixels. The case is 2.36 metres wide and 1.9 high. */
const POSTER_CASE = [1180, 950];

/** What the three strips of paper over the posters say. */
const POSTER_HEADINGS = ['I KVELD', 'NESTE FILM', 'KOMMER'];

/** Where the posters hang in the case: the left edge of the first, their distance, the upper edge and the width. */
const POSTER_ROW = { left: 22, apart: 384, top: 128, wide: 368 };

/**
 * Draws in the place of one poster, in the units of film-poster-art.js.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the case
 * @param {number} number - 0 to 2 from the left
 * @param {function(CanvasRenderingContext2D): void} draw - draws the poster
 */
function pinUp(c, number, draw) {
  const [wide, high] = POSTER;
  const scale = POSTER_ROW.wide / wide;
  c.save();
  c.translate(POSTER_ROW.left + number * POSTER_ROW.apart, POSTER_ROW.top);
  c.scale(scale, scale);
  c.beginPath();
  c.rect(0, 0, wide, high);
  c.clip();
  draw(c);
  c.restore();
}

/**
 * Everything in the case but the poster that is a picture.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the case
 */
function drawCase(c) {
  const [wide, high] = POSTER_CASE;
  c.fillStyle = '#211d1a';
  c.fillRect(0, 0, wide, high);
  c.textAlign = 'center';
  for (const [i, heading] of POSTER_HEADINGS.entries()) {
    const middle = POSTER_ROW.left + i * POSTER_ROW.apart + POSTER_ROW.wide / 2;
    c.fillStyle = '#f1ead6';
    c.fillRect(middle - POSTER_ROW.wide / 2, 24, POSTER_ROW.wide, 86);
    c.fillStyle = '#a3262c';
    c.font = '900 62px Arial,sans-serif';
    c.fillText(heading, middle, 89, POSTER_ROW.wide - 30);
  }
  // the other films of the day, and the price from the advertisement of 19 May
  c.fillStyle = '#f1ead6';
  c.fillRect(POSTER_ROW.left, 704, wide - 2 * POSTER_ROW.left, 222);
  for (const [words, foot, font, colour] of [
    ['I DAG VISES OGSÅ', 756, '900 40px Arial,sans-serif', '#a3262c'],
    ['«Marianne på sykehus» · «Min umulige datter»', 818, '700 48px Georgia,serif', '#2a2522'],
    ['Billettpris siste forestilling kr. 5,–', 890, '700 42px Arial,sans-serif', '#2a2522'],
  ]) {
    c.font = font;
    c.fillStyle = colour;
    c.fillText(words, wide / 2, foot, wide - 90);
  }
  pinUp(c, 0, drawLeopard);
  pinUp(c, 1, drawScaramouche);
}

/** The three posters behind glass, as one picture. */
export function posterCase() {
  const map = canvasTexture(...POSTER_CASE, drawCase);
  const poster = new Image();
  poster.onload = () => {
    pinUp(map.image.getContext('2d'), 2, (c) => c.drawImage(poster, 0, 0, ...POSTER));
    map.needsUpdate = true;
  };
  poster.src = DATA.images.spartacus;
  map.anisotropy = 8;
  return standardMaterial({ map, roughness: 0.5 });
}
