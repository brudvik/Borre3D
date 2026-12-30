/**
 * @file The hay loft of the barn at the vicarage: the floor that the wagons drove in on, the frame of timber under the
 * roof, and what is left of the hay in May.
 *
 * The way in is from Widerøe 2608 (1960). No picture shows the inside, so the frame, the hay and the tools are assumed.
 */
import { hangLamp } from './furniture.js';
import { leaveForks, leaveWagon } from './hay-tools.js';
import { hayMaterial } from './hay.js';
import { createOpenHouse } from './open-house.js';

/** Colours of the bare wood. */
const LOFT_LOOK = { panel: '#7d6a50', paint: '#7d6a50', trim: '#6a5840', door: '#6a5840', dado: 0 };

/** Half the width of the passage between the hay, in metres. */
const PASSAGE = 1.5;

/** Heaps of hay: from, to, side of the passage, and height. */
const HAY = [
  [-12.4, -6.2, 1, 1.5],
  [-6.8, 0.6, 1, 2.5],
  [0.2, 7.4, 1, 1.9],
  [9.4, 17.6, 1, 3.1],
  [-12.2, -8.2, -1, 0.7],
  [-1.6, 6.2, -1, 1.3],
  [5.4, 12.2, -1, 2.7],
  [11.8, 17.8, -1, 2.2],
];

/**
 * Builds the walls, the floor and the frame, and lays out the hay.
 *
 * @param {number[]} place - of the loft, for createOpenHouse
 * @param {number[]} half - half length and half width of the barn, to the outside of the boards
 * @param {{wall: THREE.Material, frame: THREE.Material}} materials - of the outside
 * @param {{ramp: Object, bottom: number, eaves: number, ridge: number}} loft - the ramp, and heights above the floor
 */
export function openHayloft(place, [halfLength, halfWidth], materials, { ramp, bottom, eaves, ridge }) {
  const look = { ...LOFT_LOOK, ...materials, height: eaves };
  const house = createOpenHouse('vicarage-hayloft', place, look, () => true);
  const [X, Z] = [halfLength - 0.11, halfWidth - 0.11];
  const along = { side: 'l', from: -X, to: X, bottom };
  const across = { side: 'g', from: -Z, to: Z, bottom };
  const entrance = { at: ramp.X, width: 3.6, y0: 0, y1: 2.9, kind: 'gap' };
  house.walls([
    { ...along, at: Z, out: 1, openings: [entrance] },
    { ...along, at: -Z, out: -1, openings: [] },
    { ...across, at: -X, out: -1, openings: [] },
    { ...across, at: X, out: 1, openings: [] },
  ]);
  house.floor(-X, X, -Z, halfWidth + 0.3);
  const inside = [X - 0.12, Z - 0.12];
  layLoftFloor(house, inside);
  raiseTimbers(house, inside, eaves, ridge);
  lineRoof(house, inside, eaves, ridge);
  for (const heap of HAY) pileHay(house, heap, inside[1]);
  leaveWagon(house, -15.7, -3.6);
  leaveForks(house, inside, PASSAGE);
  for (const a of [-15.8, -8, 0, 8, 15]) hangLamp(house, a, 0, { drop: 0.5, radius: 0.13, ceiling: eaves });
  house.finish();
}

/**
 * The floor of worn planks.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} inside - half length and half width between the walls
 */
function layLoftFloor(house, [X, Z]) {
  const tones = ['#8a7759', '#7f6d50', '#93815f'].map((colour) => house.paint(colour));
  const count = Math.round((2 * Z) / 0.24);
  const wide = (2 * Z) / count;
  house.inner.box(2 * X, 0.08, 2 * Z, house.paint('#4a3e2e'), 0, -0.12, 0);
  for (let i = 0; i < count; i++) {
    const cut = -X + 5 + ((i * 7) % 11) * 2.4;
    for (const [a, b] of [
      [-X, cut],
      [cut, X],
    ])
      house.inner.box(
        b - a - 0.01,
        0.04,
        wide - 0.012,
        tones[(i * 5 + (a > -X)) % 3],
        (a + b) / 2,
        -0.04,
        -Z + (i + 0.5) * wide,
      );
  }
}

/**
 * Posts, beams across, braces and the beams that carry the rafters.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} inside - half length and half width between the walls
 * @param {number} eaves - height of the eaves above the floor
 * @param {number} ridge - height of the ridge above the floor
 */
function raiseTimbers(house, [X, Z], eaves, ridge) {
  const wood = house.paint('#6b5941');
  const { inner } = house;
  const slope = (ridge - eaves) / Z;
  const inset = 3.9;
  const purlin = ridge - inset * slope - 0.42;
  const frames = 8;
  for (let i = 0; i <= frames; i++) {
    // the frames beside the entrance stand clear of the way in
    const a = i == 0 ? -X + 0.12 : -13.4 + ((i - 1) * (X + 13.2)) / (frames - 1);
    inner.box(0.2, 0.22, 2 * Z, wood, a, eaves - 0.16, 0);
    for (const e of [-1, 1]) {
      inner.box(0.2, eaves, 0.18, wood, a, 0, e * (Z - 0.1));
      inner.box(0.2, purlin, 0.2, wood, a, 0, e * inset);
      if (i) house.block(a, e * inset, 0.2, 0.2);
      for (const turn of [-1, 1])
        inner.box(0.12, 1.5, 0.12, wood, a, eaves - 1.32, e * inset + turn * 0.5, turn * 0.75);
    }
    inner.box(0.16, ridge - eaves - 0.3, 0.16, wood, a, eaves + 0.05, 0);
  }
  for (const e of [-1, 1]) {
    inner.box(2 * X, 0.2, 0.18, wood, 0, purlin - 0.05, e * inset);
    inner.box(2 * X, 0.16, 0.2, wood, 0, eaves - 0.1, e * (Z - 0.08));
  }
  inner.box(2 * X, 0.2, 0.14, wood, 0, ridge - 0.42, 0);
  // the rail for the hay fork under the ridge, with its block and rope
  const iron = house.paint('#403d39', { metalness: 0.5, roughness: 0.5 });
  inner.box(2 * X - 1, 0.07, 0.06, iron, 0, ridge - 0.62, 0);
  inner.box(0.24, 0.3, 0.16, iron, -9.5, ridge - 0.95, 0);
  inner.box(0.025, ridge - 2.7, 0.025, house.paint('#b09a6a'), -9.5, 1.75, 0);
  for (const e of [-1, 1]) inner.box(0.03, 0.5, 0.03, iron, -9.5 + e * 0.13, 1.3, 0, 0, 0, e * 0.3);
}

/**
 * Boards and rafters under the roof, boards inside the gables, and the panes high up in them.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} inside - half length and half width between the walls
 * @param {number} eaves - height of the eaves above the floor
 * @param {number} ridge - height of the ridge above the floor
 */
function lineRoof(house, [X, Z], eaves, ridge) {
  const boards = house.paint('#75634a', { side: 2 });
  const wood = house.paint('#65543c');
  const { inner } = house;
  const slope = Math.atan2(ridge - eaves, Z);
  const long = Math.hypot(ridge - eaves, Z);
  const count = Math.round((2 * X) / 1.15);
  const lanes = 22;
  for (const e of [-1, 1]) {
    inner.face(boards, [-X, eaves, e * Z], [X, eaves, e * Z], [X, ridge, 0], [-X, ridge, 0]);
    for (let i = 0; i <= count; i++)
      inner.box(
        0.11,
        0.15,
        long,
        wood,
        -X + (i * 2 * X) / count,
        (eaves + ridge) / 2 - 0.16,
        (e * Z) / 2,
        e * slope,
      );
    // dark gaps between the boards
    for (let i = 1; i < lanes; i++) {
      const t = i / lanes;
      inner.box(
        2 * X,
        0.012,
        0.018,
        house.paint('#3b3022'),
        0,
        eaves + (ridge - eaves) * t - 0.014,
        e * Z * (1 - t),
      );
    }
    inner.face(boards, [e * X, eaves, -Z], [e * X, eaves, Z], [e * X, ridge, 0]);
    const pane = house.paint('#dfe9ec', { roughness: 0.3 });
    const wall = e * (X - 0.03);
    inner.box(0.03, 0.95, 4, pane, wall, eaves + 1, 0);
    for (let i = 0; i <= 5; i++) inner.box(0.06, 0.95, 0.06, wood, wall, eaves + 1, -2 + i * 0.8);
    for (const y of [0.96, 1.92]) inner.box(0.07, 0.07, 4.1, wood, wall, eaves + y, 0);
  }
}

/**
 * A heap of hay between the passage and the wall, with loose straws at its foot.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} heap - from HAY
 * @param {number} Z - half width between the walls
 */
function pileHay(house, [from, to, side, height], Z) {
  const [middle, half] = [(from + to) / 2, (to - from) / 2];
  const [near, far] = [PASSAGE + 0.35, Z];
  const [centre, deep] = [(near + far) / 2, (far - near) / 2];
  const geometry = new THREE.SphereGeometry(1, 64, 26, 0, 2 * Math.PI, 0, Math.PI / 2);
  const { position, uv } = geometry.attributes;
  const swell = (v, power) => Math.sign(v) * Math.abs(v) ** power;
  for (let i = 0; i < position.count; i++) {
    const [u, y, v] = [position.getX(i), position.getY(i), position.getZ(i)];
    const lump =
      1 +
      0.06 * Math.sin(u * 5 + from) * Math.sin(v * 4 + height) +
      0.035 * Math.sin(u * 31 + y * 13) * Math.sin(v * 27 + y * 19 + from);
    position.setXYZ(
      i,
      Math.max(-half, Math.min(half, swell(u, 0.62) * half * lump)),
      swell(y, 0.75) * height * lump,
      Math.max(-deep, Math.min(deep, swell(v, 0.62) * deep * lump)),
    );
  }
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      position.getX(i) * 0.9 + position.getY(i) * 0.25,
      position.getZ(i) * 0.9 - position.getY(i) * 0.8,
    );
  geometry.computeVertexNormals();
  house.inner.add(geometry, hayMaterial(house.name), middle, 0, side * centre);
  const straws = ['#a5986c', '#7f7449', '#b3a67a'].map((colour) => house.paint(colour, { roughness: 1 }));
  const count = Math.round(half * 90);
  for (let i = 0; i < count; i++) {
    const chance = (n) => (Math.sin(i * n + from * 3.1) * 43758.5) % 1;
    const [u, v] = [chance(12.9), chance(78.2)];
    const inwards = Math.max(0, 1 - Math.abs(u) ** 3.2 - Math.abs(v) ** 3.2);
    const y = i % 3 ? height * inwards ** 0.4 : 0.02;
    const z = i % 3 ? centre + v * deep * 0.95 : near - 0.35 + Math.abs(v) * 0.6;
    house.inner.box(
      0.22 + 0.2 * Math.abs(v),
      0.007,
      0.01,
      straws[i % 3],
      middle + u * half,
      y,
      side * z,
      v,
      i,
      u * 0.7,
    );
  }
  house.block(middle, side * centre, half * 0.93, deep * 0.95);
}
