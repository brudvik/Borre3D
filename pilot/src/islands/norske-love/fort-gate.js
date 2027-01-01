/**
 * @file The gate of Norske Løve with its bridge, the small works down in the moat, and the annexe over the moat.
 *
 * The gate is drawn after a photo by Jan Ingar Hansen in Hortenleksikon. The works are seen from above only.
 */
import { addFloor } from '../../core/storeys.js';
import { groundHeight } from '../../core/terrain.js';
import { layBar } from '../../karljohansvern/ships/ship-hull.js';
import { FORT_AT, LOVE_GATE, LOVE_LEVELS, FORT_PAINT, FORT_RING, GATE_TURN, ringPoint } from './fort-plan.js';

/** A quarter of a circle. */
const QUARTER_CIRCLE = Math.PI / 2;

/**
 * The gate: a front of dressed stone with a stepped top, the passage, the open doors, and the bridge.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildFortGate(build) {
  const { outer, inner } = FORT_RING;
  const { yard, deck, moat } = LOVE_LEVELS;
  const { wide, high, bridge, across } = LOVE_GATE;
  const { dressed, granite, brickInside, green, timber, iron, plaster } = FORT_PAINT;
  const turn = GATE_TURN + QUARTER_CIRCLE;
  const at = (radius, side = 0) => {
    const [X, Z] = ringPoint(GATE_TURN, radius);
    return [X + Math.cos(turn) * side, Z - Math.sin(turn) * side];
  };
  const put = (w, h, d, material, radius, side, y) => {
    const [X, Z] = at(radius, side);
    build.box(w, h, d, material, X, y, Z, 0, turn);
  };
  // the front, with an arch cut out of it
  const shape = new THREE.Shape();
  const top = deck - yard + 0.35;
  for (const [i, [u, y]] of [
    [-3, moat - yard - 0.6],
    [-3, top - 0.9],
    [-1.75, top - 0.9],
    [-1.75, top - 0.1],
    [-1, top - 0.1],
    [-1, top + 1],
    [1, top + 1],
    [1, top - 0.1],
    [1.75, top - 0.1],
    [1.75, top - 0.9],
    [3, top - 0.9],
    [3, moat - yard - 0.6],
  ].entries())
    shape[i ? 'lineTo' : 'moveTo'](u, y);
  const hole = new THREE.Path();
  const spring = high - wide / 2;
  hole.moveTo(-wide / 2, 0);
  hole.lineTo(-wide / 2, spring);
  hole.absarc(0, spring, wide / 2, Math.PI, 0, true);
  hole.lineTo(wide / 2, 0);
  shape.holes.push(hole);
  const portal = new THREE.ExtrudeGeometry(shape, { depth: 1.9, bevelEnabled: false });
  const [X, Z] = at(outer - 1.5);
  build.add(portal, granite, X, yard, Z, 0, turn, 0);
  for (const e of [-1, 1]) {
    put(0.5, spring, 0.16, dressed, outer + 0.45, e * (wide / 2 + 0.27), yard);
    put(0.16, 0.2, 2, dressed, outer - 0.5, e * 3, yard + top - 0.95);
  }
  put(2.3, 0.16, 2.1, dressed, outer - 0.55, 0, yard + top + 1);
  put(0.28, 0.5, 0.28, dressed, outer - 0.5, 0, yard + top + 1.1);
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * (i + 0.5)) / 9;
    const [cx, cz] = at(outer + 0.45, Math.cos(a) * (wide / 2 + 0.25));
    const stone = new THREE.BoxGeometry(0.5, 0.5, 0.16).rotateZ(a);
    build.add(stone, dressed, cx, yard + spring + Math.sin(a) * (wide / 2 + 0.25), cz, 0, turn, 0);
  }
  // the passage through the ring
  const [deep, middle] = [outer - 1.5 - inner + 0.5, (outer - 1.5 + inner - 0.5) / 2];
  for (const e of [-1, 1]) {
    put(0.4, deck - yard - 0.2, deep, brickInside, middle, e * (wide / 2 + 0.3), yard);
    blockAlong(at(middle, e * (wide / 2 + 0.3)), GATE_TURN, deep / 2 + 1, 0.2, [yard - 0.5, deck]);
    // the doors stand open against the walls
    put(0.09, spring + 0.5, 1.15, green, outer - 2.2, e * (wide / 2 + 0.02), yard + 0.05);
  }
  const within = at(middle);
  addFloor({
    at: [FORT_AT[0] + within[0], FORT_AT[1] - within[1]],
    ...{ angle: turn, along: 'z', half: [wide / 2 + 0.3, deep / 2 + 2], heights: [yard, yard] },
  });
  put(wide + 0.3, 0.2, deep, plaster, middle, 0, yard + high + 0.35);
  put(wide + 0.9, deck - 0.2 - yard - high - 0.3, 0.5, FORT_PAINT.brick, inner + 0.25, 0, yard + high + 0.3);
  // the bridge over the moat
  const [near, far] = [outer + 0.3, outer + 0.3 + bridge];
  const out = at((near + far) / 2);
  const end = at(far + 0.4);
  const land = Math.max(yard - 0.7, groundHeight(FORT_AT[0] + end[0], FORT_AT[1] - end[1]) + 0.04);
  const planks = Math.round(bridge / 0.24);
  for (let i = 0; i < planks; i++) {
    const u = (i + 0.5) / planks;
    put(across, 0.08, 0.22, timber, near + u * bridge, 0, yard + (land - yard) * u - 0.08);
  }
  const bar = (side, up, thick, material) => {
    const [[x0, z0], [x1, z1]] = [at(near, side), at(far, side)];
    layBar(build, material, [x0, yard + up, z0], [x1, land + up, z1], thick);
  };
  for (const side of [-1.4, 0, 1.4]) bar(side, -0.24, 0.3, iron);
  for (const e of [-1, 1]) {
    const side = e * (across / 2 - 0.08);
    for (let i = 0; i <= 4; i++)
      put(0.06, 1.1, 0.06, iron, near + 0.2 + (i * (bridge - 0.4)) / 4, side, yard + ((land - yard) * i) / 4);
    for (const up of [0.55, 1.08]) bar(side, up, 0.05, iron);
    blockAlong(at((near + far) / 2, e * (across / 2)), GATE_TURN, bridge / 2, 0.1, [5, 9]);
  }
  addFloor({
    at: [FORT_AT[0] + out[0], FORT_AT[1] - out[1]],
    angle: turn,
    along: 'z',
    half: [across / 2, bridge / 2 + 0.6],
    heights: [yard, land],
  });
}

/**
 * The low vaulted works in the moat, where riflemen could fire along the wall, and the annexe in the north.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildMoatWorks(build) {
  const { outer } = FORT_RING;
  const { moat } = LOVE_LEVELS;
  const { granite, dark, plaster, pale, concrete, white } = FORT_PAINT;
  for (const degrees of [-9, 41, 139]) {
    const turn = (degrees * Math.PI) / 180;
    const [X, Z] = ringPoint(turn, outer + 1.7);
    const facing = turn + QUARTER_CIRCLE;
    build.box(3.4, 2.2, 3.8, granite, X, moat - 0.3, Z, 0, facing);
    const vault = new THREE.CylinderGeometry(1.72, 1.72, 3.8, 18, 1, false, -QUARTER_CIRCLE, Math.PI).rotateX(
      -QUARTER_CIRCLE,
    );
    build.add(vault, granite, X, moat + 1.85, Z, 0, facing, 0);
    const [fx, fz] = ringPoint(turn, outer + 3.62);
    for (const e of [-0.7, 0.7])
      build.box(
        0.12,
        0.5,
        0.05,
        dark,
        fx + Math.cos(facing) * e,
        moat + 1.1,
        fz - Math.sin(facing) * e,
        0,
        facing,
      );
    build.obstruct(X, Z, 2.2, 2.2, 0, 7);
  }
  const [w, d, X, Z] = [11.2, 13.2, 1.5, -outer - 6.8];
  build.box(w, 6.2, d, plaster, X, moat - 0.1, Z);
  build.box(w + 0.4, 0.22, d + 0.3, pale, X, moat + 6.1, Z);
  for (let i = 0; i < 9; i++)
    build.box(0.08, 0.06, d + 0.3, concrete, X - w / 2 + ((i + 0.5) * w) / 9, moat + 6.32, Z);
  for (const e of [-1, 1])
    for (const u of [-4, 0, 4])
      build.window('g', Z + u, moat + 3.6, moat + 4.9, 1.4, X + (e * w) / 2, { trim: white, columns: 3 });
  for (const u of [-3.4, 0, 3.4])
    build.window('l', X + u, moat + 3.6, moat + 4.9, 1.4, Z - d / 2, { trim: white, columns: 3 });
  build.obstruct(X, Z, w / 2, d / 2);
}
