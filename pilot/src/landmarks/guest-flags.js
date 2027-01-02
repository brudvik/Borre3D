/**
 * @file Flags of other countries, as hotels hoisted them for their guests in summer.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';

/** Nordic crosses: the field, the cross, and the cross inside it when there is one. */
const CROSS_FLAGS = {
  denmark: ['#b3202c', '#f2f0ea'],
  sweden: ['#2a5f9e', '#e9c33a'],
  finland: ['#f2f0ea', '#2f5f9f'],
};

/** The cloths that are made, by country. */
const guestCloths = new Map();

/**
 * Draws the stripes and the blue corner with its fifty stars, which came in 1960.
 *
 * @param {CanvasRenderingContext2D} c - 220 by 160
 */
function drawStars(c) {
  for (let i = 0; i < 13; i++) {
    c.fillStyle = i % 2 ? '#f2f0ea' : '#ab2733';
    c.fillRect(0, (i * 160) / 13, 220, 160 / 13 + 1);
  }
  c.fillStyle = '#2b3566';
  c.fillRect(0, 0, 92, (7 * 160) / 13);
  c.fillStyle = '#f2f0ea';
  for (let row = 0; row < 9; row++)
    for (let i = 0; i < (row % 2 ? 5 : 6); i++) {
      c.beginPath();
      c.arc(8 + i * 15 + (row % 2) * 7.5, 8 + row * 8.8, 2.4, 0, Math.PI * 2);
      c.fill();
    }
}

/**
 * Draws the red flag of British ships, with the union flag in the corner.
 *
 * @param {CanvasRenderingContext2D} c - 220 by 160
 */
function drawRedEnsign(c) {
  c.fillStyle = '#b3202c';
  c.fillRect(0, 0, 220, 160);
  c.save();
  c.beginPath();
  c.rect(0, 0, 110, 80);
  c.clip();
  c.fillStyle = '#26346b';
  c.fillRect(0, 0, 110, 80);
  const line = (colour, wide, ...points) => {
    c.strokeStyle = colour;
    c.lineWidth = wide;
    for (const [x1, y1, x2, y2] of points) {
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
  };
  const slanting = [
    [0, 0, 110, 80],
    [0, 80, 110, 0],
  ];
  const upright = [
    [55, 0, 55, 80],
    [0, 40, 110, 40],
  ];
  line('#f2f0ea', 15, ...slanting);
  line('#b3202c', 5, ...slanting);
  line('#f2f0ea', 26, ...upright);
  line('#b3202c', 15, ...upright);
  c.restore();
}

/**
 * The cloth of a flag, for addFlag.
 *
 * @param {string} country - `denmark`, `sweden`, `finland`, `america` or `britain`
 */
export function guestFlag(country) {
  if (!guestCloths.has(country)) {
    const map = canvasTexture(220, 160, (c) => {
      if (country == 'america') return drawStars(c);
      if (country == 'britain') return drawRedEnsign(c);
      const [field, cross] = CROSS_FLAGS[country];
      c.fillStyle = field;
      c.fillRect(0, 0, 220, 160);
      c.fillStyle = cross;
      c.fillRect(64, 0, 30, 160);
      c.fillRect(0, 65, 220, 30);
    });
    guestCloths.set(country, standardMaterial({ side: 2, map }));
  }
  return guestCloths.get(country);
}
