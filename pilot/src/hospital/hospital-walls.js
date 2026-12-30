/**
 * @file The walls of Horten sykehus on each floor, made from the rooms in hospital-plan.js.
 */
import {
  HOSPITAL_FLOORS,
  HOSPITAL_ROOMS,
  MAIN_BLOCK,
  NORTH_EAST_ROOMS,
  NORTH_PASSAGE,
  NORTH_WING,
  WARD_CORRIDOR,
  SICK_TERRACE,
  STAIRWELL,
  WEST_WING,
  WINDOW_COLUMNS,
} from './hospital-plan.js';

/** Thickness of the outer walls. */
export const OUTER = 0.36;

/** Height of the doors inside. */
export const DOOR_TOP = 2.1;

/** The door of the main entrance, under the canopy, and the door to the yard at the back. */
export const HOSPITAL_DOORS = { front: { at: 26.2, width: 1.7 }, back: { at: 23.3, width: 1.5 } };

/** Colour of the doors to the outside. */
const HOSPITAL_DOOR_COLOUR = '#6b3a28';

/** Is this floor there in the low wings? */
const hasWings = (number) => number < 4;

/** Is this one of the two floors with wards? */
const isWard = (number) => number == 2 || number == 3;

/** A tall window with a narrow pane at the top. */
const tallWindow = (floor, at, width = 0.94) => ({
  ...{ at, width, y0: floor + 0.72, y1: floor + 2.7, kind: 'window' },
  look: { columns: 1, crossBars: 0, sill: false },
});

/** A small window, as in the basement. */
const smallWindow = (at, y0, y1, width = 0.86) => ({
  ...{ at, width, y0, y1, kind: 'window' },
  look: { columns: 1, crossBars: 0, sill: false },
});

/** An opening for a door that stands open. */
const doorway = (floor, at, width = 1.1) => ({ at, width, y0: floor, y1: floor + DOOR_TOP, kind: 'gap' });

/** The width of the door to a room. */
export const doorWidth = ({ isWide }) => (isWide ? 1.7 : 1.1);

/**
 * An outer wall, from its outer face. It goes on up to the next floor.
 *
 * @param {number} number - the floor
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} face - where its outer face is
 * @param {number[]} range - from and to
 * @param {number} out - 1 or -1: the direction that is outside
 * @param {Object[]} [openings] - windows and doors
 */
function outerWall(number, side, face, [from, to], out, openings = []) {
  const floor = HOSPITAL_FLOORS[number];
  return {
    ...{ side, at: face - (out * OUTER) / 2, from: from + OUTER / 2, to: to - OUTER / 2, out, openings },
    ...{ thickness: OUTER, bottom: floor, top: HOSPITAL_FLOORS[number + 1] ?? MAIN_BLOCK.top },
  };
}

/**
 * Windows along the back, one in the middle of each room that is not a passage.
 *
 * @param {number} number - the floor
 * @param {number[]} range - from and to
 */
function backWindows(number, [from, to]) {
  const floor = HOSPITAL_FLOORS[number];
  return HOSPITAL_ROOMS[number].north
    .filter(({ use }) => use != 'backDoor' && use != 'dayRoom')
    .flatMap(({ x0, x1 }) => {
      const count = Math.max(1, Math.round((x1 - x0) / 3.6));
      return Array.from({ length: count }, (_, i) => x0 + ((x1 - x0) * (i + 0.5)) / count);
    })
    .filter((at) => at > from + 0.9 && at < to - 0.9)
    .map((at) => tallWindow(floor, at));
}

/**
 * The outer walls of the main house.
 *
 * @param {number} number - the floor
 */
function mainOuterWalls(number) {
  const floor = HOSPITAL_FLOORS[number];
  const { x0, x1, z0, z1 } = MAIN_BLOCK;
  const { front, back } = HOSPITAL_DOORS;
  const door = { y0: floor, y1: floor + 2.15, kind: 'door', isGlazed: true, colour: HOSPITAL_DOOR_COLOUR };
  const columns = WINDOW_COLUMNS.main.slice(0, number == 4 ? 9 : 8);
  const south = number
    ? columns.map((at) => tallWindow(floor, at))
    : [...WINDOW_COLUMNS.mainBasement.map((at) => smallWindow(at, 1.3, 2.4)), { ...front, ...door }];
  const east = [
    () => [smallWindow(-8.9, 1, 2.1, 1)],
    ...Array(3).fill(() => WINDOW_COLUMNS.gable.map((at) => tallWindow(floor, at))),
    () => [-9.5, -7.45, -5.4].map((at) => smallWindow(at, floor + 1.35, floor + 2.35, 0.95)),
  ][number]();
  const north = number ? backWindows(number, [NORTH_WING.x1, x1]) : [];
  if (number == 1) north.push({ ...back, ...door });
  const walls = [
    outerWall(number, 'l', z1, [number == 4 ? x0 : -OUTER / 2, x1], 1, south),
    outerWall(number, 'g', x1, [z0, z1], 1, east),
    outerWall(number, 'l', z0, [number == 0 ? x0 : NORTH_WING.x1 - OUTER, x1], -1, north),
  ];
  if (number == 4) {
    const terraceDoor = { ...door, at: -3.2, width: 1.1 };
    walls.push(
      outerWall(number, 'g', x0, [z0, z1], -1, [terraceDoor]),
      outerWall(number, 'l', z0, [x0, NORTH_WING.x1 + OUTER], -1, [
        { ...door, at: (NORTH_PASSAGE.x0 + NORTH_PASSAGE.x1) / 2, width: 1.1 },
      ]),
    );
  }
  return walls;
}

/**
 * The outer walls of the two low wings.
 *
 * @param {number} number - the floor
 */
function wingOuterWalls(number) {
  if (!hasWings(number)) return [];
  const floor = HOSPITAL_FLOORS[number];
  const { x0, z0, z1 } = WEST_WING;
  const start = isWard(number) ? SICK_TERRACE.x1 : x0;
  const south = number
    ? WINDOW_COLUMNS.west.map((at) => tallWindow(floor, at))
    : WINDOW_COLUMNS.westBasement.map((at) => smallWindow(at, 1.35, 2.4, 0.8));
  if (number == 1) south.unshift(smallWindow(-29.4, floor + 1.9, floor + 2.7, 0.7));
  const gableEnd = isWard(number) ? SICK_TERRACE.z0 : z1;
  const gable = [
    [],
    [smallWindow(-11.2, floor + 1, floor + 2.6, 0.9), smallWindow(-9.9, floor + 1, floor + 2.6, 0.9)],
    ...Array(2).fill([-12.2, -11, -9.8].map((at) => tallWindow(floor, at, 0.85))),
  ][number];
  const walls = [
    outerWall(number, 'l', z1, [start, OUTER / 2], 1, south),
    outerWall(number, 'g', x0, [z0, gableEnd], -1, gable),
    outerWall(
      number,
      'l',
      z0,
      [x0, number ? NORTH_WING.x0 + OUTER : 0],
      -1,
      number ? backWindows(number, [x0, NORTH_WING.x0]) : [],
    ),
  ];
  if (!number) return walls;
  if (isWard(number))
    walls.push(
      outerWall(number, 'l', SICK_TERRACE.z0, [x0, SICK_TERRACE.x1 + OUTER], 1, [
        tallWindow(floor, -31.9),
        {
          at: -29.8,
          width: 1.3,
          y0: floor,
          y1: floor + 2.5,
          kind: 'door',
          isGlazed: true,
          colour: HOSPITAL_DOOR_COLOUR,
        },
      ]),
      outerWall(number, 'g', SICK_TERRACE.x1, [SICK_TERRACE.z0 - OUTER, z1], -1),
    );
  const north = NORTH_WING;
  const rooms = HOSPITAL_ROOMS[number].wing ?? [];
  const inWing = (places) => places.map((at) => tallWindow(floor, at));
  walls.push(
    outerWall(
      number,
      'g',
      north.x0,
      [north.z0, z0],
      -1,
      inWing(rooms.map((room) => (room.z0 + room.z1) / 2)),
    ),
    outerWall(number, 'g', north.x1, [north.z0, north.z1], 1, inWing([-21.3, -17])),
    outerWall(number, 'l', north.z0, [north.x0, north.x1], -1, inWing([-0.6, 2.6, 6.2, 9])),
  );
  return walls;
}

/**
 * The walls along the corridor, and those between the rooms.
 *
 * @param {number} number - the floor
 */
function innerWalls(number) {
  const floor = HOSPITAL_FLOORS[number];
  const walls = [];
  const { south, north, wing = [] } = HOSPITAL_ROOMS[number];
  for (const [rooms, at, backOf] of [
    [south, WARD_CORRIDOR.z1, () => -OUTER / 2],
    [north, WARD_CORRIDOR.z0, (x0) => (x0 < 0 ? WEST_WING.z0 : MAIN_BLOCK.z0) + OUTER / 2],
  ]) {
    for (const room of rooms) {
      const { x0, x1, door, isOpen, isShut, isGlazed } = room;
      if (isOpen) continue;
      const openings = isShut ? [] : [doorway(floor, door, doorWidth(room))];
      const [from, to] = [Math.max(x0, WEST_WING.x0 + OUTER / 2), Math.min(x1, MAIN_BLOCK.x1 - OUTER / 2)];
      walls.push({ side: 'l', at, from, to, isGlazed, openings });
    }
    const edges = [...new Set(rooms.flatMap(({ x0, x1 }) => [x0, x1]))];
    for (const X of edges) {
      if (X == WEST_WING.x0 || X == MAIN_BLOCK.x1 || (number == 4 && X == 0)) continue;
      if (X == SICK_TERRACE.x1 && at == WARD_CORRIDOR.z1) continue;
      const [a, b] = [at, backOf(X)].sort((p, q) => p - q);
      const isFolding = number == 4 && at == WARD_CORRIDOR.z1;
      // the folding doors between the lounges stand open
      const openings = isFolding ? [{ at: -2.9, width: 4.6, y0: floor, y1: floor + 2.45, kind: 'gap' }] : [];
      walls.push({ side: 'g', at: X, from: a, to: b, openings });
    }
  }
  walls.push(...wellWalls(number));
  if (number == 0 || number == 4) return walls;
  const [westDoors, eastDoors] = [
    wing.map(({ door }) => doorway(floor, door)),
    number == 3 ? NORTH_EAST_ROOMS.map(({ door }) => doorway(floor, door)) : [],
  ];
  const end = NORTH_WING.z0 + OUTER / 2;
  walls.push(
    { side: 'g', at: NORTH_PASSAGE.x0, from: end, to: STAIRWELL.z0, openings: westDoors },
    { side: 'g', at: NORTH_PASSAGE.x1, from: end, to: MAIN_BLOCK.z0, openings: eastDoors },
    { side: 'l', at: MAIN_BLOCK.z0 + 0.07, from: NORTH_PASSAGE.x1, to: NORTH_WING.x1 - OUTER / 2 },
  );
  for (const { z0 } of [...wing.slice(0, -1)])
    walls.push({ side: 'l', at: z0, from: NORTH_WING.x0 + OUTER / 2, to: NORTH_PASSAGE.x0 });
  walls.push({
    side: 'l',
    at: NORTH_EAST_ROOMS[0].z1,
    from: NORTH_PASSAGE.x1,
    to: NORTH_WING.x1 - OUTER / 2,
  });
  return walls;
}

/**
 * The walls around the stairs and the lift.
 *
 * @param {number} number - the floor
 */
function wellWalls(number) {
  const { x1, z0 } = STAIRWELL;
  const passage = NORTH_PASSAGE.x0;
  return [
    { side: 'g', at: x1 + 0.07, from: z0, to: WARD_CORRIDOR.z0 },
    { side: 'l', at: WARD_CORRIDOR.z0, from: x1, to: passage },
    { side: 'g', at: passage, from: z0, to: WARD_CORRIDOR.z0 },
    // on three floors it goes on behind the room of the nurses, up to the west side of the north wing
    { side: 'l', at: z0 - 0.07, from: number % 4 ? NORTH_WING.x0 + 0.2 : 0.2, to: passage },
    ...(number == 0 ? [{ side: 'l', at: z0 - 0.07, from: passage, to: NORTH_PASSAGE.x1 }] : []),
  ];
}

/**
 * All walls of one floor.
 *
 * @param {number} number - the floor, 0 for the basement
 */
export const hospitalWalls = (number) => [
  ...mainOuterWalls(number),
  ...wingOuterWalls(number),
  ...innerWalls(number),
];
