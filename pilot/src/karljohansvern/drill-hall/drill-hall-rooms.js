/**
 * @file Inside Ekserserhuset: the walls, the trusses, the porch and the gallery.
 *
 * Borreminne 2020, p. 192, tells that the hall was 18 metres wide, with brick on one side and wall bars on the other. A
 * gallery is told of in 1914. The trusses, the porch and the stairs are assumed.
 */
import { canvasTexture } from '../../core/materials.js';
import { hangDoor } from '../../indoors/doors.js';
import { layFloorAndCeiling, placeBench, standHere } from '../../indoors/furniture.js';
import { archedLeaf } from '../arched-doors.js';
import { brickWall } from '../brick-walls.js';
import { furnishDrillHall, paintHandballCourt, placeGoals } from './drill-hall-things.js';
import {
  CLOSED_BAYS,
  DRILL_DOOR,
  GALLERY_STAIRS,
  HALL_GALLERY,
  HALL_SHELL,
  HALL_WINDOW,
  HALL_WITHIN,
  PORCH_WALL,
  bayMiddles,
} from './drill-hall-plan.js';

/**
 * The inner side of the walls of brick, with the openings of the windows, and the boards under the roof.
 *
 * @param {Object} house - from createOpenHouse
 */
function lineHall(house) {
  const { x, z } = HALL_WITHIN;
  const { eaves, ridge, long } = HALL_SHELL;
  const looks = {
    brick: house.paint('#c9b9a4', { kind: 6, side: 2 }),
    edge: house.paint('#d9d2c2', { side: 2 }),
    frame: house.paint('#e8e5da', { side: 2 }),
  };
  const build = house.inner;
  for (const e of [-1, 1]) {
    const openings = bayMiddles()
      .filter((_, i) => e > 0 || !CLOSED_BAYS.includes(i))
      .map((X) => ({ ...HALL_WINDOW, at: x - e * X, half: 0.66, kind: 'bare', deep: 0.2 }));
    const corners = [
      [e * x, e * z],
      [-e * x, e * z],
    ];
    brickWall(build, corners, { low: 0, high: eaves }, openings, looks);
    const window = { ...HALL_WINDOW, half: 0.66, kind: 'bare', deep: 0.2 };
    const ends = [-5, 5].map((u) => ({ ...window, at: z + u }));
    if (e > 0) ends.push({ ...window, at: z });
    else ends.push({ at: z, half: 1.02, low: 0, spring: 2.9, top: 3.9, kind: 'bare', deep: 0.1 });
    const top = (ridge * z) / HALL_SHELL.wide;
    const outline = [
      [0, 0],
      [0, eaves],
      [z, top],
      [2 * z, eaves],
      [2 * z, 0],
    ];
    const gable = [
      [e * x, -e * z],
      [e * x, e * z],
    ];
    brickWall(build, gable, { outline }, ends, looks);
    // boards under the roof
    const boards = house.paint('#a88c62', { kind: 1, side: 2 });
    const [low, high] = [eaves + 0.1, ridge - 0.12];
    const slope = [
      [-x, low, e * (z + 0.15)],
      [x, low, e * (z + 0.15)],
      [x, high, 0],
      [-x, high, 0],
    ];
    build.face(boards, ...(e > 0 ? slope.reverse() : slope));
  }
  const wood = house.paint('#8a6c46');
  for (let i = 1; i < 14; i++) raiseTruss(build, wood, -long + 4 * i);
  for (const Z of [-5.6, -2.8, 0, 2.8, 5.6])
    build.box(
      2 * x,
      0.16,
      0.14,
      wood,
      0,
      ridge - 0.34 - (Math.abs(Z) * (ridge - eaves)) / HALL_SHELL.wide,
      Z,
    );
}

/**
 * Raises one truss: a beam across, two rafters, a post in the middle and two struts.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} wood - of the truss
 * @param {number} X - where along the house
 */
function raiseTruss(build, wood, X) {
  const { z } = HALL_WITHIN;
  const { eaves, ridge, wide } = HALL_SHELL;
  const tilt = Math.atan((ridge - eaves) / wide);
  const reach = Math.hypot(ridge - eaves, wide) - 0.4;
  build.box(0.2, 0.26, 2 * z, wood, X, eaves + 0.02, 0);
  build.box(0.18, ridge - eaves - 0.5, 0.18, wood, X, eaves + 0.2, 0);
  for (const e of [-1, 1]) {
    build.box(0.18, 0.2, reach, wood, X, (eaves + ridge) / 2 - 0.42, (e * wide) / 2, e * tilt);
    build.box(0.14, 0.15, 3.6, wood, X, eaves + 1.15, e * 1.75, -e * 0.5);
  }
}

/** A square metre of the floor: eight narrow boards along the hall, each in its own shade, and worn in the middle. */
function hallBoards() {
  const map = canvasTexture(256, 256, (c, w, h) => {
    const shades = ['#a67c4f', '#9c7245', '#ad8456', '#a1774a', '#96703f', '#a98050', '#9f7548', '#a47b52'];
    shades.forEach((shade, i) => {
      c.fillStyle = shade;
      c.fillRect(0, (i * h) / 8, w, h / 8);
      c.fillStyle = 'rgba(60,38,20,.55)';
      c.fillRect(0, (i * h) / 8, w, 1.5);
      c.fillRect(((i * 5) % 8) * (w / 8), (i * h) / 8, 1.5, h / 8);
      c.fillStyle = 'rgba(90,60,32,.18)';
      for (let k = 0; k < 4; k++) c.fillRect((k * 61 + i * 37) % w, ((i + 0.2 + k * 0.2) * h) / 8, 70, 1);
    });
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/**
 * The porch below and the gallery above, with the stairs between them.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildPorchAndGallery(house) {
  const { x, z } = HALL_WITHIN;
  const { floor, rail } = HALL_GALLERY;
  const build = house.inner;
  const panel = house.paint('#8f8a6d', { kind: 1 });
  const white = house.paint('#dcd7c8');
  const wood = house.paint('#7a5636');
  const X = PORCH_WALL;
  // the wall between the porch and the hall, with a wide opening for two doors that stand open
  for (const s of [-1, 1]) {
    build.box(0.16, floor - 0.25, z - 1.1, panel, X, 0, (s * (z + 1.1)) / 2);
    house.block(X, (s * (z + 1.1)) / 2, 0.1, (z - 1.1) / 2, 0, floor - 0.2);
    build.box(0.22, 2.5, 0.12, white, X, 0, s * 1.1);
    build.box(1.05, 2.3, 0.05, wood, X + 0.6, 0.02, s * 1.16);
    house.block(X + 0.6, s * 1.18, 0.52, 0.06);
  }
  build.box(0.18, floor - 2.5 - 0.2, 2.3, panel, X, 2.45, 0);
  // the gallery, with a hole over the stairs
  const [x0, x1] = GALLERY_STAIRS.x;
  const [z0, z1] = GALLERY_STAIRS.z;
  const front = X + 0.7;
  const deck = (a, b, c, d) => {
    build.box(b - a, 0.2, d - c, wood, (a + b) / 2, floor - 0.2, (c + d) / 2);
    house.floor(a, b, c, d, floor);
  };
  deck(x1, front, -z, z);
  deck(-x, x1, z0, z);
  deck(-x, x1, -z, z1);
  house.floor(x0, x1, z1, z0, floor, 0, 'z');
  const steps = 17;
  for (let i = 0; i < steps; i++) {
    const high = (floor * (i + 1)) / steps;
    const Z = z0 + ((z1 - z0) * (i + 0.5)) / steps;
    build.box(x1 - x0, 0.05, 0.3, wood, (x0 + x1) / 2, high - 0.05, Z);
    build.box(x1 - x0, floor / steps, 0.03, panel, (x0 + x1) / 2, high - floor / steps, Z + 0.14);
  }
  const railing = (a, b, c, d) => {
    const isLong = b - a > d - c;
    const long = Math.max(b - a, d - c);
    const at = [(a + b) / 2, (c + d) / 2];
    for (const y of [floor + 0.1, rail - 0.08])
      build.box(Math.max(b - a, 0.08), 0.08, Math.max(d - c, 0.08), wood, at[0], y, at[1]);
    for (let u = -long / 2; u <= long / 2 + 0.01; u += 0.16)
      build.box(
        0.035,
        rail - floor - 0.16,
        0.035,
        white,
        at[0] + (isLong ? u : 0),
        floor + 0.1,
        at[1] + (isLong ? 0 : u),
      );
    house.block(...at, Math.max((b - a) / 2, 0.06), Math.max((d - c) / 2, 0.06), floor, 1.1);
  };
  railing(front, front, -z, z);
  railing(x1 + 0.05, x1 + 0.05, z1, z0);
  railing(x0, x1, z0 + 0.05, z0 + 0.05);
  for (const Z of [-5.7, -1.9, 1.9, 5.7]) build.box(0.16, floor - 0.2, 0.16, wood, front - 0.1, 0, Z);
  for (const Z of [3.2, 6.2]) placeBench(house, -x + 0.35, Z, Math.PI / 2, 2.4, { hasBack: true });
  for (const Z of [1.2, 4, 6.8]) placeBench(house, front - 1, Z, -Math.PI / 2, 2.2, { floor });
  const hooks = standHere(house, X - 0.1, 5, -Math.PI / 2);
  hooks.box(5.4, 0.14, 0.03, wood, 0, 1.65, 0);
  for (let u = -2.5; u <= 2.5; u += 0.28) hooks.box(0.03, 0.05, 0.1, house.paint('#3a3a38'), u, 1.67, 0.05);
}

/**
 * Builds everything inside, and hangs the door.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from drillHallLooks
 */
export function buildDrillHallRooms(house, looks) {
  const { x, z } = HALL_WITHIN;
  lineHall(house);
  layFloorAndCeiling(house, [-x, x, -z, z], { map: hallBoards() });
  house.floor(-HALL_SHELL.long - 0.7, x, -z, z, 0.02);
  buildPorchAndGallery(house);
  paintHandballCourt(house);
  placeGoals(house);
  furnishDrillHall(house);
  const { half, spring, top } = DRILL_DOOR;
  const leaf = { wood: looks.frame, rail: looks.sill, iron: looks.iron };
  hangDoor(
    house,
    { side: 'g', at: -HALL_SHELL.long + 0.22, out: -1, bottom: 0 },
    {
      ...{ at: 0, width: half * 2, y0: 0.03, y1: top, kind: 'door' },
      buildLeaf: archedLeaf(leaf, { half, spring }, [0.05, 0.95, 1.9, 2.7]),
    },
  );
}
