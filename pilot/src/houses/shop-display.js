/**
 * @file The glass of the shop windows along the streets. What one sees behind it is drawn here, one picture for each
 * kind of shop, and shading/shop-window.js puts it in a room with depth. The goods are assumed.
 */
import { canvasTexture } from '../core/materials.js';
import { makeGlass } from '../core/window-glass.js';
import { SHOP_WINDOW_OPTIONS } from '../shading/shop-window.js';
import { FOOD_WINDOWS } from './shop-goods-food.js';
import { FRESH_WINDOWS } from './shop-goods-fresh.js';
import { HOUSEHOLD_WINDOWS } from './shop-goods-home.js';
import { LEISURE_WINDOWS } from './shop-goods-leisure.js';
import { WEAR_WINDOWS } from './shop-goods-wear.js';
import { TRAVEL_WINDOWS } from './shop-goods-travel.js';
import { WORKSHOP_WINDOWS } from './shop-goods-workshop.js';
import { createPen } from './shop-pen.js';

/** All kinds of windows by name. */
const KINDS = {
  ...FOOD_WINDOWS,
  ...FRESH_WINDOWS,
  ...WEAR_WINDOWS,
  ...HOUSEHOLD_WINDOWS,
  ...LEISURE_WINDOWS,
  ...TRAVEL_WINDOWS,
  ...WORKSHOP_WINDOWS,
};

/** Pixels across and down in the picture of the goods. */
const PICTURE = [768, 512];

/**
 * A pane for the glass of a shop window. It stands like a flat picture, with its middle at 0. The shader reads the
 * measures and the number of the pane from its picture coordinates.
 *
 * @param {number} wide - metres, up to 7
 * @param {number} high - metres, up to 6
 * @param {number[]} place - numbers that tell this window from the others, such as where it is
 */
export function windowPicturePane(wide, high, place) {
  const pane = new THREE.PlaneGeometry(wide, high);
  const { position, uv } = pane.attributes;
  const mixed = place.reduce((sum, value, i) => sum + value * [12.99, 78.23, 37.72][i % 3], 0);
  const number = Math.floor(Math.abs(Math.sin(mixed)) * 250);
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      Math.round(wide * 20) * 8 + 4 + position.getX(i),
      number * 8 + 1 + position.getY(i) + high / 2,
    );
  return pane;
}

/** The glass of each kind, made on first use. */
const displays = {};

/**
 * The picture with both rows of goods, clear between them.
 *
 * @param {string} goods - one of KINDS
 */
function goodsPicture(goods) {
  const [wide, high] = PICTURE;
  const map = canvasTexture(wide, high, (c) => {
    for (const [i, row] of ['front', 'back'].entries()) {
      const top = (i * high) / 2;
      c.save();
      c.beginPath();
      c.rect(0, top + 1, wide, high / 2 - 2);
      c.clip();
      KINDS[goods][row](createPen(c, [0, top, wide, high / 2], goods.length * 77 + i));
      c.restore();
    }
  });
  map.encoding = THREE.LinearEncoding;
  map.wrapS = THREE.RepeatWrapping;
  // the shader divides by how much is covered, so that the edges do not turn dark
  map.premultiplyAlpha = true;
  return map;
}

/**
 * The glass of a shop window.
 *
 * @param {string} goods - what the shop sells: one of the kinds in the files `shop-goods-….js`
 */
export function shopGlass(goods) {
  displays[goods] ??= (() => {
    const glass = makeGlass(1, SHOP_WINDOW_OPTIONS);
    glass.envMapIntensity = 0.8;
    glass.userData.u = { shopGoods: { value: goodsPicture(goods) } };
    return glass;
  })();
  return displays[goods];
}
