/**
 * @file Measures and rooms of C. Andersens gate 1, where the newspaper Gjengangeren had its office and its printers.
 *
 * X runs along C. Andersens gate towards the north-east, and Z out towards the street. The corner house has its
 * gable to the street, and the long house stands 1.6 metres in front of it, with a gateway through it to the yard.
 * Outlines, heights and windows are measured in photos. Where the walls stood inside is not known: only that the
 * paper had the ground floor, and which rooms it had.
 */

/** Metres east and north, height of the floor, and direction of the street. */
export const PRESS_PLACE = [1567, 3805.8, 16.8, 0.796];

/** Height of the floor in the room with the newspaper press, above the other floors. */
export const PRESS_FLOOR = 0.2;

/** The corner house: from and to along the street, front, back, eaves and ridge. */
export const CORNER = { x0: -8.6, x1: 0, z1: -1.6, z0: -23.4, eaves: 7.1, ridge: 10.15 };

/** The part behind it: a roof that leans on a high wall towards the neighbour. */
export const REAR = { x0: -4.3, x1: 5.2, z1: -14.9, z0: -23.4, low: 8.4, high: 11.2 };

/** The long house, with the ridge 4.9 metres behind the front. */
export const LONG = { x0: 0, x1: 24, z1: 0, z0: -9.7, eaves: 7.55, ridge: 10.3, middle: -4.9, back: 9.1 };

/** The gateway, and the height of its lintel. */
export const ARCHWAY = { x0: 3.1, x1: 5.4, top: 1.2 };

/** The wing with the newspaper press: the roof leans on a high wall towards the north-east. */
export const PRESS_WING = { x0: 19, x1: 25.5, z1: -9.7, z0: -23, low: 5.7, high: 9.4 };

/** Height of the rooms. */
export const CEILING = 3.15;

/** Thickness of the outer walls. */
const MASONRY = 0.3;

/** Middles of the tall windows in the long house, to the right of the gateway. The door is at 8.85. */
export const BAYS = [6.9, 11.3, 13.4, 15.5, 17.9, 20, 22.3];

/** A window with a cross bar in its upper third. */
const officeWindow = (at, width = 1, y0 = 0.65, y1 = 2.3) => ({
  ...{ at, width, y0, y1 },
  kind: 'pane',
});

/** A door inside. */
const innerDoor = (at, more = {}) => ({ at, width: 0.9, y0: 0, y1: 2.05, kind: 'door', ...more });

/** Colour of the doors to the street, which are dark in the photos. */
const STREET_DOOR = '#4a3628';

/** An outer wall. */
const outer = (side, at, from, to, out, openings = [], more = {}) => ({
  ...{ side, at: at - (out * MASONRY) / 2, from, to, out, openings },
  thickness: MASONRY,
  ...more,
});

/** Where the big window and the door of the office are, along the front of the corner house. */
export const OFFICE_FRONT = { shop: [-6.25, 2.1, 0.08, 2.3], door: -4.1, window: -1.75 };

/** The office: the public, the counter, the editor, the editorial room, and the archive by the gateway. */
export const OFFICE_WALLS = [
  outer('l', CORNER.z1, CORNER.x0 + 0.15, -0.15, 1, [
    officeWindow(...OFFICE_FRONT.shop),
    {
      at: OFFICE_FRONT.door,
      width: 0.98,
      y0: 0,
      y1: 2.3,
      kind: 'door',
      isGlazed: true,
      hinge: 1,
      colour: STREET_DOOR,
    },
    officeWindow(OFFICE_FRONT.window, 1, 0.55, 2.25),
  ]),
  outer('g', CORNER.x0, REAR.z1, CORNER.z1 - 0.15, -1, [
    officeWindow(-12.3, 1.1),
    officeWindow(-9, 1.1),
    officeWindow(-5.7, 1.1),
    officeWindow(-3.2, 1.1),
  ]),
  outer('g', CORNER.x1, REAR.z1, LONG.z0, 1, [officeWindow(-11.2, 1.1), innerDoor(-13.6)]),
  { side: 'g', at: -0.15, from: LONG.z0, to: -1.75, openings: [innerDoor(-4.6)] },
  {
    side: 'l',
    at: REAR.z1,
    from: CORNER.x0 + 0.15,
    to: -0.15,
    openings: [innerDoor(-6.8, { kind: 'shut' })],
  },
  { side: 'l', at: -7.2, from: CORNER.x0 + 0.15, to: -2.2 },
  { side: 'g', at: -2.2, from: -10.8, to: -7.2, openings: [innerDoor(-8.2)] },
  { side: 'l', at: -10.8, from: CORNER.x0 + 0.15, to: -0.15, openings: [innerDoor(-1.15)] },
  // the archive, with its window to the street
  outer('g', LONG.x0, CORNER.z1, -0.15, -1),
  outer('l', LONG.z1, 0.15, ARCHWAY.x0 - 0.1, 1, [officeWindow(1.75, 0.95, 0.7, 2.65)]),
  outer('l', LONG.z0, -0.15, ARCHWAY.x0 - 0.1, -1),
  { side: 'g', at: ARCHWAY.x0 - 0.1, from: LONG.z0 + 0.15, to: -0.15 },
];

/** Hall, machine setting, job printing and hand setting. */
export const SETTING_WALLS = [
  outer('l', LONG.z1, ARCHWAY.x1 + 0.1, LONG.x1 - 0.15, 1, [
    ...BAYS.map((at) => officeWindow(at, 0.95, 0.7, 2.65)),
    { at: 8.85, width: 1.2, y0: 0, y1: 2.65, kind: 'door', isGlazed: true, colour: STREET_DOOR },
  ]),
  outer('g', LONG.x1, LONG.z0 + 0.15, -0.15, 1),
  outer('l', LONG.z0, ARCHWAY.x1 + 0.1, LONG.x1 - 0.15, -1, [
    officeWindow(7, 1.2, 0.9, 2.65),
    innerDoor(9.4, { width: 1.1, y1: 2.15 }),
    officeWindow(12, 1.2, 0.9, 2.65),
    officeWindow(16.2, 1.2, 0.9, 2.65),
    innerDoor(21, { width: 1.7, y1: 2.35 }),
  ]),
  { side: 'g', at: ARCHWAY.x1 + 0.1, from: LONG.z0 + 0.15, to: -0.15 },
  { side: 'g', at: 10.1, from: -4.6, to: -0.15, openings: [innerDoor(-3.4)] },
  {
    side: 'l',
    at: -4.6,
    from: ARCHWAY.x1 + 0.1,
    to: 14.45,
    openings: [innerDoor(8.85)],
  },
  { side: 'g', at: 14.45, from: LONG.z0 + 0.15, to: -0.15, openings: [innerDoor(-7), innerDoor(-3.4)] },
];

/** The room with the newspaper press. */
export const PRESS_WALLS = [
  outer('g', PRESS_WING.x1, PRESS_WING.z0 + 0.15, PRESS_WING.z1 - 0.15, 1),
  outer('g', PRESS_WING.x0, PRESS_WING.z0 + 0.15, PRESS_WING.z1, -1, [
    innerDoor(-20.6, { width: 1.9, y1: 2.4 }),
    ...[-18, -15.4, -12.8].map((at) => officeWindow(at, 1.3, 1, 2.7)),
  ]),
  outer('l', PRESS_WING.z0, PRESS_WING.x0 + 0.15, PRESS_WING.x1 - 0.15, -1),
  outer('l', PRESS_WING.z1, LONG.x1, PRESS_WING.x1 - 0.15, 1),
];
