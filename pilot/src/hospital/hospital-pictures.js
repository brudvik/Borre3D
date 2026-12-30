/**
 * @file Colour lithographs on the walls of Horten sykehus. The money that Borre gave went partly to
 * lithographs, which the architect Arneberg chose, as Gjengangeren told on 23 April 1954. Which they were is
 * not known: these are made up.
 */
import { canvasTexture } from '../core/materials.js';
import { hangPicture } from '../indoors/furniture.js';

/** The pictures: colour of the paper, and forms as polygons from 0 to 100, or circles with a middle and a radius. */
const LITHOGRAPHS = [
  {
    paper: '#e9dfc4',
    forms: [
      ['#4f7f95', [0, 58, 100, 50, 100, 100, 0, 100]],
      ['#c4583b', [24, 56, 44, 56, 40, 66, 28, 66]],
      ['#f2ead2', [33, 54, 33, 18, 52, 54]],
      ['#d9a43b', [76, 24, 9]],
    ],
  },
  {
    paper: '#d8dcc9',
    forms: [
      ['#6d8a57', [0, 66, 38, 40, 70, 60, 100, 48, 100, 100, 0, 100]],
      ['#a53f35', [40, 62, 62, 62, 62, 80, 40, 80]],
      ['#3b3b3b', [37, 62, 51, 48, 65, 62]],
      ['#e6d28a', [18, 22, 7]],
    ],
  },
  {
    paper: '#efe6d2',
    forms: [
      ['#40566b', [38, 88, 62, 88, 58, 56, 42, 56]],
      ['#c65f4e', [36, 36, 13]],
      ['#d9a43b', [62, 32, 12]],
      ['#6d8a57', [50, 50, 9]],
      ['#8a4c62', [50, 22, 9]],
    ],
  },
  {
    paper: '#cfd9dc',
    forms: [
      ['#e7dcc0', [0, 72, 100, 66, 100, 100, 0, 100]],
      ['#2f4a5c', [12, 70, 88, 64, 80, 78, 20, 80]],
      ['#c4583b', [40, 66, 40, 34, 52, 34, 52, 65]],
      ['#f4efe0', [60, 64, 60, 48, 76, 48, 76, 63]],
    ],
  },
];

/** The pictures that are drawn already. */
const printedLithographs = [];

/**
 * One of the lithographs.
 *
 * @param {number} number - which
 */
function lithograph(number) {
  const { paper, forms } = LITHOGRAPHS[number];
  printedLithographs[number] ??= canvasTexture(192, 256, (g) => {
    g.fillStyle = '#f6f2e6';
    g.fillRect(0, 0, 192, 256);
    g.save();
    g.translate(18, 18);
    g.beginPath();
    g.rect(0, 0, 156, 210);
    g.clip();
    g.fillStyle = paper;
    g.fillRect(0, 0, 156, 210);
    for (const [colour, points] of forms) {
      g.fillStyle = colour;
      g.beginPath();
      if (points.length == 3) g.arc(points[0] * 1.56, points[1] * 2.1, points[2] * 1.56, 0, 7);
      else for (let i = 0; i < points.length; i += 2) g.lineTo(points[i] * 1.56, points[i + 1] * 2.1);
      g.fill();
    }
    g.restore();
    g.fillStyle = '#5c564a';
    g.fillRect(18, 236, 22, 2);
    g.fillRect(146, 236, 28, 2);
  });
  return printedLithographs[number];
}

/**
 * Hangs a lithograph in a thin frame.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} number - which picture
 */
export function hangLithograph(house, X, Z, turn, number) {
  const size = { width: 0.6, height: 0.8, y: 1.45, frame: '#c9a577' };
  hangPicture(house, X, Z, turn, lithograph(number % LITHOGRAPHS.length), size);
}
