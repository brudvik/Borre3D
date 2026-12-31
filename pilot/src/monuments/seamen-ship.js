/**
 * @file The bronze on the memorial to the fallen seamen of Åsgårdstrand: a ship that comes sailing towards us, with
 * its round sail full of wind, a fan of rays behind it and the folds of the sea below. Carl E. Paulsen made it in 1950.
 *
 * The outline is measured in a photograph in Tønsbergs Blad 22 July 1950, and the front in colour photographs of the
 * wreath-laying on later days of 17 May. It is shaped here as one surface, with a depth for every point of the front.
 */
import { buildGeometry } from '../core/meshes.js';
import { paint } from '../core/materials.js';

/** Height of the ship, and where its flat back is, in metres from its middle. */
const [SHIP_HIGH, SHIP_BACK] = [0.5, -0.12];

/** Points across and up in the front. */
const [SHIP_ACROSS, SHIP_UP] = [110, 120];

/** Metres from the middle to where the front begins to curve. */
const SHIP_EDGE = 0.05;

/** Soft step from 0 to 1 between two values. */
const easeBetween = (from, to, value) => {
  const share = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
};

/**
 * Half the width of the ship at a height: a foot, a neck, and the round fan above.
 *
 * @param {number} y - metres above the plate
 */
function shipHalf(y) {
  const up = (y - 0.315) / 0.186;
  const fan = Math.abs(up) < 1 ? 0.21 * Math.pow(1 - up * up, 0.46) : 0;
  const neck = 0.132 + 0.03 * (1 - easeBetween(0, 0.07, y)) - 0.12 * easeBetween(0.32, 0.5, y);
  return Math.max(fan, neck * (y > 0.45 ? 0.2 : 1), 0.004);
}

/**
 * How far the front stands out at a point.
 *
 * @param {number} u - metres to the right, seen from the front
 * @param {number} y - metres above the plate
 */
function shipFront(u, y) {
  // the sail: a bowl that is open to the right, where its edge throws a dark hollow
  const [across, up] = [(u + 0.042) / 0.142, (y - 0.295) / 0.122];
  const round = across * across + up * up;
  const edge = 0.052 - 0.05 * up * up;
  const bowl = (0.055 + 0.13 * Math.sqrt(Math.max(0, 1 - round))) * easeBetween(1.05, 0.93, round);
  const sail = bowl * easeBetween(edge + 0.004, edge - 0.006, u);
  const hollow = ((u - 0.066) / 0.036) ** 2 + ((y - 0.28) / 0.074) ** 2;
  // rays from the middle of the sail, highest towards the rim
  const [du, dy] = [u - 0.012, y - 0.265];
  const [reach, turn] = [Math.hypot(du, dy), Math.atan2(dy, du)];
  const ray = Math.abs(((turn * 5.6) / Math.PI) % 1);
  const rays = 0.035 + (0.03 + 0.045 * (1 - Math.abs(ray * 2 - 1))) * easeBetween(0.07, 0.17, reach);
  // folds that swing from the right side of the sail down to the left, deeper towards the foot
  const bend = Math.hypot((u - 0.13) * 0.85, y - 0.235);
  const folds =
    0.045 + 0.022 * Math.abs(Math.sin(bend * 62)) + 0.05 * easeBetween(0.2, 0.05, Math.abs(u + 0.02));
  const foam = 0.07 + 0.022 * Math.abs(Math.sin(u * 118 + y * 40) * Math.sin(y * 150 - u * 30));
  const below = folds * easeBetween(0.035, 0.06, y) + foam * (1 - easeBetween(0.035, 0.06, y));
  const above = easeBetween(0.17, 0.215, y);
  const ground = rays * above + below * (1 - above);
  const open = easeBetween(1.15, 0.8, hollow) * easeBetween(edge - 0.006, edge + 0.004, u);
  return Math.max(ground * (1 - open) + 0.004 * open, sail);
}

/**
 * The surface of the ship, with its front towards +Z and its foot at 0.
 */
function shapeShip() {
  const [positions, indices] = [[], []];
  const columns = SHIP_ACROSS + 5;
  for (let j = 0; j <= SHIP_UP; j++) {
    const y = (j / SHIP_UP) * SHIP_HIGH;
    const half = shipHalf(y);
    positions.push(-half, y, SHIP_BACK, -half, y, SHIP_EDGE - 0.02);
    for (let i = 0; i <= SHIP_ACROSS; i++) {
      const share = (i / SHIP_ACROSS) * 2 - 1;
      const rim = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(share), 14)));
      const u = share * half;
      positions.push(u, y, SHIP_EDGE + shipFront(u, y) * rim * easeBetween(SHIP_HIGH, SHIP_HIGH - 0.025, y));
    }
    positions.push(half, y, SHIP_EDGE - 0.02, half, y, SHIP_BACK);
  }
  for (let j = 0; j < SHIP_UP; j++)
    for (let i = 0; i < columns; i++) {
      // the last strip is the flat back, from the right side to the left
      const [a, b] = [j * columns + i, j * columns + ((i + 1) % columns)];
      indices.push(a, b, a + columns, b, b + columns, a + columns);
    }
  const shape = buildGeometry(positions, Array((positions.length / 3) * 2).fill(0), indices);
  shape.computeVertexNormals();
  return shape;
}

/**
 * Sets the ship on its plate.
 *
 * @param {Object} build - builder of the memorial, with the front of the stone towards +Z
 * @param {number} Y - height of the top of the stone
 */
export function castSeamenShip(build, Y) {
  const bronze = paint('#77725c', { metalness: 0.25, roughness: 0.55, side: 2 });
  build.box(0.54, 0.05, 0.54, bronze, 0, Y, 0);
  build.box(0.36, 0.03, 0.34, bronze, 0, Y + 0.05, 0);
  build.add(shapeShip(), bronze, 0, Y + 0.075, 0);
}
