/**
 * @file What is inside the greenhouses: a path in the middle, tables with pots and boxes of seedlings, beds with
 * tomatoes on strings, and pipes with warm water along the walls. No photo shows the inside, so all of it is assumed,
 * after how such houses were usually fitted in May.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/** Materials of the things inside. */
const [TABLE_WOOD, BOX_WOOD, SOIL, PATH, PIPE, CLAY, ZINC, STRING] = [
  paint('#8d8271', { side: 2 }),
  paint('#a8916c', { side: 2 }),
  paint('#43342a', { side: 2 }),
  paint('#97918a', { side: 2 }),
  paint('#8a4a3a', { side: 2 }),
  paint('#ab6245', { side: 2 }),
  paint('#8f979a', { side: 2, metalness: 0.4, roughness: 0.5 }),
  paint('#cfc6ac', { side: 2 }),
];

/** Height of the tables, and how far the tables and beds are from the middle of the path, in metres. */
const [TABLE_HIGH, INNER] = [0.78, 0.52];

/** Metres of table with the same plants on it. */
const SECTION = 2.6;

/**
 * Sets one stretch of a table with plants.
 *
 * @param {Object} house - `space`, `plants` to add to, and `random`
 * @param {string} kind - `boxes`, `pots`, `empty` or `bare`
 * @param {number[]} along - from and to along the house
 * @param {number[]} across - the inner and the outer edge
 */
function setPlantTable({ space, plants, random }, kind, [from, to], [inner, outer]) {
  const top = TABLE_HIGH + 0.02;
  const grow = (name, u, v, h, size) =>
    plants.push([name, ...space.place(u, v), size * (0.85 + random() * 0.3), space.level(u) + h]);
  const [near, far] = [Math.min(inner, outer), Math.max(inner, outer)];
  if (kind == 'boxes')
    for (let u = from + 0.3; u < to - 0.2; u += 0.42)
      for (let v = near + 0.27; v < far - 0.2; v += 0.52) {
        if (random() < 0.08) continue;
        space.beam(BOX_WOOD, [u - 0.18, u + 0.18], [v - 0.24, v + 0.24], [top, top + 0.075]);
        space.beam(SOIL, [u - 0.16, u + 0.16], [v - 0.22, v + 0.22], [top + 0.07, top + 0.082]);
        for (const s of [-1, 0, 1])
          grow('seedling', u + (random() - 0.5) * 0.12, v + s * 0.15, top + 0.07, 1);
      }
  if (kind == 'pots' || kind == 'empty') {
    const flower = ['pansy', 'geranium', 'lettuce'][Math.floor(random() * 3)];
    const step = flower == 'geranium' ? 0.29 : 0.22;
    for (let u = from + 0.2; u < to - 0.12; u += step)
      for (let v = near + 0.13; v < far - 0.08; v += step) {
        if (random() < 0.07) continue;
        space.drum(CLAY, [u, v], [top, top + 0.11], [0.045, 0.068]);
        if (kind == 'pots') grow(flower, u, v, top + 0.09, 1);
      }
  }
}

/**
 * Builds a table along one side of the path.
 *
 * @param {Object} house - `space`, `plants` and `random`
 * @param {number} side - -1 or 1
 * @param {number[]} along - from and to along the house
 * @param {number} outer - metres from the middle to the outer edge
 */
function buildPlantTable(house, side, [from, to], outer) {
  const { space, random } = house;
  const span = (a, b) => (side < 0 ? [-b, -a] : [a, b]);
  const slats = Math.round((outer - INNER) / 0.2);
  for (let i = 0; i < slats; i++) {
    const v = INNER + ((outer - INNER) * i) / slats;
    space.beam(TABLE_WOOD, [from, to], span(v + 0.01, v + (outer - INNER) / slats - 0.01), [
      TABLE_HIGH - 0.02,
      TABLE_HIGH + 0.02,
    ]);
  }
  for (const v of [INNER, outer])
    space.beam(TABLE_WOOD, [from, to], span(v - 0.015, v + 0.015), [TABLE_HIGH - 0.1, TABLE_HIGH + 0.07]);
  const legs = Math.max(1, Math.round((to - from) / 1.8));
  for (let i = 0; i <= legs; i++) {
    const u = from + 0.05 + ((to - from - 0.1) * i) / legs;
    for (const v of [INNER + 0.05, outer - 0.05])
      space.beam(TABLE_WOOD, [u - 0.04, u + 0.04], span(v - 0.04, v + 0.04), [-0.5, TABLE_HIGH]);
  }
  const sections = Math.max(1, Math.round((to - from) / SECTION));
  const kinds = ['boxes', 'pots', 'boxes', 'pots', 'empty', 'boxes', 'bare', 'pots'];
  const first = Math.floor(random() * kinds.length);
  for (let i = 0; i < sections; i++) {
    const part = [from + ((to - from) * i) / sections, from + ((to - from) * (i + 1)) / sections];
    setPlantTable(house, kinds[(first + i) % kinds.length], part, [side * INNER, side * outer]);
  }
  space.block([from, to], span(INNER - 0.04, outer));
}

/**
 * Makes a bed in the ground with tomatoes that climb on strings.
 *
 * @param {Object} house - `space`, `plants`, `random`, and `roof` that gives the height of the glass
 * @param {number} side - -1 or 1
 * @param {number[]} along - from and to along the house
 * @param {number} outer - metres from the middle to the outer edge
 */
function makeBed({ space, plants, random, roof }, side, [from, to], outer) {
  const span = (a, b) => (side < 0 ? [-b, -a] : [a, b]);
  space.beam(SOIL, [from, to], span(INNER, outer), [-0.5, 0.17]);
  for (const v of [INNER, outer]) space.beam(TABLE_WOOD, [from, to], span(v - 0.02, v + 0.02), [-0.5, 0.22]);
  for (const v of [INNER + 0.25, Math.min(outer - 0.2, INNER + 0.85)]) {
    const wire = Math.min(2.05, roof(v) - 0.12);
    space.bar(STRING, [from, side * v, wire], [to, side * v, wire], 0.012);
    for (let u = from + 0.3; u < to - 0.2; u += 0.5) {
      const high = Math.min(wire - 0.1, 0.9 + random() * 0.45);
      space.bar(STRING, [u, side * v, 0.17], [u, side * v, wire], 0.01);
      plants.push(['tomato', ...space.place(u, side * v), high / 1.3, space.level(u) + 0.15]);
    }
  }
  space.block([from, to], span(INNER - 0.04, outer));
}

/**
 * Leaves the tools of the gardener by the door: a watering can, a bucket, and pots stacked in each other.
 *
 * @param {Object} space - from slopingSpace
 * @param {number} u - along the house
 * @param {number} side - -1 or 1
 */
function leaveTools(space, u, side) {
  const v = side * 0.95;
  space.drum(ZINC, [u, v], [0.05, 0.36], [0.13, 0.13], 10);
  space.bar(ZINC, [u, v - side * 0.1, 0.14], [u, v - side * 0.42, 0.44], 0.035);
  space.drum(ZINC, [u, v - side * 0.44], [0.42, 0.47], [0.03, 0.06], 8);
  space.bar(ZINC, [u, v - side * 0.1, 0.36], [u, v + side * 0.02, 0.5], 0.022);
  space.bar(ZINC, [u, v + side * 0.02, 0.5], [u, v + side * 0.17, 0.2], 0.022);
  space.drum(ZINC, [u, v + side * 0.45], [0.05, 0.32], [0.1, 0.14], 10);
  for (let i = 0; i < 7; i++)
    space.drum(CLAY, [u, v + side * 0.78], [0.05 + i * 0.05, 0.16 + i * 0.05], [0.05, 0.072]);
}

/**
 * Furnishes a greenhouse.
 *
 * @param {Object} space - from slopingSpace
 * @param {Object} sizes - as for raiseShell
 * @param {string[]} kinds - `tables`, `beds` or `none` for the right side and the left side
 * @param {number[]} door - the ends with a door
 * @returns {Array[]} the plants, for growPlants
 */
export function furnishGlasshouse(space, { width, eaves, ridge }, kinds, door) {
  const [half, end] = [width / 2, space.long / 2];
  const [x, y] = space.place(0, 0);
  const plants = [];
  const random = createRandom(Math.abs(Math.round(x * 13 + y * 7)) + 3);
  const roof = (v) => ridge - (Math.abs(v) / half) * (ridge - eaves);
  const house = { space, plants, random, roof };
  // one walks on the ground itself, so the soil and the path follow it
  space.carpet(SOIL, [-end, end], [-half, half], 0.025);
  space.carpet(PATH, [-end, end], [-0.46, 0.46], 0.045);
  const along = [-1, 1].map((e) => e * (end - (door.includes(e) ? 1.1 : 0.45)));
  const outer = Math.min(half - 0.38, INNER + 1.2);
  [-1, 1].forEach((side, i) => {
    if (kinds[i] == 'tables') buildPlantTable(house, side, along, outer);
    if (kinds[i] == 'beds') makeBed(house, side, along, Math.min(half - 0.38, INNER + 1.5));
    for (const h of [0.2, 0.36])
      space.bar(PIPE, [-end + 0.2, side * (half - 0.17), h], [end - 0.2, side * (half - 0.17), h], 0.07);
  });
  for (const e of door) if (half > 2.1) leaveTools(space, e * (end - 0.55), e);
  return plants;
}
