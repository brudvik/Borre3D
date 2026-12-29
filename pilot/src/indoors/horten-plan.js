/**
 * @file The ground floor of Horten station, from the plan in Borreminne 1994, pp. 71-77.
 */

/** Ends of the main part and of the wing along the house, and half the width of each. */
export const MAIN = { x0: -10.8, x1: 4.3, half: 4.65, eaves: 6.35, ridge: 8.7 };

/** The wing: it stands across the main part. */
export const WING = { x0: 4.3, x1: 10.9, z0: -6.1, z1: 6.03, eaves: 7.05, ridge: 8.75 };

/** A window of the lower storey. */
const lowWindow = (at, width = 1.35) => ({
  at,
  width,
  y0: 0.95,
  y1: 2.9,
  kind: 'window',
  look: { columns: 3 },
});

/** A narrow window beside a door. */
const narrowWindow = (at) => ({ at, width: 0.62, y0: 0.95, y1: 2.35, kind: 'window' });

/**
 * A window of a room that is not open to the public, and not built.
 *
 * @param {Object} window - the window
 */
const closedWindow = (window) => ({ ...window, isClosed: true });

/** Glazed double doors with a light above. */
const wideDoor = (at) => ({ at, width: 1.3, y0: 0, y1: 2.55, kind: 'door', isGlazed: true });

/** The plan of the ground floor, for createOpenHouse. */
export const HORTEN_WALLS = [
  // towards the platform: 2nd class, vestibule and office, each with a door
  {
    side: 'l',
    at: MAIN.half,
    from: MAIN.x0,
    to: MAIN.x1,
    out: 1,
    openings: [
      lowWindow(-9.5),
      wideDoor(-7.2),
      lowWindow(-4.9, 1),
      wideDoor(-3.1),
      lowWindow(-1.3, 1),
      lowWindow(2.9, 1.2),
    ],
  },
  // towards the street
  {
    side: 'l',
    at: -MAIN.half,
    from: MAIN.x0,
    to: MAIN.x1,
    out: -1,
    openings: [
      lowWindow(-9.1),
      closedWindow(narrowWindow(-5)),
      { ...wideDoor(-3.1), isGlazed: false },
      closedWindow(narrowWindow(-1.5)),
      closedWindow(lowWindow(1.9)),
    ],
  },
  { side: 'g', at: MAIN.x0, from: -MAIN.half, to: MAIN.half, out: -1, openings: [] },
  // the wing
  {
    side: 'l',
    at: WING.z1,
    from: WING.x0,
    to: WING.x1,
    out: 1,
    openings: [lowWindow(6, 1.2), lowWindow(8.8, 1.2)].map(closedWindow),
  },
  {
    side: 'l',
    at: WING.z0,
    from: WING.x0,
    to: WING.x1,
    out: -1,
    openings: [
      closedWindow(narrowWindow(5.6)),
      { at: 7.4, width: 1.1, y0: 0, y1: 2.5, kind: 'shut' },
      closedWindow(narrowWindow(9.2)),
    ],
  },
  {
    side: 'g',
    at: WING.x1,
    from: WING.z0,
    to: WING.z1,
    out: 1,
    openings: [lowWindow(-3), lowWindow(3)].map(closedWindow),
  },
  { side: 'g', at: WING.x0, from: MAIN.half, to: WING.z1, out: -1, openings: [] },
  { side: 'g', at: WING.x0, from: WING.z0, to: -MAIN.half, out: -1, openings: [] },
  // inside: the office, the vestibule, 2nd class, the ladies' room, the passage and what is closed to the public
  { side: 'g', at: WING.x0, from: -MAIN.half, to: MAIN.half },
  { side: 'l', at: 0.03, from: -0.37, to: WING.x0 },
  {
    side: 'g',
    at: -0.37,
    from: -MAIN.half,
    to: MAIN.half,
    openings: [
      { at: 1.45, width: 1.25, y0: 1.08, y1: 1.98, kind: 'hatch' },
      { at: 3.35, width: 0.9, y0: 0, y1: 2.1, kind: 'door' },
    ],
  },
  {
    side: 'l',
    at: -2.28,
    from: -5.9,
    to: -0.37,
    openings: [{ at: -3.1, width: 1.25, y0: 0, y1: 2.3, kind: 'door', isGlazed: true }],
  },
  { side: 'g', at: -4.13, from: -MAIN.half, to: -2.28, openings: [] },
  {
    side: 'g',
    at: -2.1,
    from: -MAIN.half,
    to: -2.28,
    openings: [{ at: -3.3, width: 0.8, y0: 0, y1: 2.1, kind: 'shut' }],
  },
  {
    side: 'g',
    at: -5.9,
    from: -MAIN.half,
    to: MAIN.half,
    openings: [
      { at: -3.5, width: 0.75, y0: 0, y1: 2.1, kind: 'shut' },
      { at: 3.3, width: 1.1, y0: 0, y1: 2.2, kind: 'door' },
    ],
  },
  {
    side: 'l',
    at: -1.3,
    from: MAIN.x0,
    to: -5.9,
    openings: [{ at: -8.2, width: 0.9, y0: 0, y1: 2.1, kind: 'door' }],
  },
];
