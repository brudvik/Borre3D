/**
 * @file What one sees through the windows of Ludv. Amundsen's shop (BORRE-288): low shelves with groceries, so that one
 * could see the heads of the customers above them, a counter with a till, and shelves along the walls.
 *
 * That the shelves were low is local knowledge. Everything else inside is assumed, after self-service shops of the
 * time. One cannot go in.
 */
import { canvasTexture, paint } from '../core/materials.js';
import { lampGlobe } from '../core/indoor-light.js';
import { oneWayPane } from '../core/open-walls.js';
import { hangClock, layFloorAndCeiling, placeTable, standHere } from '../indoors/furniture.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { fillShelf } from './grocery-goods.js';
import { placeCoffeeMill, placeMagazines, raiseOfficeGlass } from './self-service-extras.js';

/** Height of the low shelves in metres. */
const LOW_SHELVES = 1.3;

/** Colours of the room. */
const SHOP_LOOK = {
  panel: '#d8d2c0',
  paint: '#e9e4d3',
  trim: '#cfc8b4',
  door: '#efede5',
  dado: 0.9,
  height: 3.02,
  hasOwnFront: false,
};

/** Goods in the shop window, and the frames of the windows. */
const [WINDOW_LEDGE, FRAME_WIDTH] = [0.42, 0.1];

/**
 * A door that is all glass, in a slender white frame with a long handle.
 *
 * @param {Object} house - from createOpenHouse
 */
const glassLeaf = (house) => (build, width, height) => {
  const frame = paint('#efede5');
  const steel = paint('#b9bcbd', { metalness: 0.7, roughness: 0.3 });
  const [size, middle] = [Math.abs(width), width / 2];
  for (const e of [-1, 1]) build.box(0.07, height, 0.045, frame, middle + e * (size / 2 - 0.035), 0, 0);
  build.box(size, 0.16, 0.045, frame, middle, 0, 0);
  build.box(size, 0.08, 0.045, frame, middle, height - 0.08, 0);
  oneWayPane(build, 'l', middle, 0.16, [size - 0.14, height - 0.24], 0, 1, house.look.glass);
  const handle = width - Math.sign(width) * 0.13;
  for (const e of [-1, 1]) build.box(0.028, 0.62, 0.028, steel, handle, 0.85, e * 0.06);
  for (const y of [0.88, 1.42]) build.box(0.024, 0.024, 0.12, steel, handle, y, 0);
};

/**
 * A white frame with round corners around a shop window, as in the picture from 1992, and the glass in it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} opening - from, to, lower and upper edge
 * @param {number} at - the outer face of the wall
 */
function frameShopWindow({ outer, look }, [from, to, low, high], at) {
  const [wide, tall] = [to - from, high - low];
  const outline = (path, grow, radius) => {
    const [x0, x1, y0, y1] = [-wide / 2 - grow, wide / 2 + grow, -tall / 2 - grow, tall / 2 + grow];
    path.moveTo(x0 + radius, y0);
    path.lineTo(x1 - radius, y0);
    path.quadraticCurveTo(x1, y0, x1, y0 + radius);
    path.lineTo(x1, y1 - radius);
    path.quadraticCurveTo(x1, y1, x1 - radius, y1);
    path.lineTo(x0 + radius, y1);
    path.quadraticCurveTo(x0, y1, x0, y1 - radius);
    path.lineTo(x0, y0 + radius);
    path.quadraticCurveTo(x0, y0, x0 + radius, y0);
    return path;
  };
  const shape = outline(new THREE.Shape(), 0.07, 0.16);
  shape.holes.push(outline(new THREE.Path(), -FRAME_WIDTH * 0.35, 0.11));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false, curveSegments: 8 });
  outer.add(geometry, look.frame, (from + to) / 2, (low + high) / 2, at - 0.03);
  oneWayPane(outer, 'l', (from + to) / 2, low, [wide, tall], at + 0.012, 1, look.glass);
}

/**
 * Builds the front with its glass, the room, and what is in it.
 *
 * @param {number[]} place - of the old store, for createOpenHouse
 * @param {{west: number, east: number, front: number, back: number}} room - the inside of the outer walls
 * @param {{wall: THREE.Material, frame: THREE.Material}} materials - of the outside
 */
export function buildShopInside(place, { west, east, front, back }, materials) {
  const house = createOpenHouse('amundsen-shop', place, { ...SHOP_LOOK, ...materials }, () => true);
  const at = front - 0.11;
  const windows = [
    [-12.6, -10.65, 0.52, 2.52],
    [-9.02, -7.35, 0.72, 2.4],
  ];
  const pane = ([a, b, y0, y1]) => ({ at: (a + b) / 2, width: b - a, y0, y1, kind: 'pane' });
  house.walls([
    {
      side: 'l',
      at,
      from: west,
      to: east,
      out: 1,
      openings: [
        pane(windows[0]),
        { at: -9.85, width: 1.05, y0: 0.06, y1: 2.42, kind: 'shut', buildLeaf: glassLeaf(house) },
        pane(windows[1]),
      ],
    },
  ]);
  for (const opening of windows) frameShopWindow(house, opening, front);
  const inside = [west, east, back, at - 0.1];
  layFloorAndCeiling(house, inside, { map: checkedFloor() }, { colour: '#efeadb' });
  const lining = (w, d, X, Z) =>
    house.inner.box(w, SHOP_LOOK.height, d, house.paint(SHOP_LOOK.paint), X, 0, Z);
  lining(0.03, front - back, west + 0.015, (front + back) / 2);
  lining(0.03, front - back, east - 0.015, (front + back) / 2);
  lining(east - west, 0.03, (west + east) / 2, back + 0.015);
  fillShopWindow(house, windows[0], at);
  raiseShelves(house, inside);
  placeTill(house, -7.6, at - 1.9);
  placeCheese(house, (west + east) / 2, back + 1.5);
  placeMagazines(house, -10.1, at - 1.5, 0);
  placeCoffeeMill(house, -5.6, at - 0.8);
  raiseOfficeGlass(house, [east - 2.4, east - 0.05], back + 2.9);
  for (const X of [-11.4, -8.9, -6.4])
    for (let Z = front - 2; Z > back + 1; Z -= 2.6) {
      house.inner.box(0.1, 0.06, 1.5, house.paint('#dedace'), X, SHOP_LOOK.height - 0.06, Z);
      house.inner.box(0.045, 0.045, 1.4, lampGlobe(house.name), X, SHOP_LOOK.height - 0.11, Z);
    }
  hangClock(house, -9, back + 0.05, 0, 2.55);
  house.finish();
}

/** Linoleum in two tones. The picture covers one metre. */
function checkedFloor() {
  const map = canvasTexture(256, 256, (c) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = (i + (i >> 2)) % 2 ? '#b9b2a0' : '#8f8b80';
      c.fillRect((i % 4) * 64, (i >> 2) * 64, 64, 64);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 16);
  return map;
}

/**
 * The white rack of two storeys behind the big window, with goods on both, as in the picture from 1992.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} opening - from, to, lower and upper edge
 * @param {number} at - the middle of the front wall
 */
function fillShopWindow(house, [from, to], at) {
  const thing = standHere(house, (from + to) / 2, at - 0.42, 0);
  const white = house.paint('#eeebe0');
  const half = (to - from) / 2 - 0.05;
  for (const y of [WINDOW_LEDGE + 0.06, WINDOW_LEDGE + 0.5]) {
    thing.box(2 * half, 0.03, 0.44, white, 0, y, 0);
    const shelf = { from: -half + 0.03, to: half - 0.03, y: y + 0.03 };
    fillShelf(thing, house.name, { ...shelf, v: 0.06, high: 0.36, seed: Math.round(y * 9) });
  }
  for (const u of [-half, 0, half]) thing.box(0.035, 1, 0.42, white, u, 0, 0);
}

/**
 * Low shelves on the floor, and higher ones along the walls.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} inside - edges of the room: west, east, back and front
 */
function raiseShelves(house, [west, east, back, front]) {
  const steel = house.paint('#d9d6cb');
  const board = house.paint('#e6e2d4');
  const levels = [0.14, 0.52, 0.9];
  // rows that run into the room, with goods on both sides
  for (const [i, X] of [-11.15, -9.0, -6.85].entries()) {
    const [near, far] = [front - (i == 2 ? 3.6 : 1.7), back + 3.4];
    const [middle, long] = [(near + far) / 2, near - far];
    for (const e of [-1, 1]) {
      const thing = standHere(house, X, middle, (e * Math.PI) / 2);
      for (const [k, y] of levels.entries()) {
        thing.box(long, 0.025, 0.36, board, 0, y - 0.025, 0.18);
        thing.box(long, 0.05, 0.012, steel, 0, y - 0.045, 0.365);
        for (const v of [0.29, 0.13])
          fillShelf(thing, house.name, {
            from: -long / 2 + 0.03,
            to: long / 2 - 0.03,
            y,
            v,
            high: 0.36,
            seed: 1 + i * 11 + k * 5 + (e > 0 ? 3 : 0),
          });
      }
      thing.box(long, 0.1, 0.34, steel, 0, 0, 0.17);
    }
    house.inner.box(0.03, LOW_SHELVES, long, steel, X, 0, middle);
    for (const Z of [near, far]) house.inner.box(0.76, LOW_SHELVES - 0.1, 0.03, board, X, 0, Z);
  }
  // along the walls to the west and east
  for (const [X, turn, from, to] of [
    [west + 0.04, Math.PI / 2, back + 3.2, front - 2.6],
    [east - 0.04, -Math.PI / 2, back + 3.2, front - 3],
  ]) {
    const thing = standHere(house, X, (from + to) / 2, turn);
    const long = to - from;
    for (const [k, y] of [0.14, 0.5, 0.86, 1.2].entries()) {
      thing.box(long, 0.025, 0.36, board, 0, y - 0.025, 0.18);
      fillShelf(thing, house.name, {
        from: -long / 2 + 0.03,
        to: long / 2 - 0.03,
        y,
        v: 0.24,
        high: 0.33,
        seed: 31 + k * 7 + (turn > 0 ? 2 : 0),
      });
    }
    for (let u = -long / 2; u <= long / 2 + 0.01; u += long / 6)
      thing.box(0.03, 1.55, 0.36, steel, u, 0, 0.18);
  }
}

/**
 * The counter by the door, with the till, wrapping paper and a stack of baskets.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function placeTill(house, X, Z) {
  const { box, add } = standHere(house, X, Z, 0);
  const [wood, top] = [house.paint('#a07a4e', { roughness: 0.6 }), house.paint('#5d6a62')];
  box(1.9, 0.84, 0.62, wood, 0, 0, 0);
  box(1.98, 0.04, 0.7, top, 0, 0.84, 0);
  const metal = house.paint('#6f7a78', { metalness: 0.4, roughness: 0.45 });
  box(0.42, 0.16, 0.42, metal, 0.45, 0.88, 0);
  box(0.4, 0.2, 0.24, metal, 0.45, 1.04, 0.05);
  box(0.36, 0.12, 0.05, house.paint('#e9e4d0'), 0.45, 1.25, 0.05);
  for (let i = 0; i < 20; i++)
    box(
      0.026,
      0.02,
      0.026,
      house.paint('#f0ece0'),
      0.31 + (i % 5) * 0.07,
      1.055 + (i >> 2) * 0.012,
      -0.1 - (i >> 2) * 0.02,
    );
  add(
    new THREE.CylinderGeometry(0.06, 0.06, 0.5, 14).rotateZ(Math.PI / 2),
    house.paint('#b99a6a'),
    -0.55,
    0.96,
    0,
  );
  const wire = house.paint('#a9adae', { metalness: 0.7, roughness: 0.35 });
  for (let i = 0; i < 6; i++) {
    const y = 0.1 + i * 0.07;
    for (const v of [-0.14, 0.14]) box(0.44, 0.012, 0.012, wire, -1.5, y + 0.16, v);
    for (const u of [-0.22, 0.22]) box(0.012, 0.012, 0.28, wire, -1.5 + u, y + 0.16, 0);
    for (let k = 0; k < 9; k++)
      for (const v of [-0.13, 0.13]) box(0.006, 0.17, 0.006, wire, -1.7 + k * 0.05, y, v);
  }
}

/**
 * The counter with cheese and meat at the back, with scales, and shelves with bread behind it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function placeCheese(house, X, Z) {
  const { box, add } = standHere(house, X, Z, 0);
  const white = house.paint('#eceade', { roughness: 0.4 });
  const steel = house.paint('#b7bbbc', { metalness: 0.7, roughness: 0.35 });
  box(4.6, 0.9, 0.7, white, 0, 0, 0);
  box(4.66, 0.04, 0.76, steel, 0, 0.9, 0);
  const cheeses = ['#b5793a', '#e2c468', '#d9b050', '#a8582f', '#c9665a', '#e8d9a8'];
  for (let i = 0; i < 12; i++)
    box(0.22, 0.09 + (i % 3) * 0.03, 0.2, house.paint(cheeses[(i * 5) % 6]), -2 + i * 0.26, 0.94, 0.08);
  // scales with a round dial
  box(0.3, 0.1, 0.3, white, 1.5, 0.94, 0);
  add(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20).rotateX(Math.PI / 2), white, 1.5, 1.22, 0);
  placeTable(house, X - 1, Z - 1.2, 0, [1.8, 0.4, 0.86], { colour: '#cfc6ae' });
  const bread = house.paint('#a8672f');
  for (const y of [1.3, 1.7]) {
    box(3.6, 0.03, 0.34, white, 0, y, -1.28);
    for (let i = 0; i < 13; i++) {
      const loaf = new THREE.SphereGeometry(0.12, 10, 6);
      loaf.scale(0.85, 0.6, 1.2);
      add(loaf, bread, -1.65 + i * 0.27, y + 0.09, -1.26);
    }
  }
}
