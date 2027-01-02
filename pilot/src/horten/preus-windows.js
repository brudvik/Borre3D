/**
 * @file The windows of Preus Foto (HORTEN-180): striped curtains, portraits on a shelf, and a wine-red field with an
 * invitation in gold. They follow the colour photo that preus-foto.js tells of.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { PLAIN_PANE } from './phone-boxes.js';

/** The case: height of its parts in metres, and how far it stands out from the wall. */
export const PREUS_CASE = { sill: 0.42, head: 2.62, top: 3.5, out: 0.42 };

/** The wine-red cloth behind the glass. */
const PREUS_WINE = paint('#6d2438', { roughness: 0.8 });

/** Canvas and curtains, in blue and white. */
const PREUS_STRIPES = ['#2c5688', '#e9ebe6'].map((colour) => paint(colour, { side: 2, roughness: 0.85 }));

/**
 * A portrait in a frame: the shape of a head and shoulders on a pale ground.
 *
 * @param {number} kind - which of the three shapes
 */
const portraitPicture = (kind) =>
  standardMaterial({
    roughness: 0.4,
    map: canvasTexture(96, 128, (c) => {
      c.fillStyle = '#e6dfcd';
      c.fillRect(0, 0, 96, 128);
      c.fillStyle = ['#8d8a84', '#a5a29a', '#77746f'][kind];
      c.fillRect(9, 9, 78, 110);
      const blob = (colour, x, y, rx, ry) => {
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
      };
      c.save();
      c.beginPath();
      c.rect(9, 9, 78, 110);
      c.clip();
      blob(['#33312f', '#e3dfd4', '#4a4744'][kind], 48, 118, 34, 36);
      blob(['#3a3734', '#5b5650', '#2d2b29'][kind], 48, 50, kind == 1 ? 24 : 20, 26);
      blob('#cbc6bb', 48, 56, 15, 20);
      c.restore();
    }),
  });

/**
 * A curtain in a window: a gathered valance along the top, and a piece that is tied back on each side.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} from - left edge in metres
 * @param {number} to - right edge in metres
 */
function hangPreusCurtain({ house, point }, from, to) {
  const { sill, head, out } = PREUS_CASE;
  const deep = out - 0.1;
  const strip = (...corners) => corners.map(([at, high, ahead = 0]) => point(at, high, deep + ahead));
  const count = Math.round((to - from) / 0.12);
  for (let i = 0; i < count; i++) {
    const [a, b] = [i, i + 1].map((k) => from + ((to - from) * k) / count);
    const low = head - 0.3 - Math.sin((i / count) * Math.PI * 5) ** 2 * 0.05;
    const fold = i % 2 ? 0.02 : -0.02;
    const corners = strip([a, low, fold], [b, low, -fold], [b, head, -fold], [a, head, fold]);
    house.build.face(PREUS_STRIPES[i % 2], ...corners);
  }
  for (const [edge, side] of [
    [from, 1],
    [to, -1],
  ])
    for (let i = 0; i < 4; i++) {
      const [a, b] = [i, i + 1].map((k) => edge + side * k * 0.075);
      const [narrowA, narrowB] = [i, i + 1].map((k) => edge + side * k * 0.03);
      const corners = strip([narrowA, sill + 0.5], [narrowB, sill + 0.5], [b, head - 0.25], [a, head - 0.25]);
      house.build.face(PREUS_STRIPES[i % 2], ...(side > 0 ? corners : corners.reverse()));
    }
}

/**
 * One window: cloth behind, portraits on a shelf, a wine-red field at the bottom, the curtain and the glass.
 *
 * @param {Object} board - from drawingBoard
 * @param {number} from - left edge in metres
 * @param {number} to - right edge in metres
 * @param {number} number - which of the windows
 */
export function dressPreusWindow(board, from, to, number) {
  const { house, box, point, turn } = board;
  const { sill, head, out } = PREUS_CASE;
  box(from, to, sill, head, 0.02, paint('#a9596f', { roughness: 0.8 }), 0.05);
  box(from, to, sill, sill + 0.05, out - 0.06, PREUS_WINE, out / 2);
  box(from, to, sill, sill + 0.52, 0.012, PREUS_WINE, out - 0.07);
  box(from, to, sill + 0.5, sill + 0.53, out - 0.1, PREUS_WINE, out / 2);
  const places = [0.24, 0.42, 0.62, 0.8].slice(0, to - from < 1 ? 1 : 4);
  for (const [i, part] of places.entries()) {
    const high = i == 2 ? sill + 1.3 : sill + 0.78;
    const size = i == 2 ? 1.25 : 1;
    const [X, Y, Z] = point(from + (to - from) * (to - from < 1 ? 0.5 : part), high, 0.14 + (i % 2) * 0.09);
    const picture = new THREE.PlaneGeometry(0.3 * size, 0.4 * size);
    house.build.add(picture, portraitPicture((i + number) % 3), X, Y, Z, 0, turn);
  }
  hangPreusCurtain(board, from, to);
  box(from, to, sill, head, 0.008, PLAIN_PANE, out - 0.03);
}

/** The words in gold on the field below the portraits in the last window. */
export const preusInvitation = () =>
  standardMaterial({
    roughness: 0.7,
    map: canvasTexture(512, 128, (c) => {
      c.fillStyle = '#6d2438';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = '#d9b25a';
      c.font = '700 27px Georgia,serif';
      c.fillText('LA OSS', 40, 34);
      c.fillText('FOTOGRAFERE DEM', 104, 74);
      c.fillText('BESTILL TIME', 296, 114);
    }),
  });
