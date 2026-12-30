/**
 * @file What stands around Horten sykehus: the pond with two swans, the blasted rock behind the yard, lamps and
 * bicycles.
 *
 * After Widerøe's colour photos of 1960 and 1964, Mittet's photo of 1964, which shows the swans, and the aerial
 * photo of 18 May 1964. The number of lamps, and how high they are, is assumed.
 */
import { signTexture } from '../core/building-parts.js';
import { createBuilder } from '../core/builder.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { isStanding } from '../core/period.js';
import { groundHeight } from '../core/terrain.js';
import { fenceWithNetting, setOutSwans } from '../horten/pond.js';
import { sharedTile } from '../houses/house-types.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { layStones, stoneBetween } from '../outdoors/stones.js';
import { plantWillow } from './weeping-willow.js';

/** The pond, as in the file with the ground. */
const HOSPITAL_POND = DATA['hospital-land'].ponds[0];

/** The foot of the rock that was blasted away for the upper yard. */
const BLASTED = [
  [921, 3465.6],
  [929, 3467.6],
  [936.4, 3469.4],
  [944, 3471],
  [952.6, 3472.6],
];

/** Reddish colours of the rock, which is rhomb porphyry. */
const PORPHYRY = ['#7d5b58', '#8d6862', '#6d4f50', '#97766d', '#74585c'];

/** Lamp posts: metres east and north, and where the arm points in degrees. */
const HOSPITAL_LAMPS = [
  [957.4, 3452.2, -75],
  [995.6, 3459.6, 215],
  [968.6, 3411.4, 10],
  [1007, 3443.4, 260],
];

/** Heaps of loose rock in the slope and by the pond: middle, metres around it, and number of stones. */
const OUTCROPS = [
  [966.6, 3431.4, 4, 12],
  [943.4, 3406.8, 4, 12],
  [955, 3414, 3, 8],
  [933.4, 3421.8, 1.4, 3],
];

/** Stones in the steep wall behind the yard, loose rock on the slope, and the pale edge of the pond. */
function layRock() {
  const rocks = [];
  const add = (x, y, up, size, turn) =>
    rocks.push([
      ...[x, y, groundHeight(x, y) + up],
      ...[size * stoneBetween(1, 1.7), size * stoneBetween(0.7, 1.05), size * stoneBetween(0.8, 1.2)],
      ...[turn + stoneBetween(-0.4, 0.4), stoneBetween(-0.16, 0.16)],
      linearColour(PORPHYRY[Math.floor(stoneBetween(0, PORPHYRY.length))]),
    ]);
  for (let i = 1; i < BLASTED.length; i++) {
    const [[ax, ay], [bx, by]] = [BLASTED[i - 1], BLASTED[i]];
    const [long, turn] = [Math.hypot(bx - ax, by - ay), Math.atan2(by - ay, bx - ax)];
    for (let row = 0; row < 4; row++)
      for (let s = stoneBetween(0, 0.6); s < long; s += stoneBetween(0.8, 1.3)) {
        const back = row * 0.6 + stoneBetween(-0.1, 0.2);
        const [x, y] = [
          ax + Math.cos(turn) * s - Math.sin(turn) * back,
          ay + Math.sin(turn) * s + Math.cos(turn) * back,
        ];
        add(x, y, 0.1 + row * 0.12, stoneBetween(0.7, 1.15), turn);
      }
  }
  for (const [x, y, reach, count] of OUTCROPS)
    for (let i = 0; i < count; i++) {
      const [a, out] = [i * 2.4, reach * Math.sqrt((i + 0.3) / count)];
      add(x + Math.cos(a) * out, y + Math.sin(a) * out * 0.6, 0, stoneBetween(0.5, 1.4), a);
    }
  layStones(rocks, 'boulder');
  const edge = [];
  const { outline, level } = HOSPITAL_POND;
  outline.forEach(([ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length];
    const [long, turn] = [Math.hypot(bx - ax, by - ay), Math.atan2(by - ay, bx - ax)];
    const count = Math.max(1, Math.round(long / 0.42));
    for (let k = 0; k < count; k++) {
      const q = (k + 0.5) / count;
      const size = [0.44, 0.15, 0.3].map((v) => v * stoneBetween(0.85, 1.25));
      const pale = ['#c9c3b2', '#b8b2a2', '#d6d0c0'][(i + k) % 3];
      edge.push([ax + (bx - ax) * q, ay + (by - ay) * q, level + 0.03, ...size, turn, 0, linearColour(pale)]);
    }
  });
  layStones(edge, 'field');
}

/**
 * A lamp on a tall post that bends over at the top.
 *
 * @param {number[]} lamp - from HOSPITAL_LAMPS
 */
function raiseBentLamp([x, y, degrees]) {
  const build = createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, sharedTile(x, y));
  const grey = paint('#a9aca6', { metalness: 0.3, roughness: 0.5 });
  const pale = paint('#e8e6dc', { side: 2, roughness: 0.4 });
  build.add(new THREE.CylinderGeometry(0.05, 0.085, 6.2, 10), grey, 0, 2.9, 0);
  const bend = new THREE.TorusGeometry(0.42, 0.035, 8, 16, Math.PI);
  build.add(bend, grey, 0.42, 6, 0);
  build.add(new THREE.CylinderGeometry(0.06, 0.24, 0.26, 18, 1, true), pale, 0.84, 5.86, 0);
  build.add(new THREE.SphereGeometry(0.12, 14, 10), pale, 0.84, 5.76, 0);
  obstacles.push([x, y, 0, 0.2, 0.2]);
}

/** The sign on a post in red and white that told where to park. */
function raiseParkingSign() {
  const [x, y] = [949, 3470.4];
  const build = createBuilder(x, y, groundHeight(x, y), -1.35, sharedTile(x, y));
  for (let i = 0; i < 5; i++)
    build.add(
      new THREE.CylinderGeometry(0.04, 0.04, 0.34, 10),
      paint(i % 2 ? '#b8352c' : '#ece9df'),
      0,
      i * 0.34 + 0.15,
      0,
    );
  const map = signTexture(
    'Parkering',
    '#efece1',
    '#1d1f22',
    256,
    128,
    '600 48px Arial,sans-serif',
    '#1d1f22',
  );
  build.box(0.62, 0.32, 0.03, paint('#d9d6ca'), 0, 1.64, 0);
  for (const e of [-1, 1])
    build.add(
      new THREE.PlaneGeometry(0.6, 0.3),
      standardMaterial({ map, roughness: 0.7 }),
      0,
      1.8,
      e * 0.02,
      0,
      e > 0 ? 0 : Math.PI,
    );
}

/**
 * Fills the grounds.
 */
export function buildHospitalGrounds() {
  if (!isStanding('HORTEN-377')) return;
  layRock();
  const { outline, level } = HOSPITAL_POND;
  setOutSwans({ at: [944.6, 3418], half: [3, 3.4], level });
  const [middleX, middleY] = [943.4, 3417.8];
  const fence = outline
    .filter((_, i) => i % 2 == 0)
    .map(([x, y]) => {
      const away = Math.hypot(x - middleX, y - middleY);
      return [x + ((x - middleX) / away) * 1.5, y + ((y - middleY) / away) * 1.5];
    });
  fenceWithNetting([...fence, fence[0]]);
  plantWillow(931.6, 3413.4, 6.4);
  HOSPITAL_LAMPS.forEach(raiseBentLamp);
  raiseParkingSign();
  parkBicycles([953.9, 3450.2], [958.4, 3450.9]);
}
