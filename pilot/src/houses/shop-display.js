/**
 * @file What one sees in the shop windows along the streets of Horten: tins and parcels, clothes, and books. The
 * lamps are on behind the glass when it is dark. The goods are assumed.
 */
import { canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { SHOP_GOODS } from './shop-goods.js';
import { patchMaterial } from '../shading/patch-material.js';

/** Lamps in the window, lit when it is dark. */
const WINDOW_LAMPS = `
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.5, 1.2, .8) * (1. - smoothstep(.12, .5, daylight));
`;

/** Muted colours of packages and cloth. */
const GOODS = ['#8c3b2e', '#c9a94e', '#3f5b6e', '#d8cfb8', '#54683f', '#a8683a', '#e6dcc4', '#6d4a58'];

/** Pixels across and down in the picture of a window. */
const [WIDE, HIGH] = [512, 320];

/**
 * Tins and parcels stacked on two shelves.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the window
 * @param {function(): number} random - gives numbers in 0..1
 */
function drawGroceries(c, random) {
  for (const floor of [180, 306]) {
    c.fillStyle = '#b9a98a';
    c.fillRect(0, floor, WIDE, 8);
    for (let x = 14; x < WIDE - 40;) {
      const [w, h] = [16 + random() * 26, 26 + random() * 62];
      c.fillStyle = GOODS[Math.floor(random() * GOODS.length)];
      c.fillRect(x, floor - h, w, h);
      c.fillStyle = 'rgba(240,232,210,.75)';
      c.fillRect(x + 3, floor - h * 0.7, w - 6, h * 0.28);
      x += w + 3 + random() * 12;
    }
  }
}

/**
 * Dresses and coats on stands.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the window
 * @param {function(): number} random - gives numbers in 0..1
 */
function drawClothes(c, random) {
  for (let x = 52; x < WIDE - 20; x += 92) {
    c.fillStyle = GOODS[Math.floor(random() * GOODS.length)];
    c.beginPath();
    c.moveTo(x - 20, 92);
    c.lineTo(x + 20, 92);
    c.lineTo(x + 15, 160);
    c.lineTo(x + 34, 262);
    c.lineTo(x - 34, 262);
    c.lineTo(x - 15, 160);
    c.fill();
    c.fillStyle = '#6b5136';
    c.fillRect(x - 2, 262, 4, 42);
    c.fillRect(x - 16, 302, 32, 5);
  }
}

/**
 * Books and boxes lying on a slope, with cards on the wall behind.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the window
 * @param {function(): number} random - gives numbers in 0..1
 */
function drawBooks(c, random) {
  for (let row = 0; row < 3; row++)
    for (let x = 18 + row * 9; x < WIDE - 50; x += 46 + random() * 14) {
      c.fillStyle = GOODS[Math.floor(random() * GOODS.length)];
      c.fillRect(x, 128 + row * 62, 34, 46);
      c.fillStyle = 'rgba(240,232,210,.7)';
      c.fillRect(x + 6, 138 + row * 62, 22, 6);
    }
}

/** The kinds of windows, made on first use. */
const displays = {};

/**
 * The glass of a shop window.
 *
 * @param {string} goods - `food`, `clothes`, `books` or one of the kinds in shop-goods.js
 */
export function shopGlass(goods) {
  displays[goods] ??= (() => {
    const random = createRandom(goods.length * 77);
    const map = canvasTexture(WIDE, HIGH, (c) => {
      const back = c.createLinearGradient(0, 0, 0, HIGH);
      back.addColorStop(0, '#1d1d1c');
      back.addColorStop(1, '#54493b');
      c.fillStyle = back;
      c.fillRect(0, 0, WIDE, HIGH);
      ({ food: drawGroceries, clothes: drawClothes, books: drawBooks, ...SHOP_GOODS })[goods](c, random);
      // the street is brighter than the shop, and the glass shows some of it
      const sheen = c.createLinearGradient(0, 0, WIDE, HIGH);
      sheen.addColorStop(0, 'rgba(150,170,180,.28)');
      sheen.addColorStop(0.5, 'rgba(60,70,75,.22)');
      sheen.addColorStop(1, 'rgba(120,140,150,.1)');
      c.fillStyle = sheen;
      c.fillRect(0, 0, WIDE, HIGH);
    });
    const glass = patchMaterial(
      new THREE.MeshStandardMaterial({ map, color: '#9a9a9a', roughness: 0.12, envMapIntensity: 0.9 }),
      { lightCode: WINDOW_LAMPS },
    );
    glass.userData.isGlass = 1;
    return glass;
  })();
  return displays[goods];
}
