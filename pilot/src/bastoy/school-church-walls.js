/**
 * @file The long house of the church and school on Bastøy: rough grey plaster with white corners, brick around the
 * windows, a band with stars under the eaves, and the large window of the church in the south gable.
 */
import { paint } from '../core/materials.js';
import { archOutline, flatWall, rectangle, reveal } from '../church/rooms/church-shapes.js';
import { STONE } from '../shading/masonry.js';
import { archedGlass } from './arched-window.js';
import { BRICKWORK, brickArch, brickAround, createFront, glazeWindow, toothedEdge } from './brickwork.js';
import {
  ARCHED_WINDOWS,
  CORRIDOR_DOOR,
  LONG_HOUSE,
  SCHOOL_PLINTH,
  SCHOOL_WINDOWS,
  STEPPED_GABLES,
} from './school-church-plan.js';

/** The surfaces of the house: rough plaster with small stones, white plaster, and the foundation of brown stone. */
export const SCHOOL_SKIN = {
  rough: paint('#8b857b', { kind: 5, side: 2 }),
  white: paint('#ebe7db', { kind: 5, side: 2 }),
  stone: paint('#6b5751', { kind: STONE.hewn }),
  brick: paint('#74503f', { kind: 6, side: 2 }),
};

/** The band with stars under the eaves. */
const STAR_BAND = [6.62, 7.42];

/** White corner stones: every other one is longer. */
const CORNER_STONES = { short: 0.32, long: 0.5, course: 0.36, depth: 0.05, material: SCHOOL_SKIN.white };

/**
 * The foundation of a wall, with a white edge on top.
 *
 * @param {Object} front - from createFront
 * @param {number} from - start
 * @param {number} to - end
 */
export function schoolFoundation(front, from, to) {
  const [middle, length] = [(from + to) / 2, to - from];
  front.box(SCHOOL_SKIN.stone, middle, -SCHOOL_PLINTH - 0.8, length + 0.2, SCHOOL_PLINTH + 0.45, 0.1);
  front.box(SCHOOL_SKIN.white, middle, -0.35, length + 0.16, 0.3, 0.08);
}

/**
 * Windows on the ground floor, side by side, with stars in the wall under them.
 *
 * @param {Object} front - from createFront
 * @param {number[]} places - the middles of the windows
 * @param {function(number): ?THREE.Material} glassAt - clear glass where there is a room behind the window
 */
function groundWindows(front, places, glassAt) {
  const { width, y0, y1 } = SCHOOL_WINDOWS;
  for (const u of places) {
    const glass = glassAt(u);
    const opening = { u, y0, y1, width };
    brickAround(front, opening, { from: 0.1, sill: false });
    glazeWindow(front, opening, { wood: BRICKWORK.green, transom: 0.66, small: 2, ...(glass && { glass }) });
    front.box(BRICKWORK.brick, u, y0 - 0.12, width + 0.1, 0.12, 0.12);
    front.band('stars', u - width / 2, u + width / 2, 0.25, y0 - 0.14, 1.5, 0.03);
  }
}

/**
 * One of the long walls, with holes for the windows of the rooms and for the stepped gables.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} out - 1 for the wall in the east, and -1 in the west
 * @param {function(number): ?THREE.Material} glassAt - clear glass where there is a room behind the window
 */
function raiseLongWall(build, out, glassAt) {
  const { half, x0, x1, eaves } = LONG_HOUSE;
  const front = createFront(build, 'l', out * half, out);
  const places = out > 0 ? SCHOOL_WINDOWS.east : SCHOOL_WINDOWS.west;
  const { width, y0, y1 } = SCHOOL_WINDOWS;
  const holes = [
    ...places.filter(glassAt).map((u) => rectangle(u - width / 2, u + width / 2, y0, y1)),
    ...STEPPED_GABLES.map((u) => rectangle(u - 1.6, u + 1.6, 5.5, eaves - 0.02)),
  ];
  // in the east, the corner by the main door is open to the hall
  const end = out > 0 ? 9.3 : x1;
  const outline = [
    [x0, -0.1],
    [end, -0.1],
    [end, LONG_HOUSE.ceiling - 0.3],
    [x1, LONG_HOUSE.ceiling - 0.3],
    [x1, eaves],
    [x0, eaves],
  ];
  front.plate(SCHOOL_SKIN.rough, outline, holes);
  schoolFoundation(front, x0, end);
  groundWindows(front, places, glassAt);
  const edges = [x0, ...STEPPED_GABLES.flatMap((u) => [u - 2, u + 2]), x1];
  for (let i = 0; i < edges.length; i += 2) {
    const [from, to] = [edges[i], edges[i + 1]];
    front.band('stars', from, to, ...STAR_BAND, 1.5, 0.05);
    front.box(BRICKWORK.brick, (from + to) / 2, STAR_BAND[1], to - from, 0.16, 0.12);
    // pipes from the gutters
    if (i == 2 || i == 4) front.box(paint('#4a3a34'), (from + to) / 2, -0.9, 0.09, 8.3, 0.12);
  }
  toothedEdge(front, x0, 1, [-0.05, STAR_BAND[0]], CORNER_STONES);
  if (out < 0) toothedEdge(front, x1, -1, [-0.05, STAR_BAND[0]], CORNER_STONES);
}

/**
 * The south gable, with the large window of the church, one of the classroom window and the door to the corridor.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} glass - glass of the church
 */
function raiseSouthGable(build, glass) {
  const { half, x0, eaves, ridge } = LONG_HOUSE;
  const front = createFront(build, 'g', x0, -1);
  const { half: wide, low, spring, top } = ARCHED_WINDOWS.south;
  const window = archOutline(0, wide, low, spring, top);
  const door = CORRIDOR_DOOR;
  const { rough, white, stone } = SCHOOL_SKIN;
  const [left, right] = [door.u - door.width / 2, door.u + door.width / 2];
  const line = 7.05;
  // rough below, and white above the band
  front.plate(
    rough,
    [
      [-half, -0.1],
      [left, -0.1],
      [left, door.top],
      [right, door.top],
      [right, -0.1],
      [half, -0.1],
      [half, line],
      [-half, line],
    ],
    [rectangle(-wide, wide, low, line - 0.01)],
  );
  const reach = ((ridge - line) / (ridge - eaves)) * half;
  front.plate(white, [
    [-half, line],
    [-wide, line],
    [-wide, spring],
    ...archOutline(0, wide, spring, spring, top).slice(2).reverse(),
    [wide, line],
    [half, line],
    [Math.min(half, reach), eaves],
    [0, ridge],
    [-Math.min(half, reach), eaves],
  ]);
  for (const e of [-1, 1]) {
    schoolFoundation(front, e < 0 ? -half : right, e < 0 ? left : half);
    toothedEdge(front, e * half, -e, [-0.05, 6], CORNER_STONES);
    front.band('stars', e < 0 ? -half : wide + 0.3, e < 0 ? -wide - 0.3 : half, 6.12, 6.95, 1.5, 0.05);
    front.box(BRICKWORK.brick, e * (half + wide + 0.3) * 0.5, 6.95, half - wide - 0.3, 0.12, 0.1);
    toothedEdge(front, e * wide, e, [5.25, spring], { short: 0.36, long: 0.44 });
  }
  brickArch(front, 0, wide, spring, top - spring, { thick: 0.4, depth: 0.12 });
  front.box(BRICKWORK.brick, 0, top + 0.3, 0.45, 0.35, 0.16);
  front.box(BRICKWORK.brick, 0, 5.15, 2 * wide + 0.8, 0.12, 0.12);
  front.box(BRICKWORK.brick, 0, low - 0.14, 2 * wide + 0.3, 0.14, 0.14);
  front.band('teeth', -wide, wide, 5.27, low - 0.14, 0.66, 0.05);
  archedGlass(
    front,
    { u: 0, ...ARCHED_WINDOWS.south },
    { glass, posts: [-0.68, 0.68], bars: 0.5, at: -0.12 },
  );
  build.add(reveal('g', x0, window, x0 + 0.3, window), white, 0, 0, 0);
  groundWindows(front, [-0.45], () => null);
  // the round head of the door
  const [fan, spring_] = [{ u: door.u, half: door.width / 2 }, door.top + 0.42];
  for (const e of [-1, 1]) toothedEdge(front, door.u + e * fan.half, e, [0, spring_]);
  brickArch(front, door.u, fan.half, spring_, fan.half, { thick: 0.24 });
  const head = { ...fan, low: door.top + 0.05, spring: spring_, top: spring_ + fan.half };
  archedGlass(front, head, { posts: [0], bars: 0.36, wood: BRICKWORK.green, at: 0.02 });
  build.add(
    flatWall('g', x0 - 0.03, rectangle(left, right, door.top, door.top + 0.08)),
    BRICKWORK.green,
    0,
    0,
    0,
  );
  // stairs of stone up to it
  const steps = 6;
  for (let i = 0; i < steps; i++)
    front.box(
      stone,
      door.u,
      -SCHOOL_PLINTH - 0.4,
      door.width + 0.5,
      SCHOOL_PLINTH + 0.4 - (i * SCHOOL_PLINTH) / steps,
      (1.9 * (i + 1)) / steps,
    );
}

/**
 * Raises the walls of the long house.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} glass - `church`: clear glass of the church, and `east` and `west`: functions that give the glass of
 *   the ground floor at a place along the wall, or null where there is no room behind it
 */
export function raiseLongHouse(build, glass) {
  raiseLongWall(build, 1, glass.east);
  raiseLongWall(build, -1, glass.west);
  raiseSouthGable(build, glass.church);
  const { half, x1, eaves, ridge } = LONG_HOUSE;
  const north = createFront(build, 'g', x1, 1);
  north.plate(
    SCHOOL_SKIN.rough,
    [
      [-half, -0.1],
      [1.3, -0.1],
      [1.3, 4.2],
      [half, 4.2],
      [half, eaves],
      [0, ridge],
      [-half, eaves],
    ],
    // the door from the stairs to the church
    [rectangle(2.27, 3.43, LONG_HOUSE.storey, LONG_HOUSE.storey + 2.15)],
  );
  schoolFoundation(north, -half, 1.2);
  toothedEdge(north, -half, 1, [-0.05, STAR_BAND[0]], CORNER_STONES);
}
