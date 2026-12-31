/**
 * @file The measures of the inside of Borre church, in metres. X runs east along the church, Z south, and heights are
 * from the foot of the walls outside.
 *
 * The nave is 15.50 x 11.20 m inside. The chancel, the walls and the openings are measured in Thrap-Meyer's plan and
 * section from about 1870, and what was new in 1928 in the architects' two sections and in photographs.
 */
import { groundHeight } from '../../core/terrain.js';
import { archOutline, rectangle } from './church-shapes.js';

/** The nave: from and to along the church, half its width, the floor, and the ceiling. */
export const NAVE = { west: -7.35, east: 8.15, half: 5.6, floor: -0.1, beams: 6.5, ceiling: 6.82 };

/** The chancel. Its floor is one step higher. */
export const CHANCEL = { west: 9.75, east: 18.4, north: -2.7, south: 2.6, floor: 0.06, ceiling: 5.3 };

/** The sacristy, behind the wall that the altar stands before. */
export const SACRISTY = { west: 19.7, east: 25.3, north: -1.65, south: 2.35, floor: 0.06, ceiling: 3.5 };

/** The door behind the altar: its middle, half its width in the chancel and in the sacristy, and its top. */
export const SACRISTY_DOOR = { Z: -0.05, outer: 0.64, inner: 0.58, top: 2.03 };

/** The glass in the south door of the sacristy: its middle, and its size. */
export const SACRISTY_PANE = { X: 23.15, y: 1.55, Z: 3.74, width: 0.62, height: 0.95 };

/**
 * The outline of the door behind the altar, on one of the two sides of the wall.
 *
 * @param {number} X - that side of the wall
 */
export function sacristyDoorway(X) {
  const { Z, outer, inner, top } = SACRISTY_DOOR;
  const half = X > CHANCEL.east ? inner : outer;
  return rectangle(Z - half, Z + half, CHANCEL.floor, top);
}

/** The arch between them: half its width, where it starts to curve, and its top. */
export const ARCH = { half: 1.55, spring: 2.5, top: 4.05 };

/** The porch. */
export const PORCH_ROOM = { west: -15.1, east: -9.5, north: -3.3, south: 2.9, floor: 0.1, ceiling: 4.75 };

/** The round window in the porch, by the upper end of the stairs: its middle, and the two faces of the wall. */
export const ROUND_WINDOW = { X: -10.7, y: 3.7, radius: 0.42, outer: 3.1, inner: 2.9 };

/** The niche around the outer door: its middle, half its width, where its arch starts and ends, and its back wall. */
export const PORTAL_NICHE = { middle: -0.2, half: 1.13, low: -0.6, spring: 3.26, top: 4.37, back: -15.45 };

/** The way from the porch to the nave: half its width, and where its arch starts and ends. */
export const PORTAL = { half: 0.74, spring: 2.3, top: 3.04 };

/** The galleries: how far they reach from the walls, the floor, the edge under the panels, and the top of the rail. */
export const GALLERY = { depth: 2.9, floor: 2.55, under: 2.3, rail: 3.5 };

/** The doors from the stairs to the gallery: their middles across the church. */
export const STAIR_DOORS = { north: -2.8, south: 2.4 };

/**
 * The windows: middle, lower edge, width, height, the outer and the inner face of the wall, and the inner opening.
 * Measured in two photos that agree within 10 cm: from the ground in 1950, and from the air in 1963.
 */
export const CHURCH_WINDOWS = [
  { X: -0.65, y: 1.35, width: 1.3, height: 3.45, outer: 7, inner: 5.6, wide: 1.46, low: 0.86, high: 5.5 },
  { X: 4.8, y: 1.35, width: 1.3, height: 3.45, outer: 7, inner: 5.6, wide: 1.46, low: 0.86, high: 5.5 },
  { X: 15.4, y: 1.85, width: 1.2, height: 2.55, outer: 5, inner: 2.6, wide: 1.2, low: 0.9, high: 4.75 },
];

/**
 * The outline of the glass in a window: straight sides, and a slightly curved top.
 *
 * @param {Object} window - from CHURCH_WINDOWS
 * @param {number} [more] - metres outside the glass
 */
export function paneOutline({ X, y, width, height }, more = 0) {
  return archOutline(X, width / 2 + more, y - more, y + height - 0.12 + more, y + height + 0.02 + more);
}

/** Where the church stands: metres east and north, height of the foot of the walls, and direction in radians. */
export const churchPlace = () => [84.5, -5.6, groundHeight(82, -16) - 0.1, (8.5 * Math.PI) / 180];

/** The areas where the ground is cut away: middle, angle, half length and half width. */
export function churchCellars() {
  const [x, y, , angle] = churchPlace();
  const area = (X, Z, halfLength, halfWidth) => [
    x + Math.cos(angle) * X + Math.sin(angle) * Z,
    y + Math.sin(angle) * X - Math.cos(angle) * Z,
    angle,
    halfLength,
    halfWidth,
  ];
  return [
    area(0.35, 0, 9.7, 6.8),
    area(14.9, 0.4, 5.3, 4.3),
    area(23.3, 0.7, 3.4, 3.24),
    area(-12.5, -0.2, 3.35, 3.15),
  ];
}

/**
 * Is a point inside the walls of the church?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function insideChurch(x, y) {
  const [east, north, , angle] = churchPlace();
  const [dx, dy] = [x - east, y - north];
  const X = dx * Math.cos(angle) + dy * Math.sin(angle);
  const Z = dx * Math.sin(angle) - dy * Math.cos(angle);
  if (X < PORCH_ROOM.west - 0.6 || X > SACRISTY.east) return false;
  return Math.abs(Z) < (X > NAVE.west && X < NAVE.east ? NAVE.half : 3.3);
}
