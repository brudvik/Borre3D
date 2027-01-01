/**
 * @file The stone for Ole Rasmussen Apeness, a man of Eidsvoll, under the old trees where the road to Skoppum leaves
 * the road to Falkensten. It was raised in May 1958, and Torolf Hoff photographed it.
 */
import { canvasTexture, linearColour, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { startHouse } from '../horten/drawn-house.js';
import { figureShape } from './cast-figures.js';
import { plantPansies } from './pansy-bed.js';
import { writeOnStone } from './stone-letters.js';
import { layWreath, slopeAround } from './wreaths.js';

/** Half the width and half the depth of the pillar at the ground and at the top, and its height, in metres. */
const APENESS_PILLAR = { foot: [0.36, 0.27], top: [0.195, 0.15], high: 3.85 };

/** The hollow for the portrait: half its width, its lower and upper edge, and its depth. */
const PORTRAIT_HOLLOW = { half: 0.171, low: 1.722, high: 2.111, deep: 0.034 };

/** The lines on the stone: the words, the height of their middle, the height of a capital letter, and their width. */
const APENESS_WORDS = [
  ['EIDSVOLDSMANNEN', 2.21, 0.044, 0.44],
  ['OLE RASMUSSEN APENESS', 1.617, 0.034, 0.485],
  ['1765 – 1859', 1.553, 0.026, 0.18],
];

/** The bands that are cut smooth for the words, across the whole front: the height of their middle, and how high. */
const APENESS_BANDS = [
  [2.21, 0.088],
  [1.588, 0.14],
];

/**
 * Half the width or half the depth of the pillar at a height.
 *
 * @param {number} side - 0 for the width, 1 for the depth
 * @param {number} Y - metres above the ground
 */
const pillarHalf = (side, Y) =>
  APENESS_PILLAR.foot[side] +
  ((APENESS_PILLAR.top[side] - APENESS_PILLAR.foot[side]) * Y) / APENESS_PILLAR.high;

/**
 * Granite that is hewn with a point: short pits side by side, each with a light upper edge. It covers half a metre.
 */
function chiselMarks() {
  const next = createRandom(1859);
  const map = canvasTexture(512, 512, (c, width, height) => {
    c.fillStyle = '#b9b2aa';
    c.fillRect(0, 0, width, height);
    c.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const [x, y, turn, long] = [next() * width, next() * height, 0.9 + next() * 1.3, 4 + next() * 9];
      const wide = 3 + next() * 3.5;
      const depth = 0.25 + next() * 0.45;
      // drawn on all sides of the edge, so that the pattern goes on from one tile to the next
      for (const dx of [-width, 0, width])
        for (const dy of [-height, 0, height]) {
          if (Math.abs(x + dx - width / 2) > 280 || Math.abs(y + dy - height / 2) > 280) continue;
          for (const [shift, tone] of [
            [-2, `rgba(238,232,226,${depth})`],
            [1.5, `rgba(84,76,72,${depth * 0.8})`],
          ]) {
            c.strokeStyle = tone;
            c.lineWidth = wide * 0.6;
            c.beginPath();
            c.moveTo(x + dx + shift, y + dy + shift);
            c.lineTo(x + dx + shift + Math.cos(turn) * long, y + dy + shift + Math.sin(turn) * long);
            c.stroke();
          }
        }
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = 8;
  return map;
}

/**
 * A flat side of the stone, with the marks of the chisel in the same size on all of them.
 *
 * @param {Object} build - builder of the monument
 * @param {THREE.Material} material - of the stone
 * @param {number[][]} corners - four corners, counterclockwise from the outside
 */
function stoneSide(build, material, corners) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3));
  const isLevel = corners.every(([, Y]) => Y == corners[0][1]);
  const places = corners.flatMap(([X, Y, Z]) => (isLevel ? [X, Z] : [X + Z, Y]));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(places, 2));
  shape.setIndex([0, 1, 2, 0, 2, 3]);
  shape.computeVertexNormals();
  build.add(shape, material, 0, 0, 0);
}

/**
 * The pillar of granite, rough from the chisel, with the hollow for the portrait.
 *
 * @param {Object} build - builder of the monument
 */
function hewPillar(build) {
  const map = chiselMarks();
  const rough = standardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.006,
    color: linearColour('#c6c0b6'),
    roughness: 0.95,
  });
  const smooth = paint('#8f8982', { roughness: 0.8 });
  const { half, low, high, deep } = PORTRAIT_HOLLOW;
  const [foot, top] = [-0.45, APENESS_PILLAR.high];
  const front = (X, Y, inwards = 0) => [X, Y, pillarHalf(1, Y) - inwards];
  const edge = (side, Y) => side * pillarHalf(0, Y);
  stoneSide(build, rough, [
    front(edge(-1, foot), foot),
    front(edge(1, foot), foot),
    front(edge(1, low), low),
    front(edge(-1, low), low),
  ]);
  stoneSide(build, rough, [
    front(edge(-1, high), high),
    front(edge(1, high), high),
    front(edge(1, top), top),
    front(edge(-1, top), top),
  ]);
  stoneSide(build, rough, [
    front(edge(-1, low), low),
    front(-half, low),
    front(-half, high),
    front(edge(-1, high), high),
  ]);
  stoneSide(build, rough, [
    front(half, low),
    front(edge(1, low), low),
    front(edge(1, high), high),
    front(half, high),
  ]);
  // the back and the sides of the hollow
  stoneSide(build, smooth, [
    front(-half, low, deep),
    front(half, low, deep),
    front(half, high, deep),
    front(-half, high, deep),
  ]);
  stoneSide(build, smooth, [
    front(-half, low),
    front(half, low),
    front(half, low, deep),
    front(-half, low, deep),
  ]);
  stoneSide(build, smooth, [
    front(half, high),
    front(-half, high),
    front(-half, high, deep),
    front(half, high, deep),
  ]);
  stoneSide(build, smooth, [
    front(-half, high),
    front(-half, low),
    front(-half, low, deep),
    front(-half, high, deep),
  ]);
  stoneSide(build, smooth, [
    front(half, low),
    front(half, high),
    front(half, high, deep),
    front(half, low, deep),
  ]);
  const back = (X, Y) => [X, Y, -pillarHalf(1, Y)];
  for (const side of [-1, 1]) {
    const corners = [
      front(edge(side, foot), foot),
      back(edge(side, foot), foot),
      back(edge(side, top), top),
      front(edge(side, top), top),
    ];
    stoneSide(build, rough, side > 0 ? corners : corners.reverse());
  }
  stoneSide(build, rough, [
    back(edge(1, foot), foot),
    back(edge(-1, foot), foot),
    back(edge(-1, top), top),
    back(edge(1, top), top),
  ]);
  stoneSide(build, rough, [
    front(edge(-1, top), top),
    front(edge(1, top), top),
    back(edge(1, top), top),
    back(edge(-1, top), top),
  ]);
}

/**
 * The letters, on two pale bands that are cut smooth, as in the photo in «Skulptur i Horten».
 *
 * @param {Object} build - builder of the monument
 */
function cutWords(build) {
  const lean = Math.atan((APENESS_PILLAR.foot[1] - APENESS_PILLAR.top[1]) / APENESS_PILLAR.high);
  const band = paint('#bdb6ab', { roughness: 0.8 });
  for (const [Y, high] of APENESS_BANDS) {
    const wide = 2 * pillarHalf(0, Y) - 0.012;
    build.box(wide, high, 0.006, band, 0, Y - high / 2, pillarHalf(1, Y) - 0.001, -lean);
  }
  for (const [words, Y, capital, wide] of APENESS_WORDS) {
    const Z = pillarHalf(1, Y);
    const field = { wide: wide + 0.03, high: capital * 1.6, at: [0, Y, Z + 0.004], tilt: lean, dots: 1700 };
    writeOnStone(build, { ...field, colour: '#33302d', font: '600 # Arial,sans-serif' }, [
      [words, capital * 0.8, capital, wide],
    ]);
  }
}

/**
 * Bronze after six years outdoors, from the hollows, which are dark, to what turns towards the sky. It was pale when it
 * was new.
 */
function youngBronze() {
  const map = canvasTexture(4, 128, (c, width, height) => {
    const tones = c.createLinearGradient(0, height, 0, 0);
    for (const [at, tone] of [
      [0, '#2f2a20'],
      [0.35, '#5e533d'],
      [0.7, '#93825f'],
      [1, '#c4b18a'],
    ])
      tones.addColorStop(at, tone);
    c.fillStyle = tones;
    c.fillRect(0, 0, width, height);
  });
  return standardMaterial({ map, metalness: 0.2, roughness: 0.42 });
}

/**
 * The portrait, with places in the texture of the bronze from how far each point stands out and how it turns. The stone
 * stands in the shade of the trees, where the light alone would not show the face.
 */
function modelledRelief() {
  const shape = figureShape('apeness-relief').clone();
  const { position, normal, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const turned = normal.getX(i) * -0.35 + normal.getY(i) * 0.6 + normal.getZ(i) * 0.7;
    const out = Math.min(1, Math.max(0, position.getZ(i) / 0.06));
    uv.setXY(i, 0.5, Math.min(0.98, Math.max(0.02, turned * 0.72 + out * 0.3 - 0.08)));
  }
  return shape;
}

/**
 * Raises the stone.
 */
export function raiseApenesStone() {
  const { build, box } = startHouse('HORTEN-392');
  hewPillar(build);
  cutWords(build);
  const { low, deep } = PORTRAIT_HOLLOW;
  const Z = pillarHalf(1, low) - deep + 0.002;
  // it stands on the lower edge of the hollow
  build.add(modelledRelief(), youngBronze(), 0, low + 0.003, Z);
  const level = slopeAround(box);
  plantPansies(build, level);
  layWreath(build, [0.05, level(0.05, 0.62) + 0.06, 0.62], 0);
  build.obstruct(0, 0, 1.3, 1.3);
}
