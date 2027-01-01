/**
 * @file The portraits on the walls of Sjømilitære Samfund. O. P. Balling painted 33 officers and four kings that hang
 * there. The pictures here are made up: they only show that there are officers in uniform, and nobody in particular.
 */
import { canvasTexture } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { hangPicture } from '../../indoors/furniture.js';

/** Hair and beard of the made-up officers: colour, and how much beard, from none to full. */
const OFFICER_LOOKS = [
  ['#5a4230', 1],
  ['#8b8880', 2],
  ['#3a2c22', 0],
  ['#a59f94', 1],
  ['#6b4a2c', 2],
  ['#c9c4b8', 2],
  ['#4a3a2c', 1],
  ['#77695a', 0],
  ['#2f2620', 2],
];

/** Portraits that are painted, by number. They are shared by all frames. */
const paintedPortraits = new Map();

/**
 * Paints a portrait to the waist: a dark ground, a blue coat with gold, and a face in the light from one side.
 *
 * @param {number} number - which one
 * @param {boolean} isKing - with a sash and orders
 */
function officerPortrait(number, isKing) {
  const key = number + (isKing ? 100 : 0);
  if (!paintedPortraits.has(key))
    paintedPortraits.set(
      key,
      canvasTexture(192, 240, (c, w, h) => {
        const random = createRandom(1880 + key);
        const [hair, beard] = OFFICER_LOOKS[number % OFFICER_LOOKS.length];
        const oval = (x, y, a, b, colour, turn = 0) => {
          c.fillStyle = colour;
          c.beginPath();
          c.ellipse(x, y, a, b, turn, 0, 7);
          c.fill();
        };
        const ground = c.createRadialGradient(w * 0.55, h * 0.35, 10, w / 2, h / 2, h * 0.7);
        ground.addColorStop(0, ['#6b5c45', '#5c5a4a', '#665040'][number % 3]);
        ground.addColorStop(1, '#1d1712');
        c.fillStyle = ground;
        c.fillRect(0, 0, w, h);
        const lean = (number % 2 ? 1 : -1) * (3 + random() * 4);
        const [x, y] = [w / 2 + lean, h * 0.34];
        // the coat with two rows of buttons, epaulettes and a white collar
        c.fillStyle = '#171d2b';
        c.beginPath();
        c.moveTo(x - 17, h * 0.47);
        c.bezierCurveTo(w * 0.3, h * 0.54, w * 0.12, h * 0.58, w * 0.1, h);
        c.lineTo(w * 0.9, h);
        c.bezierCurveTo(w * 0.88, h * 0.58, w * 0.7, h * 0.54, x + 17, h * 0.47);
        c.fill();
        c.fillStyle = '#e3dccb';
        c.fillRect(x - 14, h * 0.45, 28, 8);
        oval(x, h * 0.5, 9, 6, '#14161c');
        for (const s of [-1, 1]) {
          oval(w / 2 + s * w * 0.27, h * 0.595, 21, 8, '#a98a42', s * 0.35);
          for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 ? '#8f7234' : '#c0a050';
            c.fillRect(w / 2 + s * w * 0.27 - 15 + i * 5, h * 0.61 + Math.abs(i - 2.5), 4, 11);
          }
          for (let i = 0; i < 4; i++) oval(w / 2 + s * 15, h * (0.63 + i * 0.1), 3, 3, '#c9a955');
        }
        if (isKing) {
          c.strokeStyle = '#8f2f2c';
          c.lineWidth = 15;
          c.beginPath();
          c.moveTo(w * 0.3, h * 0.57);
          c.lineTo(w * 0.72, h);
          c.stroke();
        }
        if (isKing || random() > 0.5)
          for (let i = 0; i < (isKing ? 3 : 1); i++)
            oval(w * 0.66, h * (0.7 + i * 0.1), 7, 7, i % 2 ? '#c9c5b8' : '#c0a050');
        // neck, head, and the shadow on one side
        c.fillStyle = '#a77a5c';
        c.fillRect(x - 11, h * 0.4, 22, 14);
        oval(x, y - 8, 27, 32, hair);
        oval(x, y, 23, 30, '#c0906c');
        oval(x + 4, y - 4, 16, 22, '#cfa17c');
        oval(x - 13, y + 3, 9, 20, 'rgba(70, 40, 25, .35)');
        for (const s of [-1, 1]) {
          oval(x + 2 + s * 9, y - 3, 4.5, 2, '#e8ddcc');
          oval(x + 2 + s * 9, y - 3, 2, 2, '#2c2018');
          c.fillStyle = hair;
          c.fillRect(x + 2 + s * 9 - 6, y - 9, 12, 2.5);
          oval(x + s * 22, y + 2, 3.5, 7, hair);
        }
        c.fillStyle = 'rgba(95, 55, 35, .6)';
        c.fillRect(x + 1, y - 2, 2.5, 11);
        oval(x + 3, y + 9, 4.5, 2.5, 'rgba(120, 70, 48, .8)');
        if (beard == 2) {
          oval(x + 1, y + 23, 19, 15, hair);
          oval(x + 1, y + 32, 13, 13, hair);
        }
        oval(x + 2, y + 17, 7, 2, '#8d4f41');
        if (beard) for (const s of [-1, 1]) oval(x + 2 + s * 7, y + 13.5, 9, 3, hair, s * 0.25);
        // varnish that has darkened, with strokes of the brush
        for (let i = 0; i < 240; i++) {
          c.fillStyle = random() > 0.5 ? 'rgba(255, 225, 170, .035)' : 'rgba(20, 12, 5, .06)';
          c.fillRect(random() * w, random() * h, 3 + random() * 14, 1.5);
        }
      }),
    );
  return paintedPortraits.get(key);
}

/**
 * Hangs a row of portraits in gilded frames on a wall.
 *
 * @param {Object} house - the storey, from createOpenHouse
 * @param {number[][]} places - X and Z on the wall of each
 * @param {number} turn - radians: where they look
 * @param {{first: number, isKing: boolean, width: number, y: number}} [options] - the number of the first one, kings
 *   or officers, the width of the canvas, and its lower edge above the floor
 */
export function hangPortraits(
  house,
  places,
  turn,
  { first = 0, isKing = false, width = 0.56, y = 1.55 } = {},
) {
  places.forEach(([X, Z], i) => {
    const size = { width, height: width * 1.25, y };
    hangPicture(house, X, Z, turn, officerPortrait((first + i) % 9, isKing), { ...size, frame: '#a58544' });
  });
}
