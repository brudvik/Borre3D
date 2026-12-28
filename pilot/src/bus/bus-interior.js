/**
 * @file Inside the bus: the driver's place, seats two and two, racks, curtains, lamps and notices.
 *
 * After photos of a Volvo B725 from 1957 (T. Lunde, Vest-Agder-museet, CC BY 2.0) and of NSB's bus D-14949. The first
 * one has the wheel on the right, so the driver's place is mirrored.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture } from '../core/building-parts.js';
import { indoorPaint, indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { BUS_LAMPS } from './bus-body.js';
import { BUS } from './bus-shapes.js';

/** Metres between two rows of seats. */
const ROW = 0.78;

/** Where the backs of the seats are along the bus, on the right side and on the left. */
export const SEAT_ROWS = {
  right: Array.from({ length: 6 }, (_, i) => 0.35 - i * ROW),
  left: Array.from({ length: 8 }, (_, i) => 1.91 - i * ROW),
};

/** A seat for two: from and to, measured from the middle of the bus. */
const BUS_SEAT = { from: 0.27, to: 1.15 };

/**
 * One seat for two, facing forward.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - where the back is
 * @param {number} from - one edge
 * @param {number} to - the other edge
 */
function addSeat(build, X, from, to) {
  const hide = indoorPaint(BUS_LAMPS, '#263f6b', { roughness: 0.5 });
  const metal = indoorPaint(BUS_LAMPS, '#b5b5ae', { metalness: 0.6, roughness: 0.3 });
  const [middle, width] = [(from + to) / 2, Math.abs(to - from)];
  const { floor } = BUS;
  build.box(0.44, 0.11, width, hide, X + 0.24, floor + 0.34, middle);
  build.box(0.07, 0.52, width - 0.03, hide, X - 0.02, floor + 0.42, middle, 0, 0, 0.12);
  build.box(0.03, 0.03, width, metal, X - 0.08, floor + 0.97, middle);
  for (const Z of [from, to]) {
    build.box(0.03, 0.98, 0.03, metal, X - 0.05, floor, Z, 0, 0, 0.07);
    build.box(0.03, 0.34, 0.03, metal, X + 0.4, floor, Z);
  }
}

/**
 * The driver's place: seat, wheel, instruments, and the engine under its cover beside.
 *
 * @param {Object} build - builder from createBuilder
 */
function addDriverPlace(build) {
  const { floor, belt } = BUS;
  const dark = indoorPaint(BUS_LAMPS, '#2b2c2c', { roughness: 0.6 });
  const metal = indoorPaint(BUS_LAMPS, '#b5b5ae', { metalness: 0.6, roughness: 0.3 });
  const grey = indoorPaint(BUS_LAMPS, '#7c8788');
  addSeat(build, 2.95, -0.98, -0.46);
  build.add(
    new THREE.TorusGeometry(0.25, 0.016, 8, 30),
    dark,
    3.72,
    floor + 0.78,
    -0.72,
    0,
    -Math.PI / 2,
    0.5,
  );
  build.box(0.04, 0.75, 0.04, dark, 3.86, floor + 0.05, -0.72, 0, 0, 0.5);
  build.box(0.36, 0.03, 0.03, dark, 3.72, floor + 0.77, -0.72, 0, Math.PI / 2, 0);
  build.box(0.34, 0.5, 2.1, grey, 4.36, floor + 0.1, 0);
  build.box(0.4, 0.06, 2.1, dark, 4.38, belt, 0);
  build.box(1.15, 0.52, 0.62, grey, 3.65, floor, 0.02);
  build.box(1.05, 0.04, 0.56, dark, 3.65, floor + 0.52, 0.02);
  for (const [Z, radius] of [
    [-0.84, 0.05],
    [-0.7, 0.07],
    [-0.56, 0.05],
  ])
    build.add(
      new THREE.CylinderGeometry(radius, radius, 0.02, 16),
      metal,
      4.18,
      floor + 0.52,
      Z,
      0,
      0,
      Math.PI / 2,
    );
  // the gear lever, and the rail behind the driver
  build.box(0.025, 0.4, 0.025, metal, 3.3, floor + 0.5, -0.16, 0, 0, 0.2);
  build.box(0.03, 0.03, 0.9, metal, 2.72, floor + 1.05, -0.75);
  build.box(0.03, 1.05, 0.03, metal, 2.72, floor, -0.3);
}

/**
 * The panel over the windscreen, with a mirror and notices.
 *
 * @param {Object} build - builder from createBuilder
 */
function addNoticePanel(build) {
  const wood = indoorPaint(BUS_LAMPS, '#7a431f', { roughness: 0.45 });
  build.box(0.05, 0.24, 1.9, wood, 4.3, 2.36, 0);
  const print = (text) =>
    indoorPicture(
      BUS_LAMPS,
      signTexture(text, '#e9e4d3', '#1f1d1a', 768, 96, '600 54px Arial,sans-serif', '#5a4a38'),
    );
  for (const [text, Z, Y] of [
    ['Røking forbudt', 0.45, 2.53],
    ['Forstyrr ikke vognføreren', -0.5, 2.53],
    ['Stå ikke ved døren under kjøring', 0.45, 2.44],
  ])
    build.add(new THREE.PlaneGeometry(0.6, 0.075), print(text), 4.27, Y, Z, 0, -Math.PI / 2);
  const mirror = indoorPaint(BUS_LAMPS, '#9fb0b8', { metalness: 0.9, roughness: 0.08 });
  build.box(0.02, 0.09, 0.42, mirror, 4.24, 2.38, -0.42);
}

/**
 * Racks for luggage, curtains between the windows, and lamps in the ceiling.
 *
 * @param {Object} build - builder from createBuilder
 */
function addFittings(build) {
  const metal = indoorPaint(BUS_LAMPS, '#b5b5ae', { metalness: 0.6, roughness: 0.3 });
  const cloth = indoorPaint(BUS_LAMPS, '#e6e2d6', { side: 2 });
  for (const side of [-1, 1]) {
    const [from, to] = [-4.1, side > 0 ? 0.95 : 2.6];
    const [middle, length] = [(from + to) / 2, to - from];
    for (let i = 0; i < 5; i++)
      build.box(length, 0.016, 0.016, metal, middle, 2.4 + (i == 4 ? 0.05 : 0), side * (1.12 - i * 0.075));
    for (let X = from + 0.1; X < to; X += 1.03) build.box(0.02, 0.02, 0.34, metal, X, 2.385, side * 0.98);
    for (let i = -4; i <= (side > 0 ? 0 : 2); i++) {
      const X = 0.5 + 0.515 + i * 1.03;
      if (X > to) continue;
      for (const k of [-0.05, 0, 0.05])
        build.box(0.055, 0.74, 0.03, cloth, X + k, 1.57, side * (1.145 - (k ? 0 : 0.02)));
    }
  }
  for (const X of [-3.4, -1.7, 0, 1.7, 3.2]) {
    const globe = new THREE.SphereGeometry(0.11, 14, 8);
    globe.scale(1, 0.45, 1);
    build.add(globe, lampGlobe(BUS_LAMPS), X, 2.82, 0);
    build.add(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 16), metal, X, 2.83, 0);
  }
  // rails to hold on to by the door
  const { door, floor } = BUS;
  build.box(0.03, 1.72, 0.03, metal, door.from - 0.02, floor, 0.3);
  build.box(0.03, 1.72, 0.03, metal, door.to + 0.03, floor, 0.3);
  build.box(0.03, 0.03, 0.85, metal, door.from - 0.02, floor + 0.85, 0.72);
  build.box(0.03, 0.03, 0.85, metal, door.to + 0.03, floor + 0.85, 0.72);
}

/**
 * Builds everything inside the bus.
 *
 * @param {THREE.Group} group - gets the parts
 */
export function buildBusInterior(group) {
  const build = createBuilder(0, 0, 0, 0);
  const { door, floor, side } = BUS;
  const rubber = indoorPaint(BUS_LAMPS, '#4b4a46', { roughness: 0.85 });
  const edge = side - 0.08;
  const well = 0.72;
  build.box(9.1, 0.05, edge + well, rubber, -0.12, floor - 0.05, (well - edge) / 2);
  const rest = (from, to) =>
    build.box(to - from, 0.05, edge - well, rubber, (from + to) / 2, floor - 0.05, (edge + well) / 2);
  rest(-4.2, door.from);
  rest(door.to, 4.1);
  const step = indoorPaint(BUS_LAMPS, '#8d8c86', { metalness: 0.4, roughness: 0.5 });
  build.box(door.to - door.from, 0.04, side - well, step, (door.from + door.to) / 2, 0.52, (side + well) / 2);
  build.box(door.to - door.from, 0.36, 0.03, rubber, (door.from + door.to) / 2, 0.54, well);
  for (const X of [door.from, door.to])
    build.box(0.03, 0.4, side - well, rubber, X, 0.52, (side + well) / 2 - 0.02);
  for (const X of SEAT_ROWS.right) addSeat(build, X, BUS_SEAT.from, BUS_SEAT.to);
  for (const X of SEAT_ROWS.left) addSeat(build, X, -BUS_SEAT.to, -BUS_SEAT.from);
  addSeat(build, -4.45, -1.05, 1.05);
  addSeat(build, 2.45, 0.42, BUS_SEAT.to);
  addDriverPlace(build);
  addNoticePanel(build);
  addFittings(build);
  build.finish(group);
  for (const part of group.children) part.castShadow = false;
}
