/**
 * @file Groceries on shelves: boxes, tins and bottles with labels drawn on a canvas.
 *
 * The names were sold in Norway in the 1960s. The looks of the labels are not copied from real ones, and which goods
 * this shop had is assumed.
 */
import { canvasTexture } from '../core/materials.js';
import { indoorPicture } from '../core/indoor-light.js';

/** The goods: shape, name on the label, colour of the label, colour of the text, and width, height and depth. */
const GROCERIES = [
  ['box', 'Blenda', '#2468a8', '#fff', 0.16, 0.23, 0.06],
  ['box', 'OMO', '#c8342c', '#fff', 0.15, 0.22, 0.06],
  ['box', 'Krystall', '#e9e4d2', '#23568c', 0.14, 0.2, 0.06],
  ['box', 'Lano', '#f0e6ea', '#b4507c', 0.1, 0.06, 0.07],
  ['box', 'Havregryn', '#d9b04a', '#5a2a18', 0.14, 0.2, 0.08],
  ['box', 'Kornmo', '#e8d8ae', '#7c3a1c', 0.2, 0.09, 0.08],
  ['box', 'Kavring', '#e0c48c', '#4a2c18', 0.13, 0.17, 0.08],
  ['box', 'Sukker', '#e6ecf2', '#2c5a9c', 0.1, 0.16, 0.07],
  ['box', 'Potetmel', '#dfe3da', '#2e6a44', 0.1, 0.15, 0.06],
  ['box', 'Kakao', '#6e3a20', '#f0d68a', 0.08, 0.14, 0.06],
  ['box', 'Kaffe', '#a82e24', '#f6e6b8', 0.09, 0.17, 0.07],
  ['box', 'Te', '#2f5e40', '#f0dc9a', 0.1, 0.08, 0.07],
  ['tin', 'Erter', '#d8dcc0', '#2e6c34', 0.1, 0.12, 0.1],
  ['tin', 'Fiskeboller', '#2c6494', '#f4efdc', 0.105, 0.12, 0.105],
  ['tin', 'Tomater', '#efe2cc', '#b83420', 0.1, 0.12, 0.1],
  ['tin', 'Ferskener', '#eeb050', '#7a3010', 0.105, 0.12, 0.105],
  ['tin', 'Syltetøy', '#e8ddd0', '#94243c', 0.11, 0.13, 0.11],
  ['tin', 'Sardiner', '#b8382e', '#f4e0a0', 0.12, 0.035, 0.09],
  ['bottle', 'Saft', '#7c1c2c', '#f0e4cc', 0.08, 0.29, 0.08],
  ['bottle', 'Eddik', '#d9dccc', '#5c5a40', 0.075, 0.27, 0.075],
  ['bottle', 'Solbær', '#401c34', '#e6d8d8', 0.08, 0.29, 0.08],
  ['bottle', 'Zalo', '#d8c040', '#2a5a34', 0.075, 0.22, 0.075],
  ['bottle', 'Tran', '#3c4c2c', '#efe6c2', 0.075, 0.23, 0.075],
  ['box', 'Fyrstikker', '#b8402c', '#f2e2ae', 0.11, 0.05, 0.07],
];

/** Cells of the picture, across and down. */
const [LABELS_ACROSS, LABELS_DOWN] = [6, 4];

/** The labels, one in each cell. */
let labelPicture = null;

/** The material in each house. */
const labelMaterials = new Map();

/**
 * Draws all labels.
 *
 * @param {CanvasRenderingContext2D} c - of the canvas
 * @param {number} width - of the canvas
 * @param {number} height - of the canvas
 */
function drawLabels(c, width, height) {
  const [wide, high] = [width / LABELS_ACROSS, height / LABELS_DOWN];
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  GROCERIES.forEach(([shape, name, colour, ink], i) => {
    const [x, y] = [(i % LABELS_ACROSS) * wide, Math.floor(i / LABELS_ACROSS) * high];
    c.save();
    c.beginPath();
    c.rect(x, y, wide, high);
    c.clip();
    c.fillStyle = colour;
    c.fillRect(x, y, wide, high);
    c.fillStyle = ink;
    c.globalAlpha = 0.85;
    // each label has one of four simple patterns
    if (i % 4 == 0) c.fillRect(x, y + high * 0.72, wide, high * 0.07);
    else if (i % 4 == 1) {
      c.beginPath();
      c.arc(x + wide / 2, y + high * 0.72, high * 0.13, 0, 7);
      c.fill();
    } else if (i % 4 == 2) for (const v of [0.08, 0.86]) c.fillRect(x, y + high * v, wide, high * 0.05);
    else {
      c.beginPath();
      c.moveTo(x, y + high);
      c.lineTo(x + wide, y + high * 0.62);
      c.lineTo(x + wide, y + high);
      c.fill();
    }
    c.globalAlpha = 1;
    const size = Math.min(high * 0.24, (wide * 1.5) / name.length);
    c.font = `700 ${size}px ${i % 3 ? 'Arial,sans-serif' : 'Georgia,serif'}`;
    c.fillText(name, x + wide / 2, y + high * 0.38);
    if (shape == 'bottle') {
      // the neck shows the bottle and not the label
      c.globalAlpha = 0.6;
      c.fillRect(x, y + high * 0.54, wide, high * 0.02);
    }
    c.restore();
  });
}

/**
 * Labels in a house.
 *
 * @param {string} name - name of the house, which its lamps share
 */
function labelMaterial(name) {
  labelPicture ??= canvasTexture(1536, 1024, drawLabels);
  if (!labelMaterials.has(name)) labelMaterials.set(name, indoorPicture(name, labelPicture));
  return labelMaterials.get(name);
}

/**
 * The shape of one of the goods, with its label on all sides.
 *
 * @param {number} kind - place in the list
 */
function groceryShape(kind) {
  const [shape, , , , width, height, depth] = GROCERIES[kind];
  const geometry =
    shape == 'box'
      ? new THREE.BoxGeometry(width, height, depth)
      : shape == 'tin'
        ? new THREE.CylinderGeometry(width / 2, width / 2, height, 10)
        : new THREE.LatheGeometry(
            [
              [0.001, -0.5],
              [0.5, -0.49],
              [0.5, 0.12],
              [0.2, 0.3],
              [0.18, 0.5],
              [0.001, 0.5],
            ].map(([r, y]) => new THREE.Vector2(r * width, y * height)),
            10,
          );
  const { uv } = geometry.attributes;
  const [column, row] = [kind % LABELS_ACROSS, Math.floor(kind / LABELS_ACROSS)];
  // around a tin, the label is there twice
  const repeats = shape == 'box' ? 1 : 2;
  for (let i = 0; i < uv.count; i++) {
    const u = repeats == 1 ? uv.getX(i) : (uv.getX(i) * repeats) % 1.0001;
    uv.setXY(
      i,
      (column + 0.03 + 0.94 * u) / LABELS_ACROSS,
      1 - (row + 0.97 - 0.94 * uv.getY(i)) / LABELS_DOWN,
    );
  }
  return geometry;
}

/** Width that one of the goods takes on a shelf, in metres. */
const spaceOf = (kind) => GROCERIES[kind][4] + 0.012;

/**
 * Fills a shelf with goods in groups of the same kind.
 *
 * @param {Object} thing - from standHere, turned so that the shelf runs along its width
 * @param {string} name - name of the house
 * @param {{from: number, to: number, y: number, v: number, high: number, seed: number}} shelf - where the row starts
 *   and ends, the height of the board, how far in front of the middle the goods stand, how high they can be, and a
 *   number that picks the goods
 */
export function fillShelf(thing, name, { from, to, y, v, high, seed }) {
  const material = labelMaterial(name);
  const fits = GROCERIES.map((_, kind) => kind).filter((kind) => GROCERIES[kind][5] < high - 0.02);
  let u = from;
  for (let group = 0; u < to; group++) {
    const kind = fits[(seed * 7 + group * 5 + ((seed * group) % 3)) % fits.length];
    const height = GROCERIES[kind][5];
    const storeys = Math.max(1, Math.min(3, Math.floor((high - 0.03) / height)));
    const count = 3 + ((seed + group) % 4);
    for (let i = 0; i < count && u + spaceOf(kind) < to; i++, u += spaceOf(kind))
      for (let k = 0; k < storeys - ((i + group) % 4 == 3 && storeys > 1 ? 1 : 0); k++) {
        const twist = (((i * 7 + group * 3 + k) % 5) - 2) * 0.03;
        const geometry = groceryShape(kind).rotateY(twist);
        thing.add(geometry, material, u + spaceOf(kind) / 2, y + height * (k + 0.5), v);
      }
    u += 0.03;
    if (spaceOf(kind) + u > to) break;
  }
}
