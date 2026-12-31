/**
 * @file The stone over the painter Per Deberitz in Borre churchyard: a stone from the beach, not hewn, with a bronze
 * cast of the palette he used the most. His friends raised it on 26 October 1946.
 *
 * Outline, palette and letters are measured in two photographs of 2021 at Wikimedia Commons.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { TOWN } from '../houses/town-records.js';
import { writeOnStone } from '../monuments/stone-letters.js';
import { STONE } from '../shading/masonry.js';

/** Metres for each dot in the photograph, and the dot that is the foot of the stone in the middle. */
const PAINTER_PHOTO = { metre: 0.00123, X: 870, Y: 1775 };

/** The outline of the stone in the photograph, clockwise from the lower left corner, which is in the ground. */
const PAINTER_OUTLINE = [
  ...[
    535, 1950, 525, 1720, 518, 1600, 500, 1300, 480, 1100, 470, 980, 430, 850, 388, 760, 380, 690, 400, 620,
  ],
  ...[450, 560, 560, 462, 700, 412, 830, 388, 880, 400, 950, 460, 1080, 570, 1150, 660, 1250, 730, 1310, 810],
  ...[1345, 920, 1340, 1050, 1330, 1200, 1290, 1330, 1200, 1500, 1130, 1610, 1100, 1720, 1090, 1950],
];

/** Dots in the close picture of the palette for each dot in the other, and its corner there. */
const PALETTE_PHOTO = { finer: 1.564, X: 980, Y: 950 };

/** The outline of the palette, from the tip of its hook, by way of the hole for the thumb. */
const PALETTE_OUTLINE = [
  ...[130, 550, 70, 500, 45, 400, 55, 300, 110, 200, 200, 120, 330, 70, 480, 57, 600, 75, 680, 120, 712, 180],
  ...[712, 238, 620, 262, 500, 290, 452, 302, 432, 330, 440, 352, 470, 364, 560, 362, 610, 360, 650, 342],
  ...[
    690, 345, 712, 385, 705, 430, 650, 500, 580, 540, 480, 542, 380, 525, 300, 500, 230, 483, 180, 490, 150,
    520,
  ],
];

/** The dabs of paint, as they lay when he had used the palette for the last time: the middle and the size. */
const PAINT_DABS = [
  [255, 150, 30],
  [335, 140, 40],
  [425, 118, 30],
  [490, 140, 32],
  [548, 195, 34],
  [195, 218, 38],
  [140, 272, 36],
  [155, 385, 42],
  [250, 415, 24],
  [312, 420, 28],
  [405, 432, 28],
];

/** The front of the stone, in metres from its middle. */
const PAINTER_FRONT = 0.15;

/** A place in the photograph as metres to the right and up on the stone. */
const onPainterStone = (x, y) => [
  (x - PAINTER_PHOTO.X) * PAINTER_PHOTO.metre,
  (PAINTER_PHOTO.Y - y) * PAINTER_PHOTO.metre,
];

/** A place in the close picture as metres to the right and up on the stone. */
const onPalette = (x, y) =>
  onPainterStone((x + PALETTE_PHOTO.X) / PALETTE_PHOTO.finer, (y + PALETTE_PHOTO.Y) / PALETTE_PHOTO.finer);

/**
 * An outline that bends softly through its points.
 *
 * @param {number[]} dots - across and down for each point
 * @param {Function} place - from dots to metres
 * @param {number} pieces - how many lines it is drawn with
 */
function softOutline(dots, place, pieces) {
  const points = [];
  for (let i = 0; i < dots.length; i += 2) points.push(new THREE.Vector2(...place(dots[i], dots[i + 1])));
  const curve = new THREE.CatmullRomCurve3(
    points.map(({ x, y }) => new THREE.Vector3(x, y, 0)),
    true,
    'centripetal',
  );
  return new THREE.Shape(curve.getPoints(pieces).map(({ x, y }) => new THREE.Vector2(x, y)));
}

/**
 * The stone, worn round by the sea, with a few shallow hollows.
 *
 * @param {Object} build - builder of the stone
 */
function raiseBeachStone(build) {
  const shape = new THREE.ExtrudeGeometry(softOutline(PAINTER_OUTLINE, onPainterStone, 90), {
    ...{ depth: 0.14, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelOffset: -0.05 },
    bevelSegments: 4,
  }).translate(0, 0, PAINTER_FRONT - 0.22);
  const points = shape.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const [X, Y, Z] = [points.getX(i), points.getY(i), points.getZ(i)];
    const isFlat = Z > PAINTER_FRONT - 0.005;
    const wave = isFlat ? 0 : Math.sin(X * 17 + Y * 11) * 0.012 + Math.sin(Y * 31 - Z * 40) * 0.007;
    points.setXYZ(i, X * (1 + wave), Y + wave * 0.6, Z);
  }
  shape.computeVertexNormals();
  build.add(shape, paint('#a3a5a5', { kind: STONE.boulder }), 0, 0, 0);
}

/**
 * The palette, with the dabs of paint and three brushes through the hole for the thumb.
 *
 * @param {Object} build - builder of the stone
 */
function fastenPalette(build) {
  const bronze = paint('#a8956a', { roughness: 0.55, metalness: 0.1 });
  const worn = paint('#8b8878', { roughness: 0.6 });
  const plate = new THREE.ExtrudeGeometry(softOutline(PALETTE_OUTLINE, onPalette, 110), {
    ...{ depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 },
  });
  build.add(plate, bronze, 0, 0, PAINTER_FRONT + 0.002);
  const random = createRandom(1880);
  const front = PAINTER_FRONT + 0.02;
  const size = PAINTER_PHOTO.metre / PALETTE_PHOTO.finer;
  for (const [x, y, wide] of PAINT_DABS)
    for (let i = 0; i < 7; i++) {
      const [dx, dy] = [(random() - 0.5) * wide * 1.3, (random() - 0.5) * wide * 1.3];
      const radius = wide * size * (0.25 + random() * 0.3);
      const dab = new THREE.IcosahedronGeometry(radius, 0).scale(1.3, 0.8, 0.9);
      build.add(dab, i % 3 ? bronze : worn, ...onPalette(x + dx, y + dy), front, 0, 0, random() * 3);
    }
  // the brushes stick out to the right, one a little higher than the next
  for (const [from, to, out] of [
    [[446, 338], [800, 240], 0.012],
    [[450, 350], [852, 262], 0.02],
    [[456, 322], [770, 232], 0.004],
  ]) {
    const [[x0, y0], [x1, y1]] = [onPalette(...from), onPalette(...to)];
    const [long, turn] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
    const brush = new THREE.CylinderGeometry(0.0125, 0.01, long, 9).rotateZ(turn - Math.PI / 2);
    build.add(brush, bronze, (x0 + x1) / 2, (y0 + y1) / 2, front + out);
    const tip = new THREE.CylinderGeometry(0.008, 0.015, 0.05, 9).rotateZ(turn - Math.PI / 2);
    build.add(tip, bronze, x1 + Math.cos(turn) * 0.02, y1 + Math.sin(turn) * 0.02, front + out);
  }
}

/** The words on the front: dots down in the photograph, height of a letter, and from and to. */
const PAINTER_WORDS = [
  ['PER DEBERITZ', 1085, 38, 692, 1185],
  ['1880 – 1945', 1163, 32, 795, 1070],
  ['DEN STORE', 1313, 32, 760, 1105],
  ['MALEREN', 1358, 32, 795, 1070],
  ['DEN KJÆRE', 1424, 32, 760, 1105],
  ['VENNEN', 1467, 32, 795, 1070],
];

/**
 * The words on the front, and the three on the back.
 *
 * @param {Object} build - builder of the stone
 */
function cutPainterWords(build) {
  const { metre } = PAINTER_PHOTO;
  const [top, middle, wide, high] = [1050, 940, 0.66, 0.56];
  const [X, Y] = onPainterStone(middle, top);
  const look = { wide, high, colour: '#5d5648', dots: 1400, font: '500 # Arial,sans-serif' };
  writeOnStone(
    build,
    { ...look, at: [X, Y - high / 2, PAINTER_FRONT + 0.003] },
    PAINTER_WORDS.map(([words, down, capital, from, to]) => [
      ...[words, (down - top) * metre, capital * metre],
      ...[(to - from) * metre, ((from + to) / 2 - middle) * metre],
    ]),
  );
  const behind = { ...look, wide: 0.6, high: 0.12, at: [0, 0.95, PAINTER_FRONT - 0.303], turn: Math.PI };
  writeOnStone(build, behind, [['REIST AV VENNER', 0.06, 0.045, 0.54]]);
}

/** The middle of the stone and how it is turned, from its file. */
const painterPlace = () => TOWN.find((house) => house.id == 'BORRE-329').buildings[0].box;

/**
 * True for the place of a grave that is this one, so that no other stone is set there.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 */
export function isPainterGrave(x, y) {
  const [east, north] = painterPlace();
  return Math.hypot(x - east, y - north) < 1.4;
}

/**
 * Raises the stone under the big tree.
 */
export function raisePainterStone() {
  const [x, y, angle] = painterPlace();
  const build = createBuilder(x, y, groundHeight(x, y) - 0.02, angle, sharedTile(x, y));
  raiseBeachStone(build);
  fastenPalette(build);
  cutPainterWords(build);
  build.obstruct(0, 0, 0.55, 0.2);
}
