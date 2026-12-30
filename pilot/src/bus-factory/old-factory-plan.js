/**
 * @file Plan of the two old halls of the bus factory that one can walk into, HORTEN-324.
 *
 * X runs east along each hall, towards the back street, and Z runs south. Walls and skylights are measured in the
 * aerial photo of 18 May 1964. The gates are from Widerøe's colour photos 002611 to 002614 of 19 July 1960 (National
 * Library of Norway, public domain). The ground falls towards the street, and the floors are level with the gates.
 */

/** The large hall in the north, where six skylights lie in two rows. */
export const LONG_HALL = {
  building: 4,
  long: 30.5,
  wide: 11.3,
  top: 5.2,
  ceiling: 4.75,
  gate: { width: 3.6, height: 3.7 },
  gates: [{ at: 7.6, isOpen: true }, { at: 2.9 }, { at: -2.1 }, { at: -7.1 }],
  skylights: [-13, 3, 19].flatMap((X) => [
    [X, -4.8, 12.4, 4],
    [X, 5.9, 12.4, 4],
  ]),
  columns: [-26, -20, -13, -5, 3, 11, 19, 26],
  columnRow: 0.4,
  lampRows: [-9.3, -0.8, 1.6, 9.3],
  hoists: [-9, 14],
  railAt: 0.9,
  west: { places: [-8, -4, 0, 4, 8], width: 1.9, y0: 2.6, y1: 4.2 },
  north: { places: [-26, -20, -14, -8, -2, 4, 10, 16, 22, 27], width: 1.7, y0: 3, y1: 4.5 },
};

/** The older hall beside it, which has two skylights like small roofs of glass. */
export const REPAIR_HALL = {
  building: 2,
  long: 10.5,
  wide: 13.2,
  top: 5,
  ceiling: 4.55,
  gate: { width: 3.4, height: 3.6 },
  gates: [{ at: 10.4, isOpen: true }, { at: 2.2, isOpen: true }, { at: -2.3 }, { at: -6.7 }],
  door: { at: 6.6, width: 1 },
  front: { places: [-10.9], width: 2.4, y0: 1.1, y1: 3.4 },
  skylights: [
    [-1.3, -6, 9, 3.2],
    [-1.2, 2.6, 9, 3.2],
  ],
  columns: [-5.6, 3.9],
  columnRow: 6.4,
  lampRows: [-10.4, -4.4, 0, 8.6],
  hoists: [-3],
  railAt: -4.5,
};

/** The skylights of the workshop, which is not open: middle along and across, length and width. */
export const WORKSHOP_SKYLIGHTS = [
  [-9.5, 0.5, 8, 3.2],
  [6.1, 0.3, 8, 3.2],
];

/**
 * Where the ground is cut away below the two halls: metres east and north, angle, half length and half width.
 *
 * @param {Object[]} buildings - those in the file of HORTEN-324
 */
export function factoryCellars(buildings) {
  return [LONG_HALL, REPAIR_HALL].map(({ building, long, wide }) => {
    const [x, y, angle] = buildings[building].box;
    return [x, y, angle, long - 0.06, wide - 0.06];
  });
}
