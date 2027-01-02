/**
 * @file The corner of Alfred Berg's grocery by Torget (HORTEN-033): the yellow door below the balcony, the signs, and
 * the small things on the walls. The house itself is built from its file, and the shop is in alfred-berg-shop.js.
 *
 * The corner follows Wideroe's colour photo of 30 September 1964. The bulging lattice of the balcony and the black
 * signs by the door are from a street photo from before 1930.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { cutCornerWall } from '../houses/cut-corners.js';
import { drawTownWindow, drawingBoard } from '../houses/front-board.js';
import { TOWN } from '../houses/town-records.js';
import { furnishAlfredBerg } from './alfred-berg-shop.js';
import { startHouse } from './drawn-house.js';

/** Wrought iron of the balcony. */
const BERG_IRON = paint('#25292a', { roughness: 0.6 });

/** The stone of the two steps at the corner. */
const BERG_STEP = paint('#a09d94', { kind: 5 });

/** The balcony: height of its floor, half its width and how far it reaches out, and its side seen from the end. */
const BERG_BALCONY = {
  floor: 3.62,
  half: 1.3,
  out: 0.95,
  // height above the floor, and how far the lattice bulges
  bulge: [
    [0, -0.06],
    [0.2, 0.1],
    [0.42, 0.13],
    [0.64, 0.05],
    [0.86, -0.04],
  ],
};

/**
 * A plate with words on it.
 *
 * @param {number[]} size - pixels across and down
 * @param {string} ground - colour of the plate
 * @param {Array[]} words - text, font, colour, and how far down, from 0 to 1
 * @param {string} [edge] - colour of a line along the edge
 */
function bergPlate([wide, high], ground, words, edge) {
  const map = canvasTexture(wide, high, (c) => {
    c.fillStyle = ground;
    c.fillRect(0, 0, wide, high);
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = 4;
      c.strokeRect(7, 7, wide - 14, high - 14);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [text, font, colour, down] of words) {
      c.font = font;
      c.fillStyle = colour;
      c.fillText(text, wide / 2, high * down, wide - 34);
    }
  });
  return standardMaterial({ map, roughness: 0.18 });
}

/**
 * Hangs a flat plate on a front.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} place - from, to, lower and upper edge
 * @param {THREE.Material} material - what is on it
 * @param {number} [out] - metres in front of the wall
 */
function hangBergPlate({ house, box, point, turn }, [from, to, low, high], material, out = 0.1) {
  box(from, to, low, high, 0.04, BERG_IRON, out - 0.025);
  const [X, Y, Z] = point((from + to) / 2, (low + high) / 2, out);
  house.build.add(new THREE.PlaneGeometry(to - from, high - low), material, X, Y, Z, 0, turn, 0);
}

/**
 * The balcony above the door, with crossing bars that bulge in front.
 *
 * @param {Object} build - of the cut corner, with Z outwards
 */
function hangLatticeBalcony(build) {
  const { floor, half, out, bulge } = BERG_BALCONY;
  const slab = paint('#8b8a84', { kind: 5 });
  const moulding = paint('#dcdcd3');
  build.box(2 * half + 0.1, 0.1, out + 0.05, slab, 0, floor - 0.1, out / 2);
  build.box(2 * half - 0.1, 0.1, out - 0.08, moulding, 0, floor - 0.2, out / 2 - 0.04);
  build.box(2 * half - 0.3, 0.08, out - 0.25, moulding, 0, floor - 0.28, out / 2 - 0.12);
  const top = floor + bulge.at(-1)[0];
  const bar = (from, to) => {
    const [dx, dy, dz] = to.map((value, i) => value - from[i]);
    const long = Math.hypot(dx, dy, dz);
    const middle = from.map((value, i) => value + (to[i] - value) / 2);
    const rod = new THREE.BoxGeometry(0.014, long, 0.014);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(dx / long, dy / long, dz / long),
    );
    rod.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    build.add(rod, BERG_IRON, ...middle);
  };
  // the front: each bar climbs along the bulge, and goes as far sideways as it goes up
  const high = bulge.at(-1)[0];
  for (const way of [-1, 1])
    for (let start = -half - high; start < half + high; start += 0.145)
      for (let i = 0; i < bulge.length - 1; i++) {
        const [[y0, z0], [y1, z1]] = [bulge[i], bulge[i + 1]];
        const [x0, x1] = [way * (start + y0), way * (start + y1)];
        if (Math.max(Math.abs(x0), Math.abs(x1)) > half) continue;
        bar([x0, floor + y0, out + z0], [x1, floor + y1, out + z1]);
      }
  for (const side of [-1, 1]) {
    for (const way of [-1, 1])
      for (let start = -high; start < out + high; start += 0.145) {
        const ends = [0, high].map((y) => (way > 0 ? start + y : start + high - y));
        const clipped = ends.map((z) => Math.min(out - 0.05, Math.max(0.02, z)));
        const rise = (z) => (way > 0 ? z - start : start + high - z);
        if (clipped[0] == clipped[1]) continue;
        bar(
          [side * half, floor + rise(clipped[0]), clipped[0]],
          [side * half, floor + rise(clipped[1]), clipped[1]],
        );
      }
    build.box(0.045, 0.04, out, BERG_IRON, side * half, top, out / 2);
    build.box(0.045, high + 0.05, 0.045, BERG_IRON, side * half, floor, out - 0.05);
  }
  build.box(2 * half + 0.05, 0.05, 0.07, BERG_IRON, 0, top, out - 0.04);
}

/**
 * The corner: steps, the frame of the door, the signs beside and above it, and the balcony with its window.
 *
 * @param {Object} corner - from cutCornerWall
 */
function dressBergCorner(corner) {
  const board = drawingBoard(corner, 'l1');
  const { box, pavement, long } = board;
  const white = paint('#e8e8e0');
  const middle = long / 2;
  for (const side of [-1, 1]) {
    const edge = middle + side * 0.77;
    box(edge - 0.07, edge + 0.07, 0.1, 2.72, 0.12, white, 0.04);
  }
  box(middle - 0.84, middle + 0.84, 2.6, 2.74, 0.14, white, 0.05);
  const low = pavement(middle);
  for (let i = 0; 0.11 - i * 0.17 > low + 0.03 && i < 4; i++)
    box(middle - 0.95, middle + 0.95, low - 0.4, 0.11 - i * 0.17, 0.34, BERG_STEP, 0.17 + i * 0.3);
  const gold = '#dcc07a';
  hangBergPlate(
    board,
    [middle - 1.15, middle + 1.15, 2.78, 3.18],
    bergPlate([768, 128], '#17191a', [['ALFRED BERG', '700 84px Georgia,serif', gold, 0.54]], gold),
  );
  const plate = bergPlate(
    [192, 576],
    '#141617',
    [
      ['Alfred', 'italic 700 50px Georgia,serif', '#ece6d2', 0.12],
      ['Berg', 'italic 700 58px Georgia,serif', '#ece6d2', 0.23],
      ['FINERE', '700 28px Arial,sans-serif', gold, 0.38],
      ['KOLONIAL', '700 28px Arial,sans-serif', gold, 0.45],
      ['KAFFE', '600 24px Arial,sans-serif', '#ece6d2', 0.66],
      ['TE', '600 24px Arial,sans-serif', '#ece6d2', 0.73],
      ['DELIKATESSER', '600 22px Arial,sans-serif', '#ece6d2', 0.8],
    ],
    '#8f2a24',
  );
  hangBergPlate(board, [0.1, 0.6, 0.95, 2.45], plate);
  hangBergPlate(board, [long - 0.6, long - 0.1, 0.95, 2.45], plate);
  box(-0.02, long + 0.02, 3.35, 3.5, 0.08, white, 0.04);
  drawTownWindow(board, [middle, BERG_BALCONY.floor + 0.12, 1, 2], 'hood', white);
  hangLatticeBalcony(corner.build);
}

/**
 * What hangs on the side towards Apotekergata: small panes at the top of the windows, a poster, letters on the glass
 * above a yellow field, and two pennants by the dark door.
 *
 * @param {Object} house - from startHouse, with its cut corner
 * @param {Object} fronts - the fronts in the file
 */
function dressBergWalls(house, fronts) {
  const white = paint('#e8e8e0');
  for (const key of ['l1', 'g-1']) {
    const { box } = drawingBoard(house, key);
    for (const [kind, from, to] of fronts[key].shop.openings) {
      if (kind != 'W' || (key == 'l1' && from > 9)) continue;
      const count = Math.round((to - from) / 0.34);
      for (let i = 1; i < count; i++) {
        const at = from + ((to - from) * i) / count;
        box(at - 0.018, at + 0.018, 2.24, 2.83, 0.04, white, 0.1);
      }
    }
  }
  const side = drawingBoard(house, 'g-1');
  const poster = bergPlate([192, 448], '#eeeae0', [
    ['V', '900 190px Arial,sans-serif', '#b8322a', 0.3],
    ['UKENS', '700 36px Arial,sans-serif', '#2b2622', 0.66],
    ['TILBUD', '700 36px Arial,sans-serif', '#2b2622', 0.76],
  ]);
  hangBergPlate(side, [2.86, 3.3, 0.7, 2.2], poster);
  hangBergPlate(
    side,
    [6.84, 7.12, 0.7, 2.1],
    bergPlate([96, 448], '#c9c6ba', [['KAFFE', '700 26px Arial,sans-serif', '#2b2622', 0.2]]),
  );
  side.box(5.2, 6.7, 0.58, 1.16, 0.03, paint('#cf9f2c', { roughness: 0.4 }), 0.11);
  const letters = canvasTexture(512, 128, (c) => {
    c.font = '900 118px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#f4f1e6';
    c.fillText('KAFFE', 256, 70, 490);
  });
  const glass = standardMaterial({ map: letters, transparent: true, alphaTest: 0.4, roughness: 0.4 });
  const [X, Y, Z] = side.point(5.95, 1.72, 0.115);
  house.build.add(new THREE.PlaneGeometry(1.35, 0.42), glass, X, Y, Z, 0, side.turn, 0);
  // pennants on two sticks
  for (const [at, colour] of [
    [3.36, '#c9466a'],
    [4.44, '#b8322a'],
  ]) {
    side.box(at - 0.012, at + 0.012, 1.7, 2.5, 0.024, white, 0.3);
    house.build.face(
      paint(colour, { side: 2 }),
      side.point(at, 2.46, 0.3),
      side.point(at, 2.08, 0.3),
      side.point(at + 0.42, 2.27, 0.36),
    );
  }
}

/**
 * Builds what the file of the house does not tell: the corner with its door, and the shop behind it.
 */
export function buildAlfredBerg() {
  const { parts } = TOWN.find(({ id }) => id == 'HORTEN-033').buildings[0];
  const house = { ...startHouse('HORTEN-033'), cut: parts.cut };
  const corner = cutCornerWall(house);
  dressBergCorner(corner);
  dressBergWalls(house, parts.fronts);
  furnishAlfredBerg(house, corner.box);
}
