/**
 * @file The ring of Norske Løve: the granite wall with its gun ports, the concrete deck that the Germans laid over it
 * in the war, and the yard with the doors of the cabins.
 *
 * The wall, the ports and the gate are drawn after a photo by Jan Ingar Hansen in Hortenleksikon. Where the photo does
 * not reach, the ports are assumed. There were 22 rooms for guns.
 */
import { addFloor } from '../../core/storeys.js';
import { windowMaterial } from '../../core/window-glass.js';
import {
  FORT_AT,
  FORT_CABIN,
  LOVE_GATE,
  LOVE_LEVELS,
  FORT_PAINT,
  FORT_RING,
  GATE_TURN,
  alongRing,
  ringPoint,
  wallAlong,
  wallWithDoors,
} from './fort-plan.js';

/** A right angle. */
const RIGHT_TURN = Math.PI / 2;

/** Where the gun ports are: turns in the two half circles, and places along the straight sides. */
const GUN_PORTS = {
  turns: [-52, -34, -16, 2, 20, 38, 56, 74, 106, 124, 142, 160, 178, 194, 232].map(
    (t) => (t * Math.PI) / 180,
  ),
  north: [-10.5, -3.5, 3.5, 10.5],
  front: [-17.5, -10.5, 8.5, 15.8],
};

/**
 * A gun port: dressed stones round an opening, which got a window when the gun room became a cabin.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} at - X and Z on the face of the wall
 * @param {number} turn - how the stones are turned around the vertical axis, so that they look outwards
 */
function setGunPort(build, [X, Z], turn) {
  const { dressed, white } = FORT_PAINT;
  const put = (w, h, d, material, u, y, out) =>
    build.box(
      w,
      h,
      d,
      material,
      X + Math.cos(turn) * u + Math.sin(turn) * out,
      y,
      Z - Math.sin(turn) * u + Math.cos(turn) * out,
      0,
      turn,
    );
  const sill = 9.5;
  put(2.9, 0.4, 0.2, dressed, 0, sill - 0.4, 0.02);
  put(2.9, 0.45, 0.2, dressed, 0, sill + 1.15, 0.02);
  for (const e of [-1, 1]) put(0.75, 1.15, 0.2, dressed, e * 1.07, sill, 0.02);
  put(1.4, 1.15, 0.05, windowMaterial(), 0, sill, 0.02);
  for (const e of [-1, 0, 1]) put(0.06, 1.15, 0.07, white, e * 0.45, sill, 0.03);
  for (const y of [0, 0.55, 1.08]) put(1.4, 0.06, 0.07, white, 0, sill + y, 0.03);
}

/**
 * The outer wall with its ports and a band of brick at the top.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseGraniteWall(build) {
  const { outer, front, half } = FORT_RING;
  const { moat, deck } = LOVE_LEVELS;
  const gap = LOVE_GATE.wide / 2 / outer + 0.01;
  const east = -Math.acos((front[1] - half) / outer);
  const west = Math.PI + Math.asin(Math.sqrt(1 - ((front[0] + half) / outer) ** 2));
  const lines = [
    alongRing(east, GATE_TURN - gap, outer),
    alongRing(GATE_TURN + gap, west, outer),
    [
      [front[0], -Math.sin(west) * outer],
      [front[0], front[2]],
    ],
    [
      [front[0], front[2]],
      [0, front[2]],
      [front[1], front[2]],
    ],
    [
      [front[1], front[2]],
      [front[1], -Math.sin(east) * outer],
    ],
  ];
  for (const line of lines) {
    wallAlong(build, FORT_PAINT.granite, line, [moat - 0.8, deck - 0.45], 1.4);
    wallAlong(build, FORT_PAINT.brick, line, [deck - 0.45, deck - 0.2], 1.46, false);
  }
  for (const turn of GUN_PORTS.turns) {
    const [X, Z] = ringPoint(turn, outer);
    setGunPort(build, [X, Z], turn + RIGHT_TURN);
  }
  for (const X of GUN_PORTS.north) setGunPort(build, [X, -outer], Math.PI);
  for (const X of GUN_PORTS.front) setGunPort(build, [X, front[2]], 0);
  // narrow slits for rifles in the middle of the front
  for (let i = 0; i < 7; i++)
    build.box(0.12, 0.55, 0.04, FORT_PAINT.dark, -4.5 + i * 1.15, 9.7, front[2] + 0.01);
}

/**
 * A flat ring as a shape, or the yard inside it.
 *
 * @param {boolean} isDeck - the deck with its hole, and not the yard
 */
function ringSlab(isDeck) {
  const { outer, inner, front } = FORT_RING;
  const outline = (radius) =>
    alongRing(-RIGHT_TURN, 3 * RIGHT_TURN, radius).map(([X, Z]) => new THREE.Vector2(X, -Z));
  if (!isDeck) return new THREE.ShapeGeometry(new THREE.Shape(outline(outer - 1))).rotateX(-RIGHT_TURN);
  const shape = new THREE.Shape(outline(outer + 0.12));
  shape.holes.push(new THREE.Path(outline(inner - 0.12)));
  const ring = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false }).rotateX(-RIGHT_TURN);
  return [ring, new THREE.BoxGeometry(front[1] - front[0] + 0.24, 0.24, 8)];
}

/**
 * The deck, the yard and the inner wall with the doors and windows of the cabins.
 *
 * @param {Object} build - builder from createBuilder
 */
function closeRing(build) {
  const { outer, inner, front, half } = FORT_RING;
  const { yard, deck } = LOVE_LEVELS;
  const { brick, felt, pale, cobbles, green, white, plaster } = FORT_PAINT;
  const [ring, block] = ringSlab(true);
  build.add(ring, felt, 0, deck - 0.22, 0);
  build.add(block, felt, (front[0] + front[1]) / 2, deck - 0.1, front[2] - 3.9);
  build.box(18.6, 0.05, outer - inner - 0.3, pale, -8.4, deck + 0.02, -(outer + inner) / 2);
  build.add(ringSlab(false), cobbles, 0, yard, 0);
  for (let i = 0; i < 9; i++) {
    const Z = -outer + ((i + 0.5) * 2 * outer) / 9;
    const far = Math.min(Math.abs(Z) + outer / 9, outer - 0.6);
    addFloor({
      at: [FORT_AT[0], FORT_AT[1] - Z],
      ...{
        angle: 0,
        along: 'x',
        half: [half + Math.sqrt(outer * outer - far * far) - 0.3, outer / 9 + 0.02],
      },
      heights: [yard, yard],
    });
  }
  // the inner wall: the gate passage and the open cabin leave gaps in it
  const gap = (LOVE_GATE.wide / 2 + 0.1) / inner;
  const heights = [yard - 0.3, deck - 0.2];
  const inside = [
    alongRing(RIGHT_TURN, GATE_TURN - gap, inner),
    alongRing(GATE_TURN + gap, 3 * RIGHT_TURN, inner),
    alongRing(-RIGHT_TURN, RIGHT_TURN, inner),
  ];
  inside[0] = inside[0].filter(([X]) => X <= -half + 0.01);
  inside[1] = inside[1].filter(([X]) => X <= -half + 0.01);
  for (const line of inside) wallAlong(build, brick, line, heights, -0.5);
  wallAlong(
    build,
    brick,
    [
      [-half, inner],
      [half, inner],
    ],
    heights,
    -0.5,
  );
  wallWithDoors(build, brick, [-half, half], -inner - 0.25, heights, 0.5, [[FORT_CABIN.door, 1, yard + 2.1]]);
  const openings = [];
  for (let t = 102; t < 265; t += 15) if (Math.abs(t - 212) > 11) openings.push(t);
  for (let t = -78; t < 85; t += 15) openings.push(t);
  openings.forEach((degrees, i) => {
    const turn = (degrees * Math.PI) / 180;
    const [X, Z] = ringPoint(turn, inner);
    hangCabinFront(build, [X, Z], turn - RIGHT_TURN, i % 2 == 0, { green, white, plaster });
  });
  [-11.2, -4.4, -1.4, 2, 5, 8.4, 11.6].forEach((X, i) =>
    hangCabinFront(build, [X, -inner], 0, i % 2 == 1, { green, white, plaster }),
  );
}

/**
 * A door or a window of a cabin towards the yard.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} at - X and Z on the face of the wall
 * @param {number} turn - around the vertical axis, so that it looks inwards
 * @param {boolean} isDoor - a door, and not a window
 * @param {Object} looks - paints
 */
function hangCabinFront(build, [X, Z], turn, isDoor, { green, white }) {
  const { yard } = LOVE_LEVELS;
  const put = (w, h, d, material, u, y, out) =>
    build.box(
      w,
      h,
      d,
      material,
      X + Math.cos(turn) * u + Math.sin(turn) * out,
      y,
      Z - Math.sin(turn) * u + Math.cos(turn) * out,
      0,
      turn,
    );
  if (isDoor) {
    put(1.16, 2.18, 0.08, white, 0, yard, 0.03);
    put(0.94, 2.04, 0.08, green, 0, yard + 0.02, 0.06);
    put(0.14, 0.04, 0.08, FORT_PAINT.iron, 0.34, yard + 1, 0.12);
    put(1.4, 0.16, 0.5, FORT_PAINT.concrete, 0, yard - 0.06, 0.2);
    return;
  }
  put(1.36, 1.46, 0.08, white, 0, yard + 0.95, 0.03);
  put(1.16, 1.26, 0.05, windowMaterial(), 0, yard + 1.05, 0.06);
  for (const u of [-0.2, 0.2]) put(0.05, 1.26, 0.07, white, u, yard + 1.05, 0.06);
  for (const y of [0.42, 0.84]) put(1.16, 0.05, 0.07, white, 0, yard + 1.05 + y, 0.06);
}

/**
 * Builds the ring and the yard.
 *
 * @param {Object} build - builder in the middle of the fort
 */
export function buildFortRing(build) {
  raiseGraniteWall(build);
  closeRing(build);
}
