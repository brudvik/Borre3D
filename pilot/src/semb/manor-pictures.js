/**
 * @file Drawn surfaces for the rooms at Semb: parquet, tiles, carpets and paintings. All of them are made up.
 */
import { indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { hangPicture } from '../indoors/furniture.js';

/** Pictures that repeat over a floor, by name. */
const floorPictures = {};

/** What draws each floor, one metre by one metre. */
const FLOOR_ARTISTS = {
  /** Oak in squares of four staves, laid by turns along and across. */
  parquet: (c, size) => {
    const random = createRandom(1825);
    c.fillStyle = '#5d4023';
    c.fillRect(0, 0, size, size);
    const [side, stave] = [size / 4, size / 16];
    for (let i = 0; i < 16; i++)
      for (let k = 0; k < 4; k++) {
        const [x, y] = [(i % 4) * side, (i >> 2) * side];
        c.fillStyle = `hsl(${28 + random() * 4}, 42%, ${33 + random() * 8}%)`;
        if ((i + (i >> 2)) % 2) c.fillRect(x + 0.5, y + k * stave + 0.5, side - 1, stave - 1);
        else c.fillRect(x + k * stave + 0.5, y + 0.5, stave - 1, side - 1);
      }
  },
  /** Black and white tiles, two for each metre. */
  marble: (c, size) => {
    for (const [x, y, colour] of [
      [0, 0, '#d8d4c8'],
      [1, 0, '#4c4b49'],
      [0, 1, '#4c4b49'],
      [1, 1, '#d8d4c8'],
    ]) {
      c.fillStyle = colour;
      c.fillRect((x * size) / 2, (y * size) / 2, size / 2 - 1, size / 2 - 1);
    }
  },
  /** Scrubbed boards. */
  boards: (c, size) => {
    for (let i = 0; i < 6; i++) {
      c.fillStyle = `hsl(36, 34%, ${56 + ((i * 5) % 4) * 2}%)`;
      c.fillRect((i * size) / 6, 0, size / 6 - 1.5, size);
    }
  },
};

/**
 * A picture that repeats over a floor, one for each metre.
 *
 * @param {'parquet'|'marble'|'boards'} kind - of the floor
 */
export function manorFloor(kind) {
  if (!floorPictures[kind]) {
    const map = canvasTexture(256, 256, (c, size) => FLOOR_ARTISTS[kind](c, size));
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    floorPictures[kind] = map;
  }
  return floorPictures[kind];
}

/**
 * A knotted carpet with a border and a pattern.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} middle - X and Z
 * @param {number[]} size - along X and along Z
 * @param {string[]} colours - of the ground, the border and the pattern
 */
export function layKnottedCarpet(house, [X, Z], [long, wide], [ground, border, pattern]) {
  const map = canvasTexture(256, Math.round((256 * wide) / long), (c, w, h) => {
    c.fillStyle = border;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ground;
    c.fillRect(20, 20, w - 40, h - 40);
    c.strokeStyle = pattern;
    c.lineWidth = 3;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.strokeRect(27, 27, w - 54, h - 54);
    c.fillStyle = pattern;
    for (let x = 46; x < w - 40; x += 28)
      for (let y = 44; y < h - 38; y += 26) {
        c.save();
        c.translate(x + ((y / 26) & 1 ? 12 : 0), y);
        c.rotate(Math.PI / 4);
        c.fillRect(-5, -5, 10, 10);
        c.restore();
      }
    c.fillStyle = border;
    c.beginPath();
    c.ellipse(w / 2, h / 2, w * 0.17, h * 0.2, 0, 0, 7);
    c.fill();
    c.stroke();
  });
  const carpet = new THREE.PlaneGeometry(long, wide);
  carpet.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  house.inner.add(carpet, indoorPicture(house.name, map), X, (house.look.floor ?? 0) + 0.034, Z);
}

/** The paintings: sky, hills, water or fields, and what stands in front. */
const OIL_PAINTINGS = [
  { sky: ['#c9d3d4', '#eadfc0'], hills: '#6f7f7c', plain: '#a9b8b6', front: '#4f5a3a', trees: true },
  { sky: ['#8fa9b8', '#e6dcc4'], hills: '#54655c', plain: '#b9a55e', front: '#6d6a35', trees: true },
  { sky: ['#6c7680', '#d8b98a'], hills: '#3d454c', plain: '#7d8c93', front: '#2f3430', trees: false },
];

/**
 * An oil painting of a landscape in a golden frame.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} number - which of the paintings
 * @param {number[]} [size] - width and height in metres
 */
export function hangLandscape(house, X, Z, turn, number, [width, height] = [1.1, 0.75]) {
  const { sky, hills, plain, front, trees } = OIL_PAINTINGS[number % OIL_PAINTINGS.length];
  const random = createRandom(1910 + number);
  const map = canvasTexture(256, Math.round((256 * height) / width), (c, w, h) => {
    const light = c.createLinearGradient(0, 0, 0, h * 0.55);
    light.addColorStop(0, sky[0]);
    light.addColorStop(1, sky[1]);
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    const land = (colour, base, rough) => {
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 8)
        c.lineTo(x, h * base - Math.sin(x / 37 + number) * h * rough - random() * h * 0.012);
      c.lineTo(w, h);
      c.fill();
    };
    land(hills, 0.52, 0.06);
    land(plain, 0.6, 0.004);
    land(front, 0.82, 0.03);
    if (trees)
      for (let i = 0; i < 90; i++) {
        c.fillStyle = `hsl(${72 + random() * 30}, 30%, ${16 + random() * 16}%)`;
        const [x, y] = [w * (0.12 + random() * 0.2), h * (0.28 + random() * 0.4)];
        c.beginPath();
        c.arc(x, y, 3 + random() * 6, 0, 7);
        c.fill();
      }
  });
  hangPicture(house, X, Z, turn, map, { width, height, y: 1.45, frame: '#a88a4a' });
}
