/**
 * @file Pictures of a newspaper and of what it is made of: the front page, the type of a page, and a case with letters.
 *
 * The name and the seven columns are as in Gjengangeren in the 1960s. The text itself is only grey lines.
 */
import { canvasTexture } from '../core/materials.js';
import { SHOWN_DAY } from '../core/period.js';
import { createRandom } from '../core/random.js';
import { blackletterWidth, writeBlackletter } from './blackletter.js';

/** Names for the date of the paper. */
const WEEKDAYS = ['Søndag', 'Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag'];

/** Names for the date of the paper. */
const PAPER_MONTHS = [
  ...['januar', 'februar', 'mars', 'april', 'mai', 'juni'],
  ...['juli', 'august', 'september', 'oktober', 'november', 'desember'],
];

/** Pictures that are drawn already. */
const drawnPages = {};

/**
 * Draws a picture the first time it is needed.
 *
 * @param {string} name - name of the picture
 * @param {number[]} size - width and height in pixels
 * @param {function(CanvasRenderingContext2D, number, number)} draw - draws it
 */
function pageOnce(name, size, draw) {
  return (drawnPages[name] ??= canvasTexture(...size, draw));
}

/** The date of the paper, as it was written: weekday, day, month and year. */
function paperDate() {
  const [year, month, day] = (SHOWN_DAY ?? '').split('-').map(Number);
  if (!year) return '';
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday} ${day}. ${PAPER_MONTHS[month - 1]} ${year}`;
}

/**
 * Columns of text as grey lines, with some headings and pictures between them.
 *
 * @param {CanvasRenderingContext2D} c - the canvas
 * @param {number[]} area - left, upper edge, width and height in pixels
 * @param {number} columns - how many
 * @param {string[]} inks - of the lines, of the headings and of the pictures
 * @param {number} seed - number that belongs to the page
 */
function fillColumns(c, [left, top, wide, high], columns, [ink, heading, picture], seed) {
  const chance = createRandom(seed);
  const step = wide / columns;
  for (let i = 0; i < columns; i++) {
    const x = left + i * step + 3;
    for (let y = top; y < top + high;) {
      const kind = chance();
      if (kind < 0.05) {
        c.fillStyle = picture;
        const tall = Math.min(top + high - y, 34 + chance() * 30);
        c.fillRect(x, y, step - 7, tall);
        y += tall + 5;
      } else if (kind < 0.13) {
        c.fillStyle = heading;
        for (let k = 0; k < 2; k++) c.fillRect(x, y + k * 9, (step - 7) * (0.6 + chance() * 0.4), 6);
        y += 22;
      } else {
        c.fillStyle = ink;
        c.fillRect(x, y, (step - 7) * (chance() < 0.15 ? 0.55 : 1), 1.5);
        y += 3.6;
      }
    }
  }
}

/** The front page of the day. */
export function frontPage() {
  return pageOnce('front', [512, 720], (c, w, h) => {
    c.fillStyle = '#e4dfcf';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#1f1d1b';
    c.lineWidth = 1.4;
    const size = 380 / blackletterWidth('Gjengangeren');
    writeBlackletter(c, 'Gjengangeren', [70, 70, size]);
    c.fillRect(18, 92, w - 36, 2);
    c.fillRect(18, 112, w - 36, 1);
    c.font = '13px Georgia,serif';
    c.textAlign = 'center';
    c.fillText(paperDate(), w / 2, 107);
    c.fillStyle = '#26231f';
    c.fillRect(22, 122, 300, 17);
    c.fillRect(22, 145, 220, 12);
    c.fillStyle = '#77736a';
    c.fillRect(260, 166, 226, 142);
    c.fillStyle = '#a5a094';
    c.fillRect(260, 166, 226, 58);
    fillColumns(c, [18, 166, 238, 142], 3, ['#8b867b', '#3b3833', '#77736a'], 3);
    fillColumns(c, [18, 318, w - 36, h - 336], 7, ['#8b867b', '#2f2c28', '#77736a'], 11);
  });
}

/** Type and blocks of a page as it lies on the table, with an iron frame around it. */
export function typeForm() {
  return pageOnce('type', [420, 600], (c, w, h) => {
    c.fillStyle = '#4b4d4f';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#8b8e90';
    c.fillRect(26, 26, w - 52, h - 52);
    fillColumns(c, [30, 32, w - 60, h - 66], 7, ['#b9bcbd', '#d3d4d2', '#6e5a45'], 23);
  });
}

/** The compartments of a case with type. */
export function typeCase() {
  return pageOnce('case', [512, 256], (c, w, h) => {
    const chance = createRandom(29);
    c.fillStyle = '#6b4a2f';
    c.fillRect(0, 0, w, h);
    const box = (x, y, wide, high) => {
      c.fillStyle = ['#3a322b', '#45403a', '#514d47'][Math.floor(chance() * 3)];
      c.fillRect(x + 2, y + 2, wide - 4, high - 4);
      c.fillStyle = '#85878a';
      for (let i = 0; i < (wide * high) / 60; i++)
        c.fillRect(x + 4 + chance() * (wide - 12), y + 4 + chance() * (high - 10), 4, 2);
    };
    // capitals in even rooms to the left, and small letters in rooms after how often they are used
    for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) box(8 + i * 24, 8 + j * 34, 24, 34);
    for (const [x, y, wide, high] of [
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => [212 + i * 41, 8, 41, 34]),
      ...[0, 1, 2, 3].map((i) => [212 + i * 60, 42, 60, 62]),
      [452, 42, 48, 124],
      ...[0, 1, 2, 3].map((i) => [212 + i * 60, 104, 60, 62]),
      ...[0, 1, 2, 3, 4].map((i) => [212 + i * 57, 166, 57, 80]),
    ])
      box(x, y, wide, high);
  });
}

/** Keys of a machine: rows of light dots. */
export function keyRows() {
  return pageOnce('keys', [256, 96], (c, w, h) => {
    c.fillStyle = '#23211f';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 6; j++) {
        c.fillStyle = i < 6 ? '#23211f' : i < 9 ? '#3f5f86' : '#e6e1d2';
        if (i < 6) c.fillStyle = '#c9c4b6';
        c.beginPath();
        c.arc(12 + i * 16.5, 10 + j * 15, 5, 0, 7);
        c.fill();
      }
  });
}

/**
 * Boards of a floor or a ceiling, for one square metre.
 *
 * @param {string} colour - of the wood or the paint
 * @param {string} joint - of the lines between the boards
 */
export function boardedSurface(colour, joint) {
  const map = pageOnce(`boards ${colour}`, [256, 256], (c, w, h) => {
    c.fillStyle = colour;
    c.fillRect(0, 0, w, h);
    const chance = createRandom(41);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = `rgba(0,0,0,${chance() * 0.09})`;
      c.fillRect(0, i * 32, w, 32);
      c.fillStyle = joint;
      c.fillRect(0, i * 32, w, 2.5);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/**
 * A portrait on the wall. It is nobody: only light and shadow, as in a printed photo seen from across the room.
 *
 * @param {number} number - which of them
 */
export function wallPortrait(number) {
  return pageOnce(`portrait ${number}`, [120, 160], (c, w, h) => {
    const chance = createRandom(70 + number);
    const back = c.createLinearGradient(0, 0, w, h);
    const [light, dark] = number % 2 ? ['#b9b4a8', '#6f6b63'] : ['#8d897f', '#c9c4b7'];
    back.addColorStop(0, light);
    back.addColorStop(1, dark);
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    const x = w * (0.44 + chance() * 0.12);
    const blot = (colour, place, size, blur) => {
      c.save();
      c.filter = `blur(${blur}px)`;
      c.fillStyle = colour;
      c.beginPath();
      c.ellipse(...place, ...size, 0, 0, 7);
      c.fill();
      c.restore();
    };
    blot('#2d2b28', [x, h * 1.02], [w * 0.42, h * 0.4], 3);
    blot('#dcd6c8', [x + 1, h * 0.64], [w * 0.06, h * 0.12], 3);
    blot('#3a3530', [x, h * 0.35], [w * 0.19, h * 0.19], 3);
    blot('#cfc6b6', [x + 2, h * 0.42], [w * 0.145, h * 0.165], 3);
    blot('rgba(70,62,54,.55)', [x - 8, h * 0.45], [w * 0.07, h * 0.13], 5);
  });
}
