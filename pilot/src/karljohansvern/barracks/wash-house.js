/**
 * @file A wash house in the yard between barracks C and D that the visitor can enter, KARLJOHANSVERN-008: the walls,
 * the roof, the stairs and the drying loft. What stands in it is in `wash-gear.js`.
 *
 * Borreminne 2016, p. 50, tells what was in the wash houses: a large copper fired with wood, water from a tap, the
 * mangle, and stairs to an upper floor that was partly open, with lines. Where each thing stood is assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { chimney } from '../../core/building-parts.js';
import { paint } from '../../core/materials.js';
import { addGabledRoof } from '../../houses/roofs.js';
import { startHouse } from '../../horten/drawn-house.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { layHomeFlight, raiseRail } from './flat-stairs.js';
import { furnishWashHouse, hangLoftWash } from './wash-gear.js';

/** Which building in the file the open wash house is. */
const WASH_INDEX = 1;

/** Measures: half the length and the width, the thickness of the walls, the floor over the ground, the loft. */
export const WASH = { half: 6.2, side: 4.65, thick: 0.35, floor: 0.06, loft: 2.6, edge: 0.4 };

/** The flight to the loft: both sides of it, its foot and its top. */
const WASH_STAIRS = { X0: 0.5, X1: 1.4, from: 3.3, to: 0.5, steps: 13 };

/** How far from the middle one can stand upright on the loft. */
const UPRIGHT_LOFT = 2.35;

/** A window in the long walls. */
const washWindow = (at, width = 1.1, y0 = 1.04, high = 1.3) => ({
  ...{ at, width, y0, y1: y0 + high, kind: 'window' },
  look: { columns: 2, crossBars: width > 1 ? 2 : 1 },
});

/** The holes in the wall to the west and in the one to the east. */
const WASH_HOLES = {
  west: [
    washWindow(3.97),
    { at: 0.99, width: 1, y0: 0, y1: 2, kind: 'door', colour: '#7c3a2c' },
    washWindow(-1.98),
    washWindow(-4.7, 0.6, 1.24, 0.7),
  ],
  east: [washWindow(-3.1), washWindow(2.48)],
};

/**
 * The roof from the inside, which is open to the boards, and the gables above the walls.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} ridge - height over the floor
 * @param {number} slope - of the roof
 * @param {number} out - how far the roof reaches outside the walls
 */
function lineWashRoof(house, ridge, slope, out) {
  const { half, side, thick, loft, edge } = WASH;
  const boards = house.paint('#7b6a54', { kind: 1, side: 2, roughness: 1 });
  const beam = house.paint('#6a5942', { roughness: 0.95 });
  const lime = house.paint('#d3cfc2', { side: 2, roughness: 1 });
  const [X, Z] = [half - thick, side - thick];
  const top = ridge - 0.14;
  const eaves = top - Z * slope;
  // the small roof at each end cuts off the top of the gable
  const cut = (side + out) * 0.5 + X - half - out;
  const shoulder = top - cut * slope;
  for (const e of [-1, 1]) {
    house.inner.face(
      boards,
      [-X, eaves, e * Z],
      [X, eaves, e * Z],
      [X, shoulder, e * cut],
      [X - cut, top, 0],
      [cut - X, top, 0],
      [-X, shoulder, e * cut],
    );
    house.inner.face(boards, [e * X, shoulder, -cut], [e * X, shoulder, cut], [e * (X - cut), top, 0]);
    house.inner.face(
      lime,
      [e * X, eaves - 0.3, -Z],
      [e * X, eaves - 0.3, Z],
      [e * X, eaves, Z],
      [e * X, shoulder, cut],
      [e * X, shoulder, -cut],
      [e * X, eaves, -Z],
    );
    // a small window high in the gable
    house.inner.box(0.06, 0.52, 0.62, house.paint('#dedacb'), e * (X - 0.01), 3.18, 0);
    house.inner.box(0.08, 0.4, 0.5, house.paint('#e3edf0', { roughness: 0.2 }), e * (X - 0.01), 3.24, 0);
    const long = Math.hypot(Z, top - eaves);
    for (let at = -4.8; at < 5; at += 1.2)
      house.inner.box(
        ...[0.11, 0.15, long - (Math.abs(at) > X - cut ? cut * 1.24 : 0), beam, at],
        ...(Math.abs(at) > X - cut
          ? [(eaves + shoulder) / 2 - 0.16, (e * (Z + cut)) / 2]
          : [(eaves + top) / 2 - 0.16, (e * Z) / 2]),
        e * Math.atan2(top - eaves, Z),
      );
  }
  for (const at of [-4.8, -3.6, -1.2]) house.inner.box(0.14, 0.17, 2 * Z, beam, at, loft - 0.06, 0);
  for (let at = edge + 1.5; at < X; at += 0.85) house.inner.box(0.1, 0.16, 2 * Z, beam, at, loft - 0.2, 0);
  house.inner.box(0.12, 0.2, 2 * Z, beam, edge + 0.04, loft - 0.22, 0);
}

/**
 * The floors, the stairs and the rails, and what stops the visitor.
 *
 * @param {Object} house - from createOpenHouse
 */
function layWashFloors(house) {
  const { half, side, thick, loft, edge } = WASH;
  const [X, Z] = [half - thick, side - thick];
  const stone = house.paint('#8f8b81', { kind: 5, roughness: 0.95 });
  house.inner.box(2 * X, 0.1, 2 * Z, stone, 0, -0.1, 0);
  house.floor(-X, X, -Z, Z);
  const drain = house.paint('#45433f', { roughness: 0.9 });
  house.inner.box(0.34, 0.012, 0.34, drain, -3.3, 0, 1.9);
  const woods = {
    white: house.paint('#9c8a6c', { roughness: 0.9, side: 2 }),
    tread: house.paint('#86714f', { roughness: 0.9 }),
    oak: house.paint('#7a6547', { roughness: 0.8 }),
  };
  const { X0, X1, from, to } = WASH_STAIRS;
  const boards = house.paint('#a08a66', { kind: 1, roughness: 0.9 });
  for (const [a, b, c, d] of [
    [X1, X, -Z, Z],
    [edge, X1, -Z, to],
    [edge, X1, from + 0.1, Z],
  ]) {
    house.inner.box(b - a, 0.05, d - c, boards, (a + b) / 2, loft - 0.05, (c + d) / 2);
    house.floor(a, b, c, d, loft);
  }
  layHomeFlight(house, woods, { ...WASH_STAIRS, low: 0, high: loft });
  const rise = loft / WASH_STAIRS.steps;
  for (const side1 of [X0, X1]) {
    raiseRail(house, woods, [side1, rise, from - 0.1], [side1, loft, to]);
    house.block(side1, (from + to) / 2 - 0.1, 0.05, (from - to) / 2 - 0.1, 0, loft + 1);
  }
  // nobody walks below the steep flight
  house.block((X0 + X1) / 2, 1.4, 0.45, 0.9, 0, 0.05);
  raiseRail(house, woods, [X1, loft, to], [X1, loft, UPRIGHT_LOFT + 0.5]);
  raiseRail(house, woods, [edge + 0.05, loft, -UPRIGHT_LOFT - 0.5], [edge + 0.05, loft, to - 0.05]);
  house.block(edge + 0.05, (to - UPRIGHT_LOFT) / 2, 0.05, (to + UPRIGHT_LOFT) / 2, loft, 1);
  for (const e of [-1, 1]) house.block(3.1, e * (UPRIGHT_LOFT + 1), 2.8, 1, loft, 2);
}

/**
 * Builds the wash house.
 */
export function buildWashHouse() {
  const { box, ridge, eaves } = startHouse('KARLJOHANSVERN-008', WASH_INDEX);
  const [x, y, angle, , , base] = box;
  const { half, side, thick, floor } = WASH;
  const plaster = paint('#ddd2b6', { kind: 5 });
  const frame = paint('#eceae0');
  const outside = createBuilder(x, y, base, angle);
  const foot = paint('#7d776c', { kind: 5 });
  outside.box(half * 2 - 0.1, 0.9, side * 2 - 0.1, foot, 0, -0.85, 0);
  // the plinth, with a gap for the door
  const door = WASH_HOLES.west[1];
  for (const [from, to, Z] of [
    [-half, half, side],
    [-half, door.at - door.width / 2 - 0.09, -side],
    [door.at + door.width / 2 + 0.09, half, -side],
  ])
    outside.box(to - from + 0.06, 1.15, 0.08, foot, (from + to) / 2, -0.85, Z);
  for (const e of [-1, 1]) outside.box(0.08, 1.15, side * 2 + 0.08, foot, e * half, -0.85, 0);
  const slope = (ridge - eaves) / side;
  const out = 0.3;
  addGabledRoof(
    {
      ...{
        build: outside,
        length: half * 2,
        halfWidth: side,
        overhang: out,
        eaves,
        ridge,
        slope,
        halfHip: 0.5,
      },
      ...{ roofMat: paint('#94553f', { kind: 3, side: 2 }), gutterMat: paint('#6b655a', { side: 2 }) },
      ...{ boards: paint('#d9d4c6'), isOutbuilding: true },
    },
    () => [],
  );
  const cut = (side + out) * 0.5 - out;
  for (const e of [-1, 1]) {
    const X = e * half;
    const shoulder = ridge - cut * slope;
    const gable = [
      [X, eaves - 0.1, -side],
      [X, eaves - 0.1, side],
      [X, eaves, side],
      [X, shoulder, cut],
      [X, shoulder, -cut],
      [X, eaves, -side],
    ];
    // the corners go the other way round at the other end, so that both face outwards
    outside.face(plaster, ...(e > 0 ? gable.reverse() : gable));
    outside.box(0.05, 0.52, 0.62, frame, X, 3.24, 0);
    outside.box(0.07, 0.4, 0.5, paint('#39444a', { roughness: 0.15 }), X, 3.3, 0);
  }
  chimney(outside, -1.5, 0, ridge - 0.6, 1.55, 0.62);
  outside.finish();

  const house = createOpenHouse(
    'bryggerhus',
    [x, y, base + floor, angle],
    {
      ...{ wall: plaster, frame, panel: '#c3bfb2', paint: '#d3cfc2', trim: '#b9b3a2', door: '#7c3a2c' },
      ...{ dado: 1.1, height: eaves - floor },
    },
    () => true,
  );
  const [X, Z] = [half - thick / 2, side - thick / 2];
  house.walls([
    { side: 'l', at: -Z, from: -X, to: X, out: -1, thickness: thick, openings: WASH_HOLES.west },
    { side: 'l', at: Z, from: -X, to: X, out: 1, thickness: thick, openings: WASH_HOLES.east },
    ...[-1, 1].map((e) => ({
      side: 'g',
      at: e * X,
      from: -Z,
      to: Z,
      out: e,
      thickness: thick,
      openings: [],
    })),
  ]);
  lineWashRoof(house, ridge - floor, slope, out);
  layWashFloors(house);
  furnishWashHouse(house, ridge - floor);
  hangLoftWash(house);
  house.finish();
}
