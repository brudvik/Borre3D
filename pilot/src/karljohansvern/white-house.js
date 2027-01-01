/**
 * @file The front of the white house, the laboratory of 1839 where the ammunition was put together: nine bays with
 * arches, a doorway with joints like ashlar, and steps of stone. The house itself is in `data/karljohansvern/012.json`.
 * Drawn after a photo by Jensens from 2007 (Wikimedia Commons, public domain).
 */
import { archedGlass } from '../bastoy/arched-window.js';
import { createFront } from '../bastoy/brickwork.js';
import { archOutline, rectangle } from '../church/rooms/church-shapes.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** The middle of the house, the height of the ground at it, and the direction of the front. X goes outwards. */
const LABORATORY_AT = [1963.8, 4623.7, 3.35, (105.1 * Math.PI) / 180];

/** Half the length and half the width, the top of the plinth, the bands below the windows, and the eaves. */
const LABORATORY = { front: 12.9, half: 7.2, plinth: 0.98, eaves: 5.05 };

/** The arched windows: half the width and the heights, and how far apart they are. */
const ARCH_WINDOW = { half: 0.43, low: 1.95, spring: 3.52, top: 3.95, apart: 1.29 };

/** The white pilasters at the corners, and the white field about the door. */
const WHITE_FIELDS = { corner: 0.8, doorway: 1.28 };

/** The door with its arch. */
const ARCHED_DOOR = { u: 0, half: 0.56, low: 1, spring: 3.05, top: 3.61 };

/**
 * White plaster with joints.
 *
 * @param {Object} front - from createFront
 * @param {number} u - its middle
 * @param {number} wide - metres
 * @param {Object} looks - materials
 */
function joinField(front, u, wide, looks) {
  for (let y = LABORATORY.plinth + 0.36; y < LABORATORY.eaves - 0.35; y += 0.36)
    front.box(looks.joint, u, y, wide, 0.025, 0.02, 0.155);
}

/**
 * The four windows on one side of the door, and the wall about them.
 *
 * @param {Object} front - from createFront
 * @param {number} side - 1 or -1
 * @param {Object} looks - materials
 */
function buildArchedBays(front, side, looks) {
  const { half, low, spring, top, apart } = ARCH_WINDOW;
  const { plinth, eaves } = LABORATORY;
  const inner = WHITE_FIELDS.doorway;
  const outer = LABORATORY.half - WHITE_FIELDS.corner;
  const first = (inner + outer) / 2 - 1.5 * apart;
  const windows = [0, 1, 2, 3].map((i) => side * (first + i * apart));
  const edges = side > 0 ? [inner, outer] : [-outer, -inner];
  const holes = windows.map((u) => archOutline(u, half, low, spring, top));
  front.plate(looks.cream, rectangle(...edges, plinth, eaves), holes, 0.13);
  for (const u of windows) {
    archedGlass(
      front,
      { u, half, low, spring, top },
      { posts: [0], bars: 0.42, at: 0.02, wood: looks.frame },
    );
    front.box(looks.frame, u, low - 0.06, 2 * half + 0.12, 0.06, 0.12, 0.13);
    // the field below the window lies a little deeper than the strips between them
    for (const way of [-1, 1])
      front.box(
        looks.cream,
        u + (way * apart) / 2,
        plinth,
        apart - 2 * half - 0.16,
        low - plinth - 0.1,
        0.04,
        0.13,
      );
  }
  // a band runs from arch to arch
  const middles = [-0.5, 0.5, 1.5, 2.5, 3.5].map((i) => side * (first + i * apart));
  for (const u of middles) front.box(looks.cream, u, spring - 0.1, apart - 2 * half - 0.06, 0.1, 0.05, 0.13);
}

/**
 * The doorway: a door of panels below a window like a fan, with a key stone above.
 *
 * @param {Object} front - from createFront
 * @param {Object} looks - materials
 */
function buildLaboratoryDoor(front, looks) {
  const { half, low, spring, top } = ARCHED_DOOR;
  const { plinth, eaves } = LABORATORY;
  const wide = WHITE_FIELDS.doorway;
  const hole = archOutline(0, half, low, spring, top);
  front.plate(looks.white, rectangle(-wide, wide, plinth, eaves), [hole], 0.16);
  for (const side of [-1, 1]) joinField(front, side * (wide / 2 + half / 2), wide - half - 0.06, looks);
  archedGlass(front, { ...ARCHED_DOOR, low: spring - 0.05 }, { bars: 0.3, at: 0.03, wood: looks.door });
  front.box(looks.door, 0, low, 2 * half, spring - low, 0.05, 0.03);
  for (const u of [-half / 2, half / 2])
    for (const [y, high] of [
      [0.12, 0.45],
      [0.68, 0.42],
      [1.2, 0.72],
    ])
      front.box(looks.panel, u, low + y, half * 0.62, high, 0.02, 0.08);
  front.box(looks.iron, 0.05, low + 1, 0.04, 0.16, 0.04, 0.1);
  front.box(looks.key, 0, top + 0.02, 0.22, 0.34, 0.05, 0.16);
}

/**
 * The steps, which are round at the corners, and a handrail on each side.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} looks - materials
 */
function layRoundSteps(build, looks) {
  const steps = 5;
  const rise = ARCHED_DOOR.low / steps;
  for (let i = 0; i < steps; i++) {
    const reach = 2.3 - i * 0.3;
    const step = new THREE.CylinderGeometry(reach, reach, rise - 0.01, 30).scale(0.72, 1, 1);
    build.add(step, looks.steps, LABORATORY.front + 0.1, (i + 0.5) * rise, 0);
  }
  for (const side of [-1, 1]) {
    const Z = side * 1.2;
    build.box(0.035, 1, 0.035, looks.iron, LABORATORY.front + 1.15, 0.5, Z);
    build.box(1.2, 0.035, 0.035, looks.iron, LABORATORY.front + 0.68, 1.72, Z, 0, 0, -0.5);
  }
}

/**
 * Builds the front.
 *
 * @param {Map} parts - what the builders share
 */
export function buildLaboratoryFront(parts) {
  const build = createBuilder(...LABORATORY_AT, parts);
  const front = createFront(build, 'g', LABORATORY.front, 1);
  const looks = {
    cream: paint('#d9cda2', { kind: 5, side: 2 }),
    white: paint('#e9e6dc', { kind: 5, side: 2 }),
    joint: paint('#b9b5a9'),
    frame: paint('#f1eee5'),
    door: paint('#7a4f2e', { kind: 1 }),
    panel: paint('#6c4427'),
    key: paint('#8a3a30'),
    iron: paint('#2e2c2a', { metalness: 0.4 }),
    plinth: paint('#6a5f52', { kind: STONE.hewn }),
    steps: paint('#7d756a', { kind: STONE.granite }),
  };
  const { half, plinth, eaves } = LABORATORY;
  const corner = WHITE_FIELDS.corner;
  for (const side of [-1, 1]) {
    const u = side * (half - corner / 2);
    front.box(looks.white, u, plinth, corner, eaves - plinth, 0.155);
    joinField(front, u, corner, looks);
    buildArchedBays(front, side, looks);
  }
  front.box(looks.plinth, 0, -0.5, 2 * half + 0.06, plinth + 0.5, 0.2);
  front.box(looks.white, 0, eaves - 0.16, 2 * half + 0.04, 0.16, 0.24);
  buildLaboratoryDoor(front, looks);
  layRoundSteps(build, looks);
}
