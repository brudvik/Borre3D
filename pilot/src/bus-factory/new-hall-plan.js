/**
 * @file Plan of the new hall of the bus factory, HORTEN-375: where its gates, windows and skylights are.
 *
 * X runs north along the street from the middle of the hall, and the street is at -Z. The length, the width, the
 * joint in the roof and the skylights are measured in the aerial photo of 18 May 1964. The gates and windows were
 * found from Widerøe's colour photo 136525 of 14 July 1964 (National Library of Norway, public domain), where the
 * whole front is seen at a slant.
 */

/** Half the length and half the width, the height of the roof, and the underside of the ceiling, in metres. */
export const NEW_HALL = { long: 35.4, wide: 14.4, top: 6.1, ceiling: 5.55, joint: 5.1 };

/** Underside of the grey sheets above the gates. */
export const FASCIA_FOOT = 3.72;

/** The gates: middle along the hall, and whether they are tilted open. All are as wide and as high. */
export const HALL_GATES = [
  { at: 27.8, isOpen: true },
  { at: 22.75 },
  { at: 17.75 },
  { at: 2.15 },
  { at: -2.6 },
  { at: -7.2, isOpen: true },
  { at: -22.8 },
  { at: -27.7 },
  { at: -32.6 },
];

/** Width and height of a gate. */
export const HALL_GATE = { width: 3.8, height: 3.55 };

/** The rooms in two storeys behind the yellow panels: X from and to, and how far in they go. */
export const HALL_ROOMS = { from: 5.3, to: 15.3, deep: -8.8 };

/** Windows in the front: middle, width, lower and upper edge, panes, and whether they belong to the closed rooms. */
export const HALL_WINDOWS = [
  ...[14.35, 11.1, 9.2, 6.35].flatMap((at) => [
    { at, width: 1.3, y0: 2.75, y1: 3.5, columns: 2, crossBars: 0, isRoom: true },
    { at, width: 1.3, y0: 0.95, y1: 1.95, columns: 2, crossBars: 0, isRoom: true },
  ]),
  { at: -13.3, width: 2.7, y0: 1.05, y1: 3.45, columns: 4, crossBars: 1 },
  { at: -17.65, width: 3.9, y0: 1.05, y1: 3.45, columns: 6, crossBars: 1 },
];

/** The skylights: middle along and across the hall, length and width. */
export const HALL_SKYLIGHTS = [
  [20.2, -7.8, 16.6, 4.6],
  [20, 10.7, 16.6, 4.6],
  [-5.5, -7.7, 13, 4.6],
  [-5.4, 10.9, 13, 4.6],
  [-24, -7.5, 10.2, 4.6],
  [-23.9, 10.9, 10.2, 4.6],
];

/** The columns in the middle of the hall, between the bays. */
export const HALL_COLUMNS = [30.3, 25.3, 20.25, 15.3, 10.2, -0.2, -4.9, -10.3, -15.5, -20.3, -25.3, -30.2];

/** Outer walls and the wall at the joint, for createOpenHouse. */
export function newHallWalls() {
  const { long, wide, joint, ceiling } = NEW_HALL;
  const { width, height } = HALL_GATE;
  const front = [
    ...HALL_GATES.map(({ at, isOpen }) => ({ at, width, y0: 0, y1: height, kind: isOpen ? 'gap' : 'pane' })),
    ...HALL_WINDOWS.filter(({ isRoom }) => !isRoom).map((window) => ({ ...window, kind: 'pane' })),
  ];
  const way = { at: 0, width: 4.6, y0: 0, y1: 3.9, kind: 'gap' };
  const rooms = { ...HALL_ROOMS, top: ceiling };
  return [
    { side: 'l', at: -wide + 0.11, from: -long, to: long, out: -1, openings: front },
    { side: 'l', at: wide - 0.11, from: -long, to: long, out: 1 },
    { side: 'g', at: -long + 0.11, from: -wide, to: wide, out: -1 },
    { side: 'g', at: long - 0.11, from: -wide, to: wide, out: 1 },
    { side: 'g', at: joint, from: -wide, to: wide, openings: [way] },
    { side: 'l', at: rooms.deep, from: rooms.from, to: rooms.to },
    { side: 'g', at: rooms.to, from: -wide, to: rooms.deep },
  ];
}
