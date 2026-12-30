/**
 * @file The front of Harald Wivestad's shop (BORRE-066): the name over two display windows, the door with its lantern
 * sign, and the enamel signs beside it.
 *
 * Places and sizes are measured in the picture from a 17 May. What the small signs say cannot be read, so they have no
 * text. The picture is black and white, so all colours of the signs are assumed.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { oneWayPane } from '../core/open-walls.js';
import {
  WIVESTAD_DISPLAYS,
  WIVESTAD_DOOR,
  WIVESTAD_HALF,
  WIVESTAD_HEIGHTS,
  WIVESTAD_STONE,
  WIVESTAD_TRIM,
} from './wivestad-parts.js';

/** The outer face of the wall towards the road. */
const STREET = -WIVESTAD_HALF.wide;

/** Dark brown, which was common on shop signs. */
const SIGN_BROWN = '#2b2622';

/**
 * A flat sign on the wall.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} edges - from, to, lower and upper edge
 * @param {THREE.Texture} map - the picture on it
 * @param {string} edgeColour - colour of its sides
 */
function nailSign(build, [from, to, low, high], map, edgeColour) {
  const [middle, wide, tall] = [(from + to) / 2, to - from, high - low];
  build.box(wide, tall, 0.03, paint(edgeColour), middle, low, STREET - 0.03);
  const face = new THREE.PlaneGeometry(wide - 0.01, tall - 0.01).rotateY(Math.PI);
  const enamel = standardMaterial({ map, roughness: 0.4, envMapIntensity: 0.6 });
  build.add(face, enamel, middle, (low + high) / 2, STREET - 0.047);
}

/** The long sign with the name, in pale letters on a dark board. */
function namePicture() {
  return canvasTexture(2048, 206, (c, width, height) => {
    c.fillStyle = SIGN_BROWN;
    c.fillRect(0, 0, width, height);
    c.fillStyle = '#d9cfb4';
    c.font = '600 150px Arial Narrow,Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    // the letters stand to the left of the middle, as in the picture
    c.fillText('HARALD WIVESTAD', width * 0.51, height / 2 + 8, width * 0.54);
  });
}

/**
 * A sign with simple shapes instead of what cannot be read.
 *
 * @param {number[]} size - in pixels
 * @param {string} ground - colour behind
 * @param {Array} shapes - `[kind, colour, x, y, width, height]`, in parts of the sign, where kind is `disc` or `bar`
 */
function plainPicture([width, height], ground, shapes) {
  return canvasTexture(width, height, (c) => {
    c.fillStyle = ground;
    c.fillRect(0, 0, width, height);
    for (const [kind, colour, x, y, w, h] of shapes) {
      c.fillStyle = colour;
      if (kind == 'bar') {
        c.fillRect((x - w / 2) * width, (y - h / 2) * height, w * width, h * height);
        continue;
      }
      c.beginPath();
      c.ellipse(x * width, y * height, (w / 2) * width, (h / 2) * height, 0, 0, 2 * Math.PI);
      c.fill();
    }
  });
}

/**
 * All the small signs and posters.
 *
 * @param {Object} build - builder of the house
 */
function hangSmallSigns(build) {
  // the tall dark sign beside the door, with something pale at the top and at the foot
  const tall = plainPicture([128, 352], '#232a36', [
    ['disc', '#8f8672', 0.5, 0.17, 0.52, 0.16],
    ['bar', '#4c5566', 0.5, 0.42, 0.62, 0.2],
    ['bar', '#e3dcc4', 0.5, 0.78, 0.2, 0.2],
  ]);
  nailSign(build, [1.58, 2.07, 0.61, 1.9], tall, '#1c2029');
  const poster = plainPicture([160, 236], '#87896f', [
    ['disc', '#d8d2b4', 0.5, 0.2, 0.5, 0.32],
    ['bar', '#6f7259', 0.5, 0.75, 0.84, 0.36],
  ]);
  nailSign(build, [3.8, 4.36, 1.04, 1.86], poster, '#54573f');
  const bill = plainPicture([96, 120], '#4a3b33', [['disc', '#c9b48e', 0.42, 0.36, 0.44, 0.4]]);
  nailSign(build, [3.94, 4.24, 1.96, 2.34], bill, '#e5e0d0');
  for (const from of [6.0, 6.37]) nailSign(build, [from, from + 0.29, 0.77, 1.14], bill, '#e5e0d0');
  const narrow = plainPicture([64, 160], '#d9d3bd', [
    ['bar', '#8c3a2f', 0.5, 0.25, 0.7, 0.3],
    ['disc', '#8c3a2f', 0.5, 0.78, 0.62, 0.24],
  ]);
  nailSign(build, [-0.15, 0.06, 0.94, 1.5], narrow, '#c9c3ad');
  const square = plainPicture([128, 148], '#2d3a55', [['disc', '#e6e0cc', 0.5, 0.45, 0.52, 0.5]]);
  nailSign(build, [-1.38, -0.97, 1.0, 1.49], square, '#232d42');
  // an oval with a pale band, a square on its corner, and a pale round one
  const disc = (r, colour, X, y, out, sides = 28) => {
    const plate = new THREE.CylinderGeometry(r, r, 0.02, sides).rotateX(Math.PI / 2);
    build.add(plate, paint(colour, { roughness: 0.4 }), X, y, STREET - out);
  };
  disc(0.26, '#8f2f2a', -0.53, 1.33, 0.03);
  build.box(0.44, 0.09, 0.012, paint('#efe9d8', { roughness: 0.4 }), -0.53, 1.285, STREET - 0.045);
  disc(0.17, '#6b7a86', -0.51, 1.76, 0.03, 4);
  disc(0.2, '#dcd6c2', -1.1, 1.83, 0.03);
  // a letter box on the corner board by the door
  build.box(0.15, 0.46, 0.13, paint('#6d6a5d'), 1.47, 1.31, STREET - 0.07);
}

/**
 * The dark sign that stands out from the wall over the door, shaped like a lantern with a crown on top.
 *
 * @param {Object} build - builder of the house
 */
function hangLanternSign(build) {
  const iron = paint('#26231f', { roughness: 0.6 });
  const [X, y] = [0.62, 2.72];
  build.box(0.08, 0.5, 0.04, iron, X, y - 0.22, STREET - 0.03);
  build.box(0.05, 0.05, 0.3, iron, X, y, STREET - 0.17);
  const shape = new THREE.Shape();
  for (const [i, [u, v]] of [
    [-0.36, 0.16],
    [0.3, 0.2],
    [0.42, 0],
    [0.02, -0.42],
    [-0.36, -0.04],
  ].entries())
    shape[i ? 'lineTo' : 'moveTo'](u, v);
  const plate = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }).rotateY(Math.PI / 2);
  build.add(plate, iron, X - 0.06, y, STREET - 0.62);
  const pale = new THREE.Shape([
    new THREE.Vector2(-0.22, 0.02),
    new THREE.Vector2(0.24, 0.05),
    new THREE.Vector2(0.02, -0.28),
  ]);
  const milk = paint('#cfc7ae', { roughness: 0.5, side: 2 });
  for (const e of [-1, 1])
    build.add(new THREE.ShapeGeometry(pale).rotateY(Math.PI / 2), milk, X + e * 0.066, y, STREET - 0.62);
  for (const [v, r] of [
    [-0.14, 0.09],
    [0, 0.12],
    [0.14, 0.09],
  ])
    build.add(new THREE.SphereGeometry(r, 12, 8), iron, X, y + 0.2, STREET - 0.62 + v);
}

/**
 * The frame, the glass and the sill of a display window.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} opening - from, to, lower and upper edge
 * @param {boolean} hasBar - is there a bar high up?
 */
function frameShopPane({ outer, look }, [from, to, low, high], hasBar) {
  const [middle, wide] = [(from + to) / 2, to - from];
  for (const X of [from - 0.07, to + 0.07])
    outer.box(0.15, high - low + 0.12, 0.06, WIVESTAD_TRIM, X, low - 0.06, STREET - 0.02);
  outer.box(wide + 0.32, 0.13, 0.07, WIVESTAD_TRIM, middle, high, STREET - 0.025);
  outer.box(wide + 0.44, 0.045, 0.15, WIVESTAD_TRIM, middle, high + 0.13, STREET - 0.05);
  outer.box(wide + 0.4, 0.05, 0.16, WIVESTAD_TRIM, middle, low - 0.09, STREET - 0.06);
  for (const X of [from + 0.02, to - 0.02])
    outer.box(0.045, high - low, 0.08, WIVESTAD_TRIM, X, low, STREET + 0.05);
  if (hasBar) outer.box(wide, 0.05, 0.07, WIVESTAD_TRIM, middle, high - 0.24, STREET + 0.04);
  oneWayPane(outer, 'l', middle, low, [wide, high - low], STREET + 0.06, -1, look.glass);
}

/**
 * The door with a pane, its frame, and the steps.
 *
 * @param {Object} house - from createOpenHouse
 */
function hangShopDoor({ outer, look }) {
  const [from, to, high] = WIVESTAD_DOOR;
  const [middle, wide, at] = [(from + to) / 2, to - from, STREET + 0.12];
  const oak = paint(look.door, { kind: 1 });
  for (const X of [from - 0.06, to + 0.06])
    outer.box(0.14, high + 0.02, 0.07, WIVESTAD_TRIM, X, 0, STREET - 0.02);
  outer.box(wide + 0.27, 0.12, 0.07, WIVESTAD_TRIM, middle, high, STREET - 0.02);
  outer.box(wide + 0.42, 0.045, 0.17, WIVESTAD_TRIM, middle, high + 0.12, STREET - 0.06);
  for (const X of [from + 0.06, to - 0.06]) outer.box(0.12, high, 0.05, oak, X, 0, at);
  outer.box(wide, 0.86, 0.045, oak, middle, 0, at);
  outer.box(wide, 0.14, 0.05, oak, middle, high - 0.14, at);
  oneWayPane(outer, 'l', middle, 0.86, [wide - 0.24, high - 1], at - 0.005, -1, look.glass);
  outer.box(0.03, 0.03, 0.14, paint('#a98f56', { metalness: 0.6, roughness: 0.4 }), to - 0.07, 1, at - 0.07);
  outer.box(wide + 0.3, 0.05, 0.3, WIVESTAD_STONE, middle, -0.05, STREET + 0.03);
  outer.box(1.7, 1, 0.75, WIVESTAD_STONE, middle, -1.2, STREET - 0.38);
  outer.box(1.95, 0.8, 0.4, WIVESTAD_STONE, middle, -1.18, STREET - 0.93);
}

/**
 * Builds the walls of the ground floor, and everything on the front.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildWivestadFront(house) {
  const { long, wide } = WIVESTAD_HALF;
  const [X, Z, top] = [long - 0.11, wide - 0.11, WIVESTAD_HEIGHTS.ceiling];
  const hole = ([from, to, y0, y1]) => ({ at: (from + to) / 2, width: to - from, y0, y1, kind: 'pane' });
  const [doorFrom, doorTo, doorHigh] = WIVESTAD_DOOR;
  const openings = [...WIVESTAD_DISPLAYS, [doorFrom, doorTo, 0, doorHigh]].map(hole);
  house.walls([
    { side: 'l', at: -Z, from: -X, to: X, out: -1, bottom: -0.12, top, openings },
    { side: 'l', at: Z, from: -X, to: X, out: 1, bottom: -0.12, top },
    { side: 'g', at: -X, from: -Z, to: Z, out: -1, bottom: -0.12, top },
    { side: 'g', at: X, from: -Z, to: Z, out: 1, bottom: -0.12, top },
  ]);
  for (const [i, display] of WIVESTAD_DISPLAYS.entries()) frameShopPane(house, display, i == 1);
  hangShopDoor(house);
  nailSign(house.outer, [1.56, 6.66, 2.58, 3.1], namePicture(), SIGN_BROWN);
  hangSmallSigns(house.outer);
  hangLanternSign(house.outer);
}
