/**
 * @file The fountain on Torget by Carl E. Paulsen, unveiled on 5 December 1954: a bear cub that plays with a ball on a
 * pillar, and four children on shelves around it. The basin is in fountain-basin.js.
 *
 * It follows postcards from the 1960s in Nasjonalbiblioteket and the photo in «Skulptur i Horten». The place and the
 * width of the basin are measured in the aerial photo of 18 May 1964.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { raiseFigure } from '../monuments/cast-figures.js';
import { fillBasin } from '../outdoors/basin-water.js';
import { FALLING, startFallingWater } from '../outdoors/falling-water.js';
import { STONE } from '../shading/masonry.js';
import { buildFountainBasin, FOUNTAIN_WATER_LEVEL } from './fountain-basin.js';
import { startHouse } from './drawn-house.js';

/** The dark, rough granite of the pillar, wet from the water. */
const FOUNTAIN_DARK_STONE = paint('#54504a', { kind: STONE.freshGranite, roughness: 0.6 });

/** Wet bronze, darker than the statues that stand dry. */
const FOUNTAIN_WET_BRONZE = paint('#443f33', {
  metalness: 0.5,
  roughness: 0.25,
  envMapIntensity: 0.9,
  vertexColors: true,
});

/** Height of the top of the pillar and half its width, and of the shelf where the children sit, in metres. */
const FOUNTAIN_COLUMN = { top: 2.22, half: 0.32, shelf: 1.17 };

/**
 * The child on each side of the pillar. The last one and the first one are side by side on the postcard from Mittet,
 * and the third one is beside the last one in «Skulptur i Horten». The second one is hardly seen in any picture.
 */
const FOUNTAIN_CHILDREN = [
  'fountain-child-lean',
  'fountain-child-bent',
  'fountain-child',
  'fountain-child-ear',
];

/**
 * One side of the pillar: a shelf with a curved bracket below, the child on it, and the water that runs down the stone
 * and drips from the shelf.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} spot - of the fountain: metres east and north, the direction and the height
 * @param {number} turn - which side of the pillar, in quarters of a turn
 * @param {Object} water - from startFallingWater
 */
function seatChild(build, spot, turn, water) {
  const around = (turn * Math.PI) / 2;
  const random = createRandom(63 + turn);
  const { top, half, shelf } = FOUNTAIN_COLUMN;
  const at = (out, Y, aside = 0) => [
    Math.sin(around) * out + Math.cos(around) * aside,
    Y,
    Math.cos(around) * out - Math.sin(around) * aside,
  ];
  build.box(0.32, 0.05, 0.3, FOUNTAIN_DARK_STONE, ...at(half + 0.14, shelf - 0.05), 0, around);
  build.box(half * 2 + 0.05, 0.05, 0.05, FOUNTAIN_DARK_STONE, ...at(half + 0.01, shelf - 0.05), 0, around);
  const bracket = new THREE.Shape();
  bracket.moveTo(0, 0);
  bracket.lineTo(0.27, 0);
  bracket.quadraticCurveTo(0.07, -0.12, 0, -0.52);
  const stone = new THREE.ExtrudeGeometry(bracket, { depth: 0.2, bevelEnabled: false, curveSegments: 8 });
  stone.translate(half, 0, -0.1).rotateY(around - Math.PI / 2);
  build.add(stone, FOUNTAIN_DARK_STONE, 0, shelf - 0.05, 0);

  const [x, y, angle, base] = spot;
  const [X, , Z] = at(half, 0);
  const seat = [
    x + X * Math.cos(angle) + Z * Math.sin(angle),
    y + X * Math.sin(angle) - Z * Math.cos(angle),
    base + shelf,
  ];
  raiseFigure(FOUNTAIN_CHILDREN[turn], seat, angle + around, 1, FOUNTAIN_WET_BRONZE);
  // most of it runs down near the corners, slower than it would fall
  for (let i = 0; i < 9; i++) {
    const aside = (i % 2 ? 1 : -1) * (half - 0.015 - random() * random() * 0.25);
    const level = Math.abs(aside) < 0.19 ? shelf : FOUNTAIN_WATER_LEVEL;
    const from = at(half + 0.008, top, aside);
    const pull = [0, -2.2 - random(), 0];
    water.jet({ from, speed: [0, -0.35, 0], pull, level, count: 16, uneven: 6, wide: 0.014, stray: 0.04 });
  }
  for (let i = 0; i < 4; i++) {
    const from = at(half + 0.2 + random() * 0.1, shelf - 0.05, (random() - 0.5) * 0.24);
    const hit = water.jet({ from, speed: [0, -0.1, 0], level: FOUNTAIN_WATER_LEVEL, count: 4, stray: 0.05 });
    water.splash(hit, 4, 0.05);
  }
}

/**
 * The jets from the nozzle on the ball. Some fall down over the bear, and the others reach out into the basin.
 *
 * @param {Object} water - from startFallingWater
 * @param {number} from - the height of the nozzle
 */
function throwWater(water, from) {
  for (let i = 0; i < 22; i++) {
    const turn = i * 2.4;
    const isShort = i % 3 == 0;
    const reach = isShort ? 0.35 + (i % 4) * 0.07 : 1 + (i % 7) * 0.2;
    const rise = isShort ? 2.6 : 3.6 + (i % 4) * 0.35;
    const seconds = Math.sqrt((2 * (from - FOUNTAIN_WATER_LEVEL + rise)) / FALLING);
    const hit = water.jet({
      from: [0, from, 0],
      speed: [(Math.cos(turn) * reach) / seconds, rise / seconds, (Math.sin(turn) * reach) / seconds],
      ...{ level: FOUNTAIN_WATER_LEVEL, count: 70, stray: 0.11 },
    });
    water.splash(hit, 16, 0.14, 0.12);
  }
}

/**
 * The splashes where the water from the pillar hits the basin.
 *
 * @param {Object} water - from startFallingWater
 * @param {Function} random - from createRandom
 */
function splashAtFoot(water, random) {
  for (let i = 0; i < 70; i++) {
    const turn = random() * Math.PI * 2;
    const far = 0.46 + random() * 0.2;
    water.splash([Math.cos(turn) * far, FOUNTAIN_WATER_LEVEL, Math.sin(turn) * far], 3, 0.1);
  }
}

/**
 * Builds the fountain.
 */
export function buildFountain() {
  const { build, length, deep, box } = startHouse('HORTEN-063');
  const [x, y, angle, , , base] = box;
  const radius = length / 2;
  buildFountainBasin(build, radius, deep);
  const surface = new THREE.CircleGeometry(radius - 0.34, 48);
  fillBasin([x, y], base + FOUNTAIN_WATER_LEVEL, surface, {
    reach: radius - 0.3,
    foot: 0.46,
    colour: '#2f4649',
  });
  const random = createRandom(1954);
  const water = startFallingWater([x, y, angle, base], random);
  const { top, half } = FOUNTAIN_COLUMN;
  build.box(half * 2, top - 0.2, half * 2, FOUNTAIN_DARK_STONE, 0, 0.2, 0);
  // a plinth in the water
  build.box(0.8, 0.12, 0.8, FOUNTAIN_DARK_STONE, 0, 0.66, 0);
  for (const turn of FOUNTAIN_CHILDREN.keys()) seatChild(build, [x, y, angle, base], turn, water);
  // on the postcard from Mittet the head of the bear is to the left, and its hind legs to the right
  raiseFigure('bear-cub', [x, y, base + top - 0.02], angle - 1.48, 0.86, FOUNTAIN_WET_BRONZE);
  throwWater(water, top + 0.85);
  splashAtFoot(water, random);
  water.finish(4.5);
  build.obstruct(0, 0, radius + 0.1, radius * 0.45);
  build.obstruct(0, 0, radius * 0.45, radius + 0.1);
  build.obstruct(0, 0, radius * 0.78, radius * 0.78);
}
