/**
 * @file What stands in the open wash house, KARLJOHANSVERN-008: the copper, the tubs, the mangle with its wagon of
 * stones, and the wash on the loft. Borreminne 2016, p. 50, tells of them. The shapes are assumed.
 */
import { createRandom } from '../../core/random.js';
import { hangLamp, placeTable, standHere } from '../../indoors/furniture.js';

/** Turns in the wash house: towards the door in the west, and towards the south. */
const TO_DOOR = Math.PI;

/** The height of the drying loft, and of the lines above it. */
const [WASH_LOFT, LINE_HIGH] = [2.6, 1.78];

/**
 * A round vessel: a tub or the copper.
 *
 * @param {Object} build - from standHere or a builder
 * @param {THREE.Material} material - zinc or copper, seen from both sides
 * @param {number[]} spot - X, height and Z of its bottom
 * @param {number} wide - radius at the rim
 * @param {number} high - metres
 */
function roundVessel(build, material, [X, Y, Z], wide, high) {
  const profile = [
    [0.001, 0.01],
    [wide * 0.82, 0],
    [wide * 0.9, high * 0.3],
    [wide, high * 0.97],
    [wide + 0.02, high],
    [wide + 0.02, high - 0.025],
  ].map(([out, up]) => new THREE.Vector2(out, up));
  build.add(new THREE.LatheGeometry(profile, 24), material, X, Y, Z);
}

/**
 * The copper in its stove of brick, with the fire below and firewood beside it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} ridge - height of the ridge over the floor
 */
function buildCopper(house, ridge) {
  const brick = house.paint('#9a6a55', { kind: 6, roughness: 1 });
  const lime = house.paint('#cfcabb', { kind: 5, roughness: 1 });
  const iron = house.paint('#2b2a29', { roughness: 0.6, metalness: 0.3 });
  const copper = house.paint('#9a5b3a', { roughness: 0.35, metalness: 0.55, side: 2 });
  const wood = house.paint('#8d7452', { roughness: 0.9 });
  house.inner.box(0.62, ridge - 0.08, 0.62, lime, -1.5, 0, 0);
  const stove = standHere(house, -2.48, 0, TO_DOOR);
  stove.box(1.3, 0.78, 1.3, brick, 0, 0, 0);
  stove.box(1.34, 0.06, 1.34, lime, 0, 0.78, 0);
  roundVessel(stove, copper, [0, 0.42, 0], 0.5, 0.48);
  const water = new THREE.CircleGeometry(0.475, 28).rotateX(-Math.PI / 2);
  stove.add(water, house.paint('#7f9699', { roughness: 0.08 }), 0, 0.8, 0);
  // half a lid of boards, and a stick to lift the wash with
  stove.add(new THREE.CylinderGeometry(0.53, 0.53, 0.03, 24, 1, false, 0, Math.PI), wood, 0, 0.925, 0);
  stove.box(0.035, 1.15, 0.035, wood, -0.28, 0.62, 0.3, 0.25, 0, 0.2);
  stove.box(0.36, 0.3, 0.03, iron, 0, 0.2, 0.66);
  stove.box(0.3, 0.1, 0.03, iron, 0, 0.05, 0.66);
  stove.box(0.1, 0.03, 0.03, house.paint('#b5b0a5'), 0.1, 0.35, 0.69);
  house.inner.box(0.3, 0.24, 0.24, iron, -1.92, 0.55, 0.05);
  house.block(-2.15, 0, 1, 0.68);

  const random = createRandom(1841);
  const bark = [house.paint('#7a5f45', { roughness: 1 }), house.paint('#b2946a', { roughness: 1 })];
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 7 - row; i++) {
      const size = 0.095 + random() * 0.03;
      const at = -4.35 + i * 0.13 + row * 0.065;
      house.inner.box(size, size, 0.42, bark[i % 2], at, row * 0.105, 0.1, 0, (random() - 0.5) * 0.12);
    }
  house.block(-3.95, 0.1, 0.5, 0.25, 0, 0.5);
}

/**
 * The sink with its tap, and the tubs on a bench below the windows to the east.
 *
 * @param {Object} house - from createOpenHouse
 */
function placeTubs(house) {
  const zinc = house.paint('#8f979a', { roughness: 0.45, metalness: 0.45, side: 2 });
  const wood = house.paint('#9b8460', { roughness: 0.9 });
  const pipe = house.paint('#6f6a62', { roughness: 0.5, metalness: 0.5 });
  const brass = house.paint('#a58a4a', { roughness: 0.35, metalness: 0.7 });
  const suds = house.paint('#dfe6e6', { roughness: 0.6 });
  const stone = house.paint('#a5a198', { kind: 5, roughness: 0.9 });
  const south = -5.83;
  const sink = [
    [0.6, 0.08, 1.1, 0.32, 0.52, 0],
    [0.06, 0.3, 1.1, 0.59, 0.52, 0],
    [0.06, 0.3, 1.1, 0.04, 0.52, 0],
    [0.6, 0.3, 0.06, 0.32, 0.52, 0.52],
    [0.6, 0.3, 0.06, 0.32, 0.52, -0.52],
    [0.5, 0.52, 0.12, 0.3, 0, 0.36],
    [0.5, 0.52, 0.12, 0.3, 0, -0.36],
  ];
  for (const [w, h, d, X, Y, Z] of sink) house.inner.box(w, h, d, stone, south + X, Y, -1.4 + Z);
  house.inner.box(0.035, 1.25, 0.035, pipe, south + 0.03, 0, -2.15);
  house.inner.box(0.035, 0.035, 0.8, pipe, south + 0.03, 1.22, -1.77);
  house.inner.box(0.16, 0.035, 0.035, brass, south + 0.1, 1.22, -1.4);
  house.inner.box(0.03, 0.1, 0.03, brass, south + 0.17, 1.14, -1.4);
  house.inner.box(0.09, 0.02, 0.02, brass, south + 0.11, 1.29, -1.4);
  house.block(south + 0.3, -1.4, 0.35, 0.6);

  // the bench is low, for one bends over the tub
  const bench = [-3.1, 3.82];
  house.inner.box(2.5, 0.06, 0.6, wood, bench[0], 0.46, bench[1]);
  for (const e of [-1.05, 1.05]) house.inner.box(0.07, 0.46, 0.5, wood, bench[0] + e, 0, bench[1]);
  for (const [e, isFull] of [
    [-0.66, true],
    [0.5, false],
  ]) {
    roundVessel(house.inner, zinc, [bench[0] + e, 0.52, bench[1]], 0.33, 0.28);
    if (isFull)
      house.inner.add(
        new THREE.CircleGeometry(0.31, 24),
        suds,
        ...[bench[0] + e, 0.74, bench[1], -Math.PI / 2],
      );
  }
  // a wash board leans in the tub with water
  house.inner.box(0.3, 0.58, 0.03, wood, bench[0] - 0.66, 0.56, bench[1] - 0.12, 0.32);
  house.inner.box(0.25, 0.3, 0.035, zinc, bench[0] - 0.66, 0.68, bench[1] - 0.085, 0.32);
  house.inner.box(0.12, 0.05, 0.07, house.paint('#c9b56c'), bench[0] + 1.02, 0.52, bench[1] - 0.1);
  house.block(...bench, 1.25, 0.34);
  // one more tub and a pail on the floor
  roundVessel(house.inner, zinc, [-4.9, 0, 2.7], 0.4, 0.33);
  roundVessel(house.inner, zinc, [-4.7, 0, -3.6], 0.15, 0.28);
  house.block(-4.9, 2.7, 0.4, 0.4, 0, 0.3);
}

/**
 * The mangle: four heavy legs, a flat top for the cloth, logs that roll on it, and a wagon full of stones on the logs.
 * A crank with cogs drives the wagon to and fro.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildMangle(house) {
  const mangle = standHere(house, 4, 1.9, TO_DOOR);
  const beech = house.paint('#9a7d55', { kind: 1, roughness: 0.8 });
  const dark = house.paint('#6f573a', { roughness: 0.85 });
  const iron = house.paint('#393735', { roughness: 0.5, metalness: 0.4 });
  const linen = house.paint('#e9e6dc', { roughness: 1 });
  for (const X of [-1.25, 1.25])
    for (const Z of [-0.36, 0.36]) mangle.box(0.15, 1.5, 0.15, dark, X, 0, Z * 1.25);
  for (const X of [-1.25, 1.25]) mangle.box(0.12, 0.13, 0.76, dark, X, 0.22, 0);
  for (const Z of [-0.45, 0.45]) {
    mangle.box(2.5, 0.14, 0.09, dark, 0, 0.5, Z);
    mangle.box(2.66, 0.12, 0.1, dark, 0, 1.44, Z);
  }
  mangle.box(2.42, 0.1, 0.78, beech, 0, 0.66, 0);
  mangle.box(1.7, 0.014, 0.62, linen, -0.1, 0.76, 0);
  for (const X of [-0.78, -0.1, 0.58]) {
    const log = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 14).rotateX(Math.PI / 2);
    mangle.add(log, beech, X, 0.835, 0);
  }
  // the wagon
  const from = -0.1;
  mangle.box(1.75, 0.07, 0.74, beech, from, 0.895, 0);
  for (const Z of [-0.355, 0.355]) mangle.box(1.75, 0.34, 0.035, beech, from, 0.965, Z);
  for (const X of [-0.86, 0.86]) mangle.box(0.035, 0.34, 0.74, beech, from + X, 0.965, 0);
  const random = createRandom(1843);
  const stones = ['#8b8a86', '#77736d', '#9b9389', '#6d7072'].map((colour) => house.paint(colour));
  for (let i = 0; i < 46; i++) {
    const size = 0.07 + random() * 0.06;
    const stone = new THREE.SphereGeometry(size, 8, 6).scale(1.25, 0.75, 1);
    const [X, Z] = [from + (random() - 0.5) * 1.5, (random() - 0.5) * 0.54];
    mangle.add(stone, stones[i % 4], X, 1.14 + random() * 0.12, Z, 0, random() * 3);
  }
  // the rack on the side of the wagon, two wheels with cogs, and the crank
  mangle.box(1.7, 0.045, 0.03, iron, from, 1.0, 0.395);
  for (let i = 0; i < 34; i++) mangle.box(0.022, 0.03, 0.035, iron, from - 0.82 + i * 0.05, 1.045, 0.395);
  for (const [X, Y, size, cogs] of [
    [0, 1.17, 0.1, 12],
    [0.33, 1.27, 0.25, 30],
  ]) {
    const wheel = new THREE.TorusGeometry(size - 0.02, 0.02, 6, 28);
    mangle.add(wheel, iron, X, Y, 0.55);
    for (let i = 0; i < cogs; i++) {
      const turn = (i / cogs) * Math.PI * 2;
      const place = [X + Math.cos(turn) * (size + 0.008), Y - 0.012, 0.55];
      place[1] += Math.sin(turn) * (size + 0.008);
      mangle.box(0.028, 0.024, 0.045, iron, ...place, 0, 0, turn);
    }
    for (let i = 0; i < 2; i++)
      mangle.box(size * 1.9, 0.03, 0.025, iron, X, Y - 0.015, 0.55, 0, 0, (i * Math.PI) / 2 + 0.4);
    mangle.box(0.04, 0.04, 0.2, iron, X, Y - 0.02, 0.52);
  }
  mangle.box(0.035, 0.4, 0.035, iron, 0.33, 1.27, 0.64, 0, 0, 0);
  mangle.box(0.045, 0.045, 0.17, beech, 0.33, 1.64, 0.73);
  house.block(4, 1.9, 1.4, 0.62);
}

/**
 * Furnishes the room below.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} ridge - height of the ridge over the floor
 */
export function furnishWashHouse(house, ridge) {
  buildCopper(house, ridge);
  placeTubs(house);
  buildMangle(house);
  // the table where the wash is folded, with a pile of sheets and a basket
  placeTable(house, 4.3, -3.75, 0, [1.7, 0.7, 0.8]);
  const linen = ['#e9e6dc', '#dfe3e4', '#e6ddd0'].map((colour) => house.paint(colour, { roughness: 1 }));
  for (let i = 0; i < 6; i++)
    house.inner.box(0.5 - i * 0.008, 0.035, 0.34, linen[i % 3], 3.9, 0.81 + i * 0.036, -3.75, 0, i * 0.03);
  const wicker = house.paint('#a5834f', { roughness: 1, side: 2 });
  roundVessel(house.inner, wicker, [4.75, 0.81, -3.75], 0.27, 0.24);
  house.inner.add(new THREE.SphereGeometry(0.24, 12, 8).scale(1, 0.5, 1), ...[linen[0], 4.75, 1.0, -3.75]);
  hangLamp(house, 3.2, -1.2, { drop: 0.35, radius: 0.11, ceiling: WASH_LOFT - 0.22 });
  hangLamp(house, -3.6, -1.6, { drop: 0.5, radius: 0.11, ceiling: WASH_LOFT - 0.06 });
}

/**
 * A piece of cloth over a line, a little wavy.
 *
 * @param {Object} house - from createOpenHouse
 * @param {string} colour - of the cloth
 * @param {number[]} spot - X of its middle, and Z of the line
 * @param {number} wide - metres along the line
 * @param {number} long - metres down
 */
function hangOnLine(house, colour, [X, Z], wide, long) {
  const cloth = new THREE.PlaneGeometry(wide, long, 10, 4);
  const { position } = cloth.attributes;
  for (let i = 0; i < position.count; i++) {
    const down = 0.5 - position.getY(i) / long;
    position.setZ(i, Math.sin(position.getX(i) * 9 + X * 5) * 0.035 * down);
  }
  cloth.computeVertexNormals();
  const material = house.paint(colour, { side: 2, roughness: 1 });
  house.inner.add(cloth, material, X, WASH_LOFT + LINE_HIGH - long / 2, Z);
}

/**
 * The lines on the loft with the wash of the day, and pegs in a bag.
 *
 * @param {Object} house - from createOpenHouse
 */
export function hangLoftWash(house) {
  const rope = house.paint('#c9c0a4');
  for (const Z of [-1.75, -1.15, 1.15, 1.75]) {
    house.inner.box(4.2, 0.01, 0.01, rope, 3.65, WASH_LOFT + LINE_HIGH, Z);
    for (const [X, high] of [
      [1.56, 1.75 - Math.abs(Z) * 0.73],
      [5.75, 0.5],
    ])
      house.inner.box(0.06, high, 0.06, house.paint('#6a5942'), X, WASH_LOFT + LINE_HIGH - 0.06, Z);
  }
  for (const [colour, X, Z, wide, long] of [
    ['#eceae3', 2.6, -1.75, 1.45, 1.3],
    ['#e6e8ec', 4.3, -1.75, 1.45, 1.3],
    ['#dfe5ea', 2.2, -1.15, 0.55, 0.7],
    ['#5a6d86', 2.95, -1.15, 0.5, 0.75],
    ['#5a6d86', 3.6, -1.15, 0.42, 0.95],
    ['#eceae3', 2.5, 1.15, 0.5, 0.8],
    ['#e7d3cf', 3.2, 1.15, 0.45, 0.6],
    ['#2f3d55', 4.6, 1.15, 0.62, 0.72],
    ['#eceae3', 3.1, 1.75, 1.45, 1.25],
    ['#d9cfa9', 4.9, 1.75, 0.9, 0.7],
  ])
    hangOnLine(house, colour, [X, Z], wide, long);
  const wicker = house.paint('#a5834f', { roughness: 1, side: 2 });
  roundVessel(house.inner, wicker, [5.2, WASH_LOFT, 0.2], 0.28, 0.26);
  house.block(5.2, 0.2, 0.3, 0.3, WASH_LOFT, 0.3);
}
