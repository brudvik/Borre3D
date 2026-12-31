/**
 * @file Greenhouses from the files of the houses and from the measured scene, and what stands around them in
 * Amundsen's market garden: the chimney, the frame of a new greenhouse, and stacks of panes and boxes.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { TOWN } from '../houses/town-records.js';
import { furnishGlasshouse } from './glasshouse-inside.js';
import { GLAZING_WOOD, greenhouseGlass, raiseShell, slopingSpace } from './glasshouse.js';
import { growPlants } from './plant-cards.js';

/** Metres from the visitor where the plants in a greenhouse are too small to be seen. */
const PLANT_SIGHT = 60;

/** Soot, new timber, dug soil and poured concrete. */
const [SOOT, NEW_WOOD, TURNED_SOIL, CONCRETE] = [
  paint('#2c2a28'),
  paint('#c2ab80', { side: 2 }),
  paint('#5b4838', { side: 2 }),
  paint('#b7b3a8', { side: 2 }),
];

/**
 * Builds a whole greenhouse.
 *
 * @param {number[]} a - one end: metres east and north
 * @param {number[]} b - the other end
 * @param {Object} sizes - `width`, and the heights `base`, `eaves` and `ridge`, in metres
 * @param {Object} [options] - as for raiseShell, and `inside`: what is on the right side and on the left side
 */
function buildGreenhouse(a, b, sizes, { inside = ['tables', 'tables'], door = [1], ...options } = {}) {
  const space = slopingSpace(a, b);
  raiseShell(space, sizes, { door, ...options });
  growPlants(furnishGlasshouse(space, sizes, inside, door), PLANT_SIGHT);
  space.finish();
}

/**
 * Builds a greenhouse of the usual size, where only its place is known.
 *
 * @param {number[]} a - one end: metres east and north
 * @param {number[]} b - the other end
 * @param {number} width - metres
 * @param {number} [whitewashed] - share of the roof, from the second end, that is painted white against the sun
 */
export function buildGlasshouse(a, b, width, whitewashed = 0) {
  const sizes = { width, base: 0.5, eaves: 1.6, ridge: 1.6 + Math.max(1.2, width * 0.26) };
  buildGreenhouse(a, b, sizes, { white: [1 - whitewashed, 1], inside: ['tables', 'beds'] });
}

/**
 * Raises the frame of a greenhouse that is being built: the low wall and the woodwork, without glass.
 *
 * @param {number[]} a - one end: metres east and north
 * @param {number[]} b - the other end
 * @param {Object} sizes - as for buildGreenhouse
 * @param {number} bays - how many lengths there are between the rafters
 */
function raiseFrame(a, b, { width, base, eaves, ridge }, bays) {
  const space = slopingSpace(a, b);
  const [half, end] = [width / 2, space.long / 2];
  const wood = (p, q, thick) => space.bar(GLAZING_WOOD, p, q, thick);
  space.carpet(TURNED_SOIL, [-end, end], [-half, half], 0.04);
  for (const s of [-1, 1]) {
    space.beam(CONCRETE, [-end - 0.1, end + 0.1], [s * half - 0.1, s * half + 0.1], [-0.6, base]);
    space.block([-end - 0.2, end + 0.2], [s * half - 0.3, s * half + 0.3]);
    wood([-end, s * half, base + 0.04], [end, s * half, base + 0.04], 0.1);
    wood([-end, s * half, eaves], [end, s * half, eaves], 0.12);
    wood([-end, (s * half) / 2, (eaves + ridge) / 2], [end, (s * half) / 2, (eaves + ridge) / 2], 0.09);
    for (const e of [-1, 1]) {
      const across = s < 0 ? [-half, -0.6] : [0.6, half];
      space.beam(CONCRETE, [e * end - 0.1, e * end + 0.1], across, [-0.6, base]);
      space.block([e * end - 0.3, e * end + 0.3], across);
      wood([e * end, s * 0.6, 0], [e * end, s * 0.6, ridge - 0.35], 0.09);
    }
  }
  wood([-end, 0, ridge], [end, 0, ridge], 0.14);
  for (let i = 0; i <= bays; i++) {
    const u = (i / bays - 0.5) * space.long;
    for (const s of [-1, 1]) {
      wood([u, s * half, base], [u, s * half, eaves], 0.1);
      wood([u, s * half, eaves], [u, 0, ridge], 0.1);
    }
    // a tie across, high enough to walk under
    const tie = Math.max(eaves, 2.1);
    const reach = (half * (ridge - tie)) / (ridge - eaves);
    wood([u, -reach, tie], [u, reach, tie], 0.08);
  }
  // timber for the bars, and cases of glass
  for (let i = 0; i < 14; i++) {
    const [v, h] = [1.35 + (i % 5) * 0.13, 0.05 + Math.floor(i / 5) * 0.09];
    space.beam(NEW_WOOD, [-end + 3 + (i % 3) * 0.2, -end + 7.4 + (i % 2) * 0.3], [v, v + 0.1], [h, h + 0.07]);
  }
  space.block([-end + 2.9, -end + 7.9], [1.2, 2.1]);
  for (const u of [2, 2.5, 3]) {
    space.beam(NEW_WOOD, [u - 0.12, u + 0.12], [-2.4, -1.4], [0.05, 0.95]);
    space.beam(greenhouseGlass().clear, [u - 0.05, u + 0.05], [-2.3, -1.5], [0.95, 1]);
  }
  space.block([1.8, 3.2], [-2.5, -1.3]);
  space.finish();
}

/**
 * Builds the square chimney of the boiler house, with a wider rim at the top.
 *
 * @param {number[]} box - x, y, angle, length, width and height
 * @param {string} colour - colour of the bricks
 */
function buildBoilerChimney([x, y, angle, long, wide, high], colour) {
  const brick = paint(colour, { kind: 6 });
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  build.box(long, high + 0.4, wide, brick, 0, -0.4, 0);
  build.box(long + 0.12, 0.5, wide + 0.12, brick, 0, high - 0.62, 0);
  build.box(long + 0.04, 0.14, wide + 0.04, brick, 0, high - 0.1, 0);
  build.box(long - 0.35, 0.02, wide - 0.35, SOOT, 0, high + 0.04, 0);
  build.box(0.4, 0.5, 0.04, SOOT, 0, 0.35, wide / 2 + 0.01);
  build.finish();
  obstacles.push([x, y, angle, long / 2 + 0.25, wide / 2 + 0.25]);
}

/**
 * Nails a box of thin boards, open at the top and with gaps between the boards.
 *
 * @param {Object} space - from slopingSpace
 * @param {number} u - middle of the box along the stack
 * @param {number} v - middle of the box across the stack
 * @param {number} h - height of its bottom
 */
function nailBox(space, u, v, h) {
  space.beam(NEW_WOOD, [u - 0.38, u + 0.38], [v - 0.23, v + 0.23], [h, h + 0.015]);
  for (const low of [0.01, 0.09, 0.17]) {
    const high = [h + low, h + low + 0.065];
    for (const s of [-1, 1]) {
      space.beam(NEW_WOOD, [u - 0.39, u + 0.39], [v + s * 0.23, v + s * 0.245], high);
      space.beam(NEW_WOOD, [u + s * 0.375, u + s * 0.39], [v - 0.23, v + 0.23], high);
    }
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      space.beam(
        NEW_WOOD,
        [u + s * 0.355 - 0.02, u + s * 0.355 + 0.02],
        [v + t * 0.21 - 0.02, v + t * 0.21 + 0.02],
        [h, h + 0.24],
      );
}

/**
 * Lays panes from the hotbeds in a stack, or boxes when `isBoxes` is set.
 *
 * @param {number[]} stack - metres east and north, the angle, and how many there are
 * @param {boolean} isBoxes - whether it is boxes for vegetables
 */
function layStack([x, y, angle, count], isBoxes) {
  const reach = isBoxes ? 0.8 : 0.75;
  const [cos, sin] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
  const space = slopingSpace([x - cos, y - sin], [x + cos, y + sin]);
  const { clear } = greenhouseGlass();
  for (let i = 0; i < count; i++) {
    const [aside, h] = [((i * 7) % 5) * 0.015 - 0.03, 0.05 + i * (isBoxes ? 0.27 : 0.055)];
    if (isBoxes) {
      for (const u of [-0.42, 0.42]) for (const v of [-0.26, 0.26]) nailBox(space, u, v + aside, h);
      continue;
    }
    for (const v of [-0.5, 0, 0.5])
      space.beam(GLAZING_WOOD, [-0.75, 0.75], [v - 0.03 + aside, v + 0.03 + aside], [h, h + 0.045]);
    for (const u of [-0.72, 0.72])
      space.beam(GLAZING_WOOD, [u - 0.03, u + 0.03], [-0.5 + aside, 0.5 + aside], [h, h + 0.045]);
    space.beam(clear, [-0.72, 0.72], [-0.5 + aside, 0.5 + aside], [h + 0.02, h + 0.026]);
  }
  space.block([-0.9, 0.9], [-0.65, 0.65]);
  space.finish();
}

/** Builds the greenhouses that have a building of their own in the files, and what belongs to them. */
export function buildNurseries() {
  for (const { buildings, garden = {} } of TOWN) {
    for (const { box, glass, isChimney, wall } of buildings) {
      if (isChimney) buildBoilerChimney(box, wall);
      if (!glass) continue;
      const [x, y, angle, long, width, eaves, ridge] = box;
      const [cos, sin] = [(Math.cos(angle) * long) / 2, (Math.sin(angle) * long) / 2];
      const ends = [
        [x - cos, y - sin],
        [x + cos, y + sin],
      ];
      const { base = 0.45, bays, ...options } = glass;
      const sizes = { width, base, eaves, ridge };
      if (bays) raiseFrame(...ends, sizes, bays);
      else buildGreenhouse(...ends, sizes, options);
    }
    for (const stack of garden.paneStacks ?? []) layStack(stack, false);
    for (const stack of garden.boxStacks ?? []) layStack(stack, true);
  }
}
