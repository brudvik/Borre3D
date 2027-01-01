/**
 * @file The fountain on Torget by Carl E. Paulsen, unveiled on 5 December 1954: a bear cub that plays with a ball on a
 * pillar, and four children on shelves around it. The basin is in fountain-basin.js.
 *
 * It follows postcards from the 1960s in Nasjonalbiblioteket and the photo in «Skulptur i Horten». The place and the
 * width of the basin are measured in the aerial photo of 18 May 1964.
 */
import { paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { raiseFigure } from '../monuments/cast-figures.js';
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

/** Water in the air. */
const FOUNTAIN_SPRAY = standardMaterial({
  color: '#eef5f6',
  transparent: true,
  opacity: 0.38,
  roughness: 0.2,
  depthWrite: false,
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
 * A thin jet of water.
 *
 * @param {Object} build - from createBuilder
 * @param {Function} way - X, Y and Z at a share of the way, from 0 to 1
 */
export function layJet(build, way) {
  const points = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => new THREE.Vector3(...way(u)));
  const jet = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.0075, 5);
  build.add(jet, FOUNTAIN_SPRAY, 0, 0, 0);
}

/**
 * One side of the pillar: a shelf with a curved bracket below, the child on it, and the water that runs down the stone
 * and drips from the shelf.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} spot - of the fountain: metres east and north, the direction and the height
 * @param {number} turn - which side of the pillar, in quarters of a turn
 */
function seatChild(build, spot, turn) {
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
  // most of it runs down near the corners
  for (let i = 0; i < 6; i++) {
    const aside = (i % 2 ? 1 : -1) * (half - 0.015 - random() * random() * 0.25);
    const end = Math.abs(aside) < 0.19 ? shelf : FOUNTAIN_WATER_LEVEL;
    layJet(build, (u) => at(half + 0.004, top + (end - top) * u, aside + Math.sin(u * 9 + i) * 0.006));
  }
  for (let i = 0; i < 3; i++) {
    const [out, aside] = [half + 0.2 + random() * 0.1, (random() - 0.5) * 0.24];
    layJet(build, (u) => at(out, shelf - 0.06 + (FOUNTAIN_WATER_LEVEL - shelf + 0.06) * u, aside));
  }
}

/**
 * The jets from the nozzle on the ball. Some fall down over the bear, and the others reach out into the basin.
 *
 * @param {Object} build - from createBuilder
 * @param {number} from - the height of the nozzle
 */
function throwWater(build, from) {
  for (let i = 0; i < 22; i++) {
    const turn = i * 2.4;
    const isShort = i % 3 == 0;
    const reach = isShort ? 0.35 + (i % 4) * 0.07 : 1 + (i % 7) * 0.2;
    const rise = isShort ? 2.6 : 3.6 + (i % 4) * 0.35;
    const fall = from - FOUNTAIN_WATER_LEVEL + rise;
    layJet(build, (u) => {
      const Y = from + rise * u - fall * u * u;
      return [Math.cos(turn) * reach * u, Y, Math.sin(turn) * reach * u];
    });
  }
}

/**
 * The splashes where the water from the pillar hits the basin.
 *
 * @param {Object} build - from createBuilder
 */
function splashAtFoot(build) {
  const random = createRandom(1954);
  for (let i = 0; i < 44; i++) {
    const turn = random() * Math.PI * 2;
    const [from, out, high] = [0.46 + random() * 0.24, 0.04 + random() * 0.1, 0.05 + random() * 0.09];
    layJet(build, (u) => {
      const far = from + out * u;
      return [Math.cos(turn) * far, FOUNTAIN_WATER_LEVEL + high * 4 * u * (1 - u), Math.sin(turn) * far];
    });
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
  const { top, half } = FOUNTAIN_COLUMN;
  build.box(half * 2, top - 0.2, half * 2, FOUNTAIN_DARK_STONE, 0, 0.2, 0);
  // a plinth in the water
  build.box(0.8, 0.12, 0.8, FOUNTAIN_DARK_STONE, 0, 0.66, 0);
  for (const turn of FOUNTAIN_CHILDREN.keys()) seatChild(build, [x, y, angle, base], turn);
  // on the postcard from Mittet the head of the bear is to the left, and its hind legs to the right
  raiseFigure('bear-cub', [x, y, base + top - 0.02], angle - 1.48, 0.86, FOUNTAIN_WET_BRONZE);
  throwWater(build, top + 0.85);
  splashAtFoot(build);
  build.obstruct(0, 0, radius + 0.1, radius * 0.45);
  build.obstruct(0, 0, radius * 0.45, radius + 0.1);
  build.obstruct(0, 0, radius * 0.78, radius * 0.78);
}
