/**
 * @file The machines of a newspaper from the time of lead: line-casting machines, presses, and rolls of paper.
 *
 * The jubilee issue of Gjengangeren (14 April 1951) tells of three machines that cast lines, an automatic platen press
 * and an older cylinder press; that of 11 September 1976 tells of the American Duplex, a flat-bed press for paper in
 * rolls. What they looked like is assumed from how such machines were usually made.
 */
import { indoorPaint, indoorPicture } from '../core/indoor-light.js';
import { placeChair, standHere } from '../indoors/furniture.js';
import { keyRows } from './newspaper-pages.js';

/**
 * Iron, steel, lead, brass and paper in one house.
 *
 * @param {string} name - name of the rooms
 */
function machineMetals(name) {
  return {
    iron: indoorPaint(name, '#26282a', { roughness: 0.5, metalness: 0.3 }),
    green: indoorPaint(name, '#3c4a43', { roughness: 0.5, metalness: 0.2 }),
    steel: indoorPaint(name, '#8f9496', { roughness: 0.35, metalness: 0.6 }),
    brass: indoorPaint(name, '#a48848', { roughness: 0.4, metalness: 0.6 }),
    paper: indoorPaint(name, '#ddd8c8', { side: 2 }),
    ink: indoorPaint(name, '#131313', { roughness: 0.25 }),
    belt: indoorPaint(name, '#5a4330', { roughness: 0.9 }),
  };
}

/** A box that leans around its own X axis. */
const leaning = (width, height, depth, lean) => new THREE.BoxGeometry(width, height, depth).rotateX(lean);

/** A cylinder across a machine, along X. */
const roller = (radius, length, sides = 20) =>
  new THREE.CylinderGeometry(radius, radius, length, sides).rotateZ(Math.PI / 2);

/**
 * A wheel with spokes, that turns around X.
 *
 * @param {number} radius - metres
 * @param {number} [thick] - radius of the rim
 */
function spokedWheel(radius, thick = 0.05) {
  const parts = [new THREE.TorusGeometry(radius, thick, 8, 28).rotateY(Math.PI / 2)];
  for (let i = 0; i < 3; i++)
    parts.push(new THREE.BoxGeometry(0.03, radius * 2, 0.05).rotateX((i * Math.PI) / 3));
  return parts;
}

/**
 * A machine that casts whole lines of type. The operator sits at +Z, in front of the keys.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeLineCaster(house, X, Z, turn) {
  const { iron, steel, brass, belt, paper } = machineMetals(house.name);
  const { at, box, add, block } = standHere(house, X, Z, turn);
  box(1.05, 0.12, 1.15, iron, 0, 0, -0.05);
  box(0.36, 1.35, 0.34, iron, 0.1, 0.1, -0.1);
  box(0.95, 0.12, 0.5, iron, 0, 0.62, 0.1);
  // the keys, and the manuscript above them
  add(leaning(0.62, 0.05, 0.26, 0.42), iron, 0.12, 0.74, 0.56);
  const keys = indoorPicture(house.name, keyRows());
  add(new THREE.PlaneGeometry(0.58, 0.22).rotateX(-Math.PI / 2 + 0.42), keys, 0.12, 0.772, 0.572);
  box(0.09, 0.6, 0.12, iron, 0.12, 0.1, 0.5);
  add(leaning(0.44, 0.02, 0.24, 0.9), iron, 0.12, 1.04, 0.42);
  add(leaning(0.2, 0.005, 0.26, 0.9), paper, 0.1, 1.06, 0.43);
  // the magazine with the matrices leans down towards the operator, with one more behind it
  for (const [y, v] of [
    [1.72, 0.04],
    [1.86, -0.1],
  ])
    add(leaning(0.62, 0.05, 0.95, 0.72), brass, 0.12, y, v);
  for (const u of [-0.22, 0.46]) add(leaning(0.035, 0.09, 1.05, 0.72), iron, u, 1.74, 0);
  box(0.8, 0.07, 0.09, steel, 0.1, 2.12, -0.42);
  box(0.09, 1.1, 0.09, iron, 0.42, 1.05, -0.45);
  // the arm that lifts the matrices back up
  add(leaning(0.07, 1.25, 0.08, -0.3), steel, -0.36, 1.5, -0.2);
  // the mould wheel, the pot with melted lead and a bar of lead above it
  add(roller(0.24, 0.07, 28), steel, -0.36, 0.82, 0.12);
  box(0.3, 0.34, 0.32, iron, -0.36, 0.62, -0.32);
  add(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), steel, -0.36, 0.98, -0.32);
  box(0.06, 0.42, 0.05, steel, -0.36, 1.12, -0.32);
  // the cams and the belt
  for (const u of [0.32, 0.4, 0.48]) add(roller(0.3 + (u - 0.32), 0.05, 26), iron, u, 0.82, -0.36);
  for (const part of spokedWheel(0.22, 0.025)) add(part, belt, 0.55, 0.82, -0.36);
  // the tray for the warm lines
  add(leaning(0.32, 0.03, 0.26, 0.3), steel, -0.36, 0.72, 0.5);
  box(0.22, 0.03, 0.14, steel, -0.36, 0.75, 0.5);
  placeChair(house, ...at(0.12, 1), turn + Math.PI, { colour: '#4a3a2b', seat: '#33302c' });
  block(0.68, 0.72);
}

/**
 * The newspaper press: paper from a roll over two beds of type, and out again as folded papers. The roll is at -Z.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeDuplexPress(house, X, Z) {
  const { iron, green, steel, paper, ink, belt, brass } = machineMetals(house.name);
  const { box, add, block } = standHere(house, X, Z, 0);
  // two sides of cast iron with openings between the posts
  for (const u of [-0.98, 0.98]) {
    box(0.14, 0.3, 4.3, green, u, 0, 0);
    box(0.12, 0.16, 4.1, green, u, 0.86, 0);
    box(0.12, 0.2, 3.3, green, u, 1.62, 0);
    for (const v of [-1.95, -1.1, 0, 1.1, 1.95])
      box(0.13, Math.abs(v) > 1.5 ? 0.9 : 1.6, 0.2, green, u, 0.15, v);
  }
  for (const v of [-1.5, 0, 1.5]) box(1.9, 0.14, 0.14, iron, 0, 0.12, v);
  // the two beds, with the type of four pages on each
  for (const y of [0.72, 1.36]) {
    box(1.8, 0.08, 2.7, steel, 0, y, 0);
    for (const v of [-0.65, 0.65])
      for (const u of [-0.43, 0.43]) box(0.74, 0.035, 1.16, iron, u, y + 0.08, v);
    // the cylinder that rolls over the type, and the rollers with ink
    add(roller(0.2, 1.8, 26), steel, 0, y + 0.34, 0.15);
    for (const v of [-0.32, -0.46]) add(roller(0.06, 1.78), ink, 0, y + 0.2, v);
  }
  box(1.8, 0.2, 0.26, green, 0, 1.92, -0.5);
  // the roll, and the way of the paper
  add(roller(0.47, 1.62, 32), paper, 0, 0.62, -2.75);
  add(roller(0.05, 2.05), steel, 0, 0.62, -2.75);
  for (const u of [-0.95, 0.95]) box(0.12, 0.78, 0.5, green, u, 0, -2.75);
  const web = (y0, v0, y1, v1) => {
    const length = Math.hypot(y1 - y0, v1 - v0);
    add(leaning(1.6, 0.006, length, -Math.atan2(y1 - y0, v1 - v0)), paper, 0, (y0 + y1) / 2, (v0 + v1) / 2);
  };
  web(1.08, -2.72, 1.98, -1.7);
  web(1.98, -1.7, 0.85, -1.42);
  web(0.85, -1.42, 0.85, 1.42);
  web(0.85, 1.42, 1.49, 1.55);
  web(1.49, -1.42, 1.49, 1.55);
  web(1.49, 1.55, 2.05, 1.75);
  web(2.05, 1.75, 1.75, 2.1);
  for (const [y, v] of [
    [1.98, -1.7],
    [0.85, -1.45],
    [1.49, 1.58],
    [2.05, 1.75],
  ])
    add(roller(0.06, 2), steel, 0, y - 0.05, v);
  // the former that folds the paper, and the table where the papers come out
  add(
    new THREE.CylinderGeometry(0.8, 0.02, 0.85, 3, 1).scale(1, 1, 0.12).rotateX(-0.25),
    steel,
    0,
    1.36,
    2.2,
  );
  box(1.1, 0.75, 0.55, green, 0, 0.12, 2.25);
  for (const y of [0.92, 0.78]) add(roller(0.05, 1), steel, 0, y, 2.5);
  box(0.8, 0.05, 0.75, steel, 0, 0.55, 2.85);
  for (const u of [-0.36, 0.36]) box(0.05, 0.55, 0.05, iron, u, 0, 3.15);
  box(0.42, 0.2, 0.3, paper, 0, 0.6, 2.85);
  // the flywheel, the motor and its belt
  for (const part of spokedWheel(0.52, 0.045)) add(part, iron, 1.15, 0.7, 1.4);
  box(0.42, 0.4, 0.5, iron, 1.32, 0.02, 0.35);
  add(roller(0.12, 0.12), belt, 1.16, 0.3, 0.35);
  add(leaning(0.06, 0.012, 1.15, -0.38), belt, 1.16, 0.72, 0.84);
  add(leaning(0.06, 0.012, 1.15, 0.12), belt, 1.16, 0.22, 0.84);
  // a step along the side, and the wheel that sets the machine going
  box(0.42, 0.24, 2.6, iron, -1.32, 0, 0);
  for (const part of spokedWheel(0.16, 0.014)) add(part, brass, -1.08, 1.25, 1.2);
  block(1.12, 2.35);
  block(1, 0.6, 0, -2.75);
  block(0.62, 0.7, 0, 2.75);
  block(0.35, 1.1, 1.3, 0.9);
}

/**
 * The automatic platen press, that lifts the sheets with sucking nozzles. One stands at +Z.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placePlatenPress(house, X, Z, turn) {
  const { iron, steel, paper, ink, brass } = machineMetals(house.name);
  const { box, add, block } = standHere(house, X, Z, turn);
  box(0.85, 0.75, 1, iron, 0, 0, -0.1);
  box(0.7, 0.55, 0.42, iron, 0, 0.75, -0.3);
  add(leaning(0.6, 0.62, 0.07, 0.45), steel, 0, 1.05, 0.12);
  for (const y of [1.36, 1.46, 1.54]) add(roller(0.045, 0.62), ink, 0, y, -0.2);
  box(0.66, 0.12, 0.2, iron, 0, 1.58, -0.36);
  for (const part of spokedWheel(0.42, 0.04)) add(part, iron, -0.55, 0.72, -0.2);
  // sheets that wait, sheets that are done, and the arm between them
  box(0.4, 0.4, 0.42, steel, 0.66, 0.5, 0.2);
  box(0.32, 0.22, 0.4, paper, 0.66, 0.9, 0.2);
  box(0.34, 0.1, 0.4, paper, 0.66, 0.75, -0.35);
  box(0.62, 0.03, 0.05, brass, 0.34, 1.24, 0.24);
  box(0.03, 0.5, 0.03, steel, 0.36, 0.76, 0.3);
  block(1, 0.75, 0.1, -0.05);
}

/**
 * The older press with a cylinder that turns over a bed of type. The sheets are laid on by hand from a high table.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeCylinderPress(house, X, Z) {
  const { iron, steel, paper, ink, belt } = machineMetals(house.name);
  const { box, add, block } = standHere(house, X, Z, 0);
  const wood = indoorPaint(house.name, '#7a5a39', { roughness: 0.7 });
  for (const u of [-0.68, 0.68]) {
    box(0.12, 0.16, 2.5, iron, u, 0.55, 0);
    for (const v of [-1.1, -0.2, 0.45, 1.1]) box(0.11, 0.62, 0.16, iron, u, 0, v);
    box(0.11, 0.65, 0.5, iron, u, 0.62, 0.15);
  }
  box(1.2, 0.1, 1.5, steel, 0, 0.6, -0.45);
  box(0.8, 0.03, 0.6, iron, 0, 0.7, -0.6);
  add(roller(0.36, 1.2, 30), steel, 0, 1.1, 0.15);
  for (const v of [-0.4, -0.52]) add(roller(0.05, 1.2), ink, 0, 0.8, v);
  add(leaning(1.25, 0.03, 0.95, 0.24), wood, 0, 1.6, 0.35);
  add(leaning(0.8, 0.06, 0.6, 0.24), paper, 0, 1.65, 0.35);
  for (const u of [-0.55, 0.55]) box(0.05, 0.62, 0.05, iron, u, 1, 0.7);
  box(1.1, 0.04, 0.7, wood, 0, 0.8, 1.25);
  box(0.8, 0.09, 0.56, paper, 0, 0.84, 1.25);
  for (const part of spokedWheel(0.5, 0.04)) add(part, iron, 0.84, 0.75, 0.15);
  box(0.06, 0.02, 1.1, belt, 0.84, 0.24, 0.7);
  block(0.95, 1.5, 0.05, 0.12);
}

/**
 * A machine for cutting piles of paper, with a wheel on top and a long knife.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeGuillotine(house, X, Z, turn) {
  const { iron, steel, paper, green } = machineMetals(house.name);
  const { box, add, block } = standHere(house, X, Z, turn);
  for (const u of [-0.48, 0.48]) box(0.12, 1.3, 0.24, green, u, 0, 0);
  box(1.05, 0.08, 1, steel, 0, 0.82, 0);
  box(0.9, 0.7, 0.12, iron, 0, 0.1, 0);
  box(1.05, 0.16, 0.2, green, 0, 1.24, 0);
  box(0.84, 0.13, 0.02, steel, 0, 1.12, 0.09);
  for (const part of spokedWheel(0.2, 0.018)) add(part.rotateZ(Math.PI / 2), iron, 0, 1.52, 0);
  box(0.03, 0.14, 0.03, iron, 0, 1.38, 0);
  box(0.5, 0.16, 0.36, paper, 0, 0.9, -0.2);
  block(0.7, 0.65);
}

/**
 * Rolls of paper that stand on end, or lie down with their ends towards X.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - middle of the roll
 * @param {number} Z - middle of the roll
 * @param {boolean} isLying - lies on the floor
 */
export function placePaperRoll(house, X, Z, isLying) {
  const { paper, belt } = machineMetals(house.name);
  const wrap = indoorPaint(house.name, '#a08a63', { roughness: 0.9 });
  const { add, block } = standHere(house, X, Z, 0);
  const [radius, length] = [0.46, 1.6];
  if (isLying) {
    add(roller(radius, length, 30), wrap, 0, radius, 0);
    for (const u of [-1, 1]) add(roller(radius - 0.05, 0.02, 30), paper, (u * length) / 2, radius, 0);
  } else {
    add(new THREE.CylinderGeometry(radius, radius, length, 30), wrap, 0, length / 2, 0);
    add(new THREE.CylinderGeometry(radius - 0.05, radius - 0.05, 0.02, 30), paper, 0, length, 0);
    add(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), belt, 0, length + 0.005, 0);
  }
  block(isLying ? length / 2 + 0.15 : 0.62, 0.62);
}
