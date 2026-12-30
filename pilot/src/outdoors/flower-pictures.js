/**
 * @file Drawn pictures of the plants in the gardens. What grew there is not known, so the plants are assumed.
 */
import { canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/**
 * The plants: colours of the flowers, how they grow, and height and width in metres. `spike` has flowers along the
 * stem, `head` on top of it, `plume` has tiny ones in a flat top, `leaf` has none, `blades` is high grass in a
 * tuft, and `stand` is grass that goes on to both sides.
 * `greens` are the colours of stems and leaves, when they are not green like the others.
 */
export const FLOWERS = {
  hollyhock: { form: 'spike', petals: ['#a1546f', '#b57a8c', '#8a3f58'], size: 7, high: 1.7, wide: 0.7 },
  larkspur: { form: 'spike', petals: ['#4c5690', '#6670a3', '#3f4880'], size: 5, high: 1.2, wide: 0.7 },
  rose: { form: 'head', petals: ['#8f3038', '#a34a50', '#7c262f'], size: 8, high: 0.95, wide: 0.95 },
  marguerite: {
    form: 'head',
    petals: ['#d9d7cb', '#e6e4da', '#cfcdbf'],
    size: 7,
    high: 0.6,
    wide: 0.75,
    eye: '#b08a2c',
  },
  phlox: { form: 'plume', petals: ['#a0708f', '#b28ba5', '#8c587b'], size: 5, high: 0.8, wide: 0.75 },
  marigold: { form: 'head', petals: ['#b87728', '#c48c3a', '#a5601f'], size: 7, high: 0.38, wide: 0.6 },
  fern: { form: 'leaf', petals: [], size: 0, high: 0.8, wide: 1.1 },
  parsley: { form: 'plume', petals: ['#cfcebf', '#dcdacd', '#bfbeac'], size: 3, high: 0.95, wide: 0.9 },
  hay: { form: 'blades', petals: ['#8b8a55', '#7c8049', '#97925f'], size: 3, high: 0.6, wide: 1 },
  tallGrass: {
    form: 'stand',
    petals: ['#a29a6c', '#8f8b5c'],
    greens: ['#8a9f58', '#9aae66', '#7c914b', '#a7ae70', '#bcb283'],
    size: 3,
    high: 0.72,
    wide: 1.5,
  },
  straw: {
    form: 'stand',
    petals: ['#b0a37a', '#9c8f67'],
    greens: ['#bdb085', '#cbbe95', '#a99c72', '#95a463'],
    size: 3,
    high: 0.7,
    wide: 1.5,
  },
  nettle: {
    form: 'spike',
    petals: ['#6d7d49', '#7a8854', '#62713f'],
    greens: ['#667a42', '#73874c', '#5b6d3a'],
    size: 3,
    high: 0.55,
    wide: 0.95,
  },
  cowParsley: {
    form: 'plume',
    petals: ['#cfcebf', '#dcdacd', '#bfbeac'],
    greens: ['#6b8045', '#7a8d51', '#5e723c'],
    size: 3,
    high: 0.85,
    wide: 1.15,
  },
  lyme: {
    form: 'stand',
    petals: ['#b3a67c', '#a3976f'],
    greens: ['#6f8272', '#819280', '#5f7263'],
    size: 3,
    high: 0.9,
    wide: 1.5,
  },
  // in the greenhouses
  seedling: { form: 'leaf', petals: [], greens: ['#5f8a3c', '#6f9a48'], size: 0, high: 0.12, wide: 0.24 },
  lettuce: {
    form: 'leaf',
    petals: [],
    greens: ['#7fa650', '#93b862', '#6d9443'],
    size: 0,
    high: 0.13,
    wide: 0.27,
  },
  tomato: {
    form: 'spike',
    petals: ['#55763a', '#4d6d33', '#5f8040', '#5a7a34', '#62823f', '#6a8a45', '#a89c45'],
    greens: ['#4a6b31', '#577a3a', '#3f5e2a'],
    size: 6,
    high: 1.3,
    wide: 0.62,
  },
  pansy: {
    form: 'head',
    petals: ['#4b3f86', '#c9a93a', '#7d4a7f'],
    size: 13,
    high: 0.17,
    wide: 0.24,
    eye: '#d9b83c',
  },
  geranium: { form: 'head', petals: ['#b1372f', '#c2473c', '#9f2f2b'], size: 13, high: 0.32, wide: 0.32 },
};

/** The names, in the order of the pictures. */
export const FLOWER_NAMES = Object.keys(FLOWERS);

/** Greens of stems and leaves. */
const STEM_GREENS = ['#465c33', '#52693b', '#3a4e2b'];

/** Pixels across and up in the picture of one plant. */
const [PLANT_WIDE, PLANT_HIGH] = [128, 256];

/**
 * Draws grass that fills its whole picture, lower towards both sides, so that several of them become one.
 *
 * @param {CanvasRenderingContext2D} x - as in drawPlant
 * @param {Object} flower - colours of the ears and of the blades
 * @param {function(): number} random - random numbers
 * @param {function(string): string} tone - as in drawPlant
 */
function drawStand(x, { petals, greens }, random, tone) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  for (let i = 0; i < 84; i++) {
    const share = 0.06 + random() * 0.88;
    const middle = 1 - Math.abs(share * 2 - 1) ** 2.5;
    const tall = PLANT_HIGH * (0.16 + (0.28 + random() * 0.52) * middle);
    const [from, lean] = [share * PLANT_WIDE, (random() - 0.5) * 16];
    x.fillStyle = tone(pick(greens));
    x.beginPath();
    x.moveTo(from - 1.3, 0);
    x.quadraticCurveTo(from - 0.6, -tall * 0.6, from + lean, -tall);
    x.quadraticCurveTo(from + 1.2, -tall * 0.55, from + 1.3, 0);
    x.fill();
    if (i % 7 || middle < 0.5) continue;
    x.fillStyle = tone(pick(petals));
    x.beginPath();
    x.ellipse(from + lean, -tall, 1.7, 9, lean * 0.02, 0, 7);
    x.fill();
  }
}

/**
 * Draws one plant with its stems, leaves and flowers.
 *
 * @param {CanvasRenderingContext2D} x - drawing context, placed in the lower left corner of the plant
 * @param {Object} flower - from FLOWERS
 * @param {function(): number} random - random numbers
 * @param {function(string): string} tone - the colour, or white when only the outline counts
 */
function drawPlant(x, { form, petals, size, eye, greens = STEM_GREENS }, random, tone) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const oval = (px, py, a, b, turn, colour) => {
    x.fillStyle = tone(colour);
    x.beginPath();
    x.ellipse(px, py, a, b, turn, 0, 7);
    x.fill();
  };
  const isFern = form == 'leaf';
  if (form == 'stand') return drawStand(x, { petals, greens }, random, tone);
  const isHay = form == 'blades';
  const stems = isHay ? 34 : isFern ? 11 : form == 'spike' ? 5 : 11;
  for (let i = 0; i < stems; i++) {
    const lean = ((i + 0.5) / stems - 0.5) * (isFern ? 1.9 : 1) + (random() - 0.5) * (isHay ? 0.7 : 0.2);
    const tall =
      PLANT_HIGH *
      (isFern ? 0.92 - Math.abs(lean) * 0.35 : isHay ? 0.25 + random() * 0.7 : 0.62 + random() * 0.33);
    const at = (u) => [
      PLANT_WIDE / 2 +
        lean *
          PLANT_WIDE *
          (isFern ? 0.52 : 0.42) *
          (isFern ? 0.35 * u + 0.65 * u * u : isHay ? 0.4 + 0.6 * u * u : 0.55 + 0.45 * u),
      -tall * (isFern ? Math.sin(u * 1.75) : u),
    ];
    x.strokeStyle = tone(pick(greens));
    x.lineWidth = isFern ? 2 : 2.6;
    x.beginPath();
    x.moveTo(...at(0));
    for (let u = 0.1; u <= 1.01; u += 0.1) x.lineTo(...at(u));
    x.stroke();
    if (isHay) {
      const [px, py] = at(1);
      if (i % 3 == 0) oval(px, py, 2.2, 9, lean * 0.5, pick(petals));
      continue;
    }
    const leaves = isFern ? 26 : 8;
    for (let k = 1; k < leaves; k++) {
      const u = (k / leaves) * (isFern ? 1 : 0.72);
      const long = isFern
        ? 15 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12))
        : 6 + 9 * (1 - u) * random();
      for (const side of [-1, 1]) {
        const turn = side * (isFern ? 0.35 : 0.5 + random() * 0.4) + lean * 0.6;
        const [px, py] = at(u);
        oval(px + side * long * 0.8, py - long * 0.25, long, isFern ? 2.6 : 2.8, -turn, pick(greens));
      }
    }
    if (isFern) continue;
    if (form == 'spike')
      for (let u = 0.42; u < 0.99; u += 0.045) {
        const [px, py] = at(u);
        const big = size * (1.25 - u * 0.75);
        oval(px + (random() - 0.5) * size * 1.5, py, big, big * 0.85, 0, pick(petals));
      }
    else if (form == 'head') {
      const [px, py] = at(1);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * 6.283;
        oval(
          px + Math.cos(a) * size * 0.6,
          py + Math.sin(a) * size * 0.45,
          size * 0.5,
          size * 0.36,
          a,
          pick(petals),
        );
      }
      oval(px, py, size * 0.3, size * 0.26, 0, eye ?? petals[2]);
    } else
      for (let k = 0; k < 26; k++) {
        const [px, py] = at(1);
        const out = (random() - 0.5) * 2;
        oval(
          px + out * size * 3.4,
          py + (random() + out * out) * size * 1.3,
          size * 0.55,
          size * 0.45,
          0,
          pick(petals),
        );
      }
  }
}

/** Draws all plants beside each other: one picture with colours, and one with the outlines. */
export function drawPlants() {
  const wide = PLANT_WIDE * FLOWER_NAMES.length;
  const draw = (asMask) =>
    canvasTexture(wide, PLANT_HIGH, (x) => {
      x.fillStyle = asMask ? '#000' : STEM_GREENS[0];
      x.fillRect(0, 0, wide, PLANT_HIGH);
      FLOWER_NAMES.forEach((name, i) => {
        x.save();
        x.beginPath();
        x.rect(i * PLANT_WIDE + 2, 0, PLANT_WIDE - 4, PLANT_HIGH);
        x.clip();
        // the colour around the plant shows as a thin line along its edges
        if (!asMask) {
          x.fillStyle = (FLOWERS[name].greens ?? STEM_GREENS)[0];
          x.fillRect(i * PLANT_WIDE, 0, PLANT_WIDE, PLANT_HIGH);
        }
        x.translate(i * PLANT_WIDE, PLANT_HIGH);
        drawPlant(x, FLOWERS[name], createRandom(31 + i), (colour) => (asMask ? '#fff' : colour));
        x.restore();
      });
    });
  const outlines = draw(true);
  outlines.encoding = THREE.LinearEncoding;
  return [draw(false), outlines];
}
