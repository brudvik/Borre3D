/**
 * @file A bus from Tveiten at every step of the work, from a bare chassis to one that is ready for the road.
 */
import { createBuilder } from '../core/builder.js';
import { addCoachChassis, addCoachFloor, COACH } from './coach-chassis.js';
import { addCoachRibs } from './coach-frame.js';
import { addCoachDoor, addCoachGlass, addCoachSeats, addCoachSheets, addCoachTrim } from './coach-skin.js';

/** The two liveries in the yard on Widerøe's colour photo of 19 July 1960: below, above and on the roof. */
export const COACH_LIVERIES = {
  pale: { low: '#9dbcc4', high: '#a9c4ca', roof: '#9aa1a2' },
  brown: { low: '#85796a', high: '#85796a', roof: '#6aa9c4' },
  // the colours of NSB, as on the bus that runs in the model
  railway: { low: '#2c76a8', high: '#b3b8b8', roof: '#b3b8b8' },
};

/**
 * Paper over the windows, held with tape, while the bus is sprayed.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 */
function maskWindows({ build, paint }) {
  const paper = paint('#b89f74', { roughness: 0.95 });
  const { window, side, half } = COACH;
  for (const e of [-1, 1])
    for (let i = 0; i < 7; i++)
      build.box(
        1.16,
        window.top - window.sill + 0.04,
        0.012,
        paper,
        -4.12 + i * 1.2,
        window.sill,
        e * (side + 0.004),
      );
  for (const e of [-1, 1]) build.box(0.012, 0.9, 1.05, paper, half - 0.03, 1.45, e * 0.55);
  build.box(0.012, 0.84, 2, paper, -half - 0.006, window.sill, 0);
}

/** What is done at each step. Every step takes the tools, the materials of the sheets and the livery. */
const COACH_STEPS = {
  chassis: (work) => addCoachChassis(work),
  driven: (work) => addCoachChassis(work, { isDriven: true }),
  floor(work) {
    addCoachChassis(work);
    addCoachFloor(work, { plywood: 0.55 });
  },
  posts(work) {
    addCoachChassis(work);
    addCoachFloor(work);
    addCoachRibs(work, { hasRoof: false, hasEnds: false });
  },
  ribs(work) {
    addCoachChassis(work);
    addCoachFloor(work, { plywood: 1 });
    addCoachRibs(work);
  },
  halfSheeted(work, { bare }) {
    addCoachChassis(work);
    addCoachFloor(work, { plywood: 1 });
    addCoachRibs(work);
    addCoachSheets(work.build, { low: bare, high: bare, roof: bare }, [-4.8, -1.1]);
  },
  sheeted(work, { bare, fibre }) {
    addCoachChassis(work);
    addCoachFloor(work, { plywood: 1 });
    addCoachRibs(work);
    addCoachSheets(work.build, { low: bare, high: bare, roof: bare, ends: fibre });
  },
  primed(work, { primer }) {
    addCoachChassis(work);
    addCoachFloor(work, { plywood: 1 });
    addCoachSheets(work.build, { low: primer, high: primer, roof: primer, ends: primer });
    maskWindows(work);
  },
  painted(work, { colours }) {
    addCoachChassis(work);
    addCoachRibs(work);
    addCoachSheets(work.build, colours);
    addCoachSeats(work, 4);
  },
  finished(work, { colours }) {
    addCoachChassis(work);
    addCoachSheets(work.build, colours);
    addCoachSeats(work);
    addCoachGlass(work);
    addCoachDoor(work, colours);
    addCoachTrim(work);
  },
};

/**
 * Puts a bus somewhere, at one step of the work.
 *
 * @param {Map} parts - materials and geometries that the buses share
 * @param {Function} paint - makes the paint, indoors or outdoors
 * @param {number[]} place - metres east and north, height of the floor, and direction in radians
 * @param {string} step - one of COACH_STEPS
 * @param {string} [livery] - one of COACH_LIVERIES
 */
export function placeCoach(parts, paint, [x, y, z, angle], step, livery = 'pale') {
  const build = createBuilder(x, y, z, angle, parts);
  const lacquer = (colour) => paint(colour, { roughness: 0.3, side: 2 });
  const { low, high, roof } = COACH_LIVERIES[livery];
  COACH_STEPS[step](
    { build, paint },
    {
      bare: paint('#b4b9ba', { metalness: 0.55, roughness: 0.4, side: 2 }),
      fibre: paint('#c2bd9e', { roughness: 0.55, side: 2 }),
      primer: paint('#8f968c', { roughness: 0.85, side: 2 }),
      colours: { low: lacquer(low), high: lacquer(high), roof: lacquer(roof), ends: lacquer(low) },
    },
  );
}

/**
 * Makes meshes of what was built with shared parts, in a group of their own or in the scene.
 *
 * @param {Map} parts - materials and geometries
 * @param {THREE.Group} [group] - where they go
 */
export function finishParts(parts, group) {
  createBuilder(0, 0, 0, 0, parts).finish(group);
}
