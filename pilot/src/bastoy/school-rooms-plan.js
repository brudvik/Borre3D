/**
 * @file The plan of the ground floor of the school on Bastøy, from the floor plan in Statsbygg's protection plan.
 */
import { CORRIDOR_DOOR, LINK_WING, LONG_HOUSE, SCHOOL_WINDOWS, WING_WINDOWS } from './school-church-plan.js';

/** Where the inner walls are: the corridor, the hall, the classroom, and the stairs. */
export const SCHOOL_ROOMS = {
  corridor: { z0: 2.3, z1: 4.98 },
  hall: { x0: 9.2, x1: 15.4, z1: 7.6 },
  classroom: { x0: 5.8, x1: 15.38, z0: -4.96 },
  link: { z0: 7.6, x0: 12.58, x1: 14.4 },
  stairs: { x0: 15.4, wall: 15.98, landing: 19.4, x1: 21.8, z0: 1.4, spine: 4.35, z1: 7.2, half: 2.45 },
};

/** A door between two rooms. */
const roomDoor = (at, more = {}) => ({ at, width: 1, y0: 0, y1: 2.15, kind: 'door', ...more });

/** An opening for a window that is made with the walls outside. */
const windowGap = (width, y0, y1) => (at) => ({ at, width, y0, y1, kind: 'pane' });

/**
 * The walls of the ground floor.
 */
export function schoolWalls() {
  const { corridor, hall, classroom, link, stairs } = SCHOOL_ROOMS;
  const { width, y0, y1 } = SCHOOL_WINDOWS;
  const south = LONG_HOUSE.x0 + 0.13;
  const pane = windowGap(width, y0, y1);
  const { u, width: wide, top } = CORRIDOR_DOOR;
  const { storey } = LONG_HOUSE;
  const tall = { bottom: 0, top: 10.6, dado: 0 };
  return [
    { side: 'l', at: 5.07, from: south, to: hall.x0, out: 1, openings: SCHOOL_WINDOWS.east.map(pane) },
    {
      ...{ side: 'g', at: south, from: corridor.z0, to: 5.09, out: -1 },
      openings: [{ at: u, width: wide, y0: 0, y1: top, kind: 'door', colour: '#33423a' }],
    },
    {
      ...{ side: 'l', at: corridor.z0, from: south, to: hall.x1 },
      openings: [
        roomDoor(-12.4, { kind: 'shut' }),
        roomDoor(-6.8, { kind: 'shut' }),
        roomDoor(-4.2, { kind: 'shut' }),
        roomDoor(3.9, { kind: 'shut' }),
        roomDoor(13.6),
      ],
    },
    {
      side: 'g',
      at: hall.x0,
      from: corridor.z0,
      to: 5.1,
      openings: [roomDoor(3.6, { width: 1.3, isGlazed: true })],
    },
    {
      ...{ side: 'g', at: hall.x1, from: corridor.z0, to: hall.z1 },
      openings: [{ at: 5.85, width: 2.5, y0: 0, y1: 3.3, kind: 'gap' }],
    },
    {
      ...{ side: 'l', at: hall.z1, from: link.x0 - 0.2, to: hall.x1 },
      openings: [roomDoor(13.4, { width: 1.3, isGlazed: true })],
    },
    // the classroom
    {
      ...{ side: 'l', at: classroom.z0 - 0.11, from: classroom.x0, to: classroom.x1, out: -1 },
      openings: SCHOOL_WINDOWS.west.slice(0, 3).map(pane),
    },
    { side: 'g', at: classroom.x0, from: classroom.z0, to: corridor.z0 },
    { side: 'g', at: classroom.x1, from: classroom.z0, to: corridor.z0 },
    // the corridor to the gymnasium
    {
      ...{ side: 'g', at: link.x0 - 0.11, from: link.z0, to: LINK_WING.z1, out: -1 },
      openings: WING_WINDOWS.link.map(windowGap(1.44, ...WING_WINDOWS.linkEdges)),
    },
    {
      ...{ side: 'g', at: link.x1, from: link.z0, to: LINK_WING.z1 },
      openings: [9, 12.6, 14.6, 16.6, 18.9].map((at) => roomDoor(at, { width: 0.85, kind: 'shut' })),
    },
    // the stairs in the tower, and the short way to it from the long house
    { ...tall, side: 'l', at: stairs.z1, from: stairs.wall, to: stairs.x1 },
    {
      ...{ ...tall, side: 'l', at: stairs.z0, from: stairs.wall, to: stairs.x1 },
      openings: [roomDoor(17.1, { kind: 'shut', y1: 1.9 })],
    },
    { side: 'l', at: stairs.z1, from: stairs.x0, to: stairs.wall, top: 3.9 },
    { side: 'l', at: stairs.z0, from: stairs.x0, to: stairs.wall, top: 3.9 },
    {
      ...{ ...tall, side: 'g', at: stairs.x1 + 0.02, from: stairs.z0, to: stairs.z1, out: 1 },
      openings: [2.95, 5.65].map(windowGap(1.2, 3.5, 5.8)),
    },
    {
      ...{ ...tall, side: 'g', at: stairs.wall, from: stairs.z0, to: stairs.z1, bottom: 3.9 },
      openings: [{ at: 2.85, width: 1.2, y0: storey, y1: storey + 2.15, kind: 'gap' }],
    },
  ];
}
