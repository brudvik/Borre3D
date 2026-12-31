/**
 * @file The playground in Lystlunden from 1960: the smallest streets in Horten, where the children learnt the rules of
 * the road, the round sandpit with the foal, the see-saw and the slide.
 *
 * The streets, the ring of setts and the sand are traced in the aerial photo of 18 May 1964. What stood on the sand is
 * told by the newspaper, and is in playthings.js.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { buildWhiteBench } from '../crossroads/white-benches.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';
import { buildPlaythings } from './playthings.js';

/** The small streets: points along the middle, metres east and north. */
const SMALL_STREETS = [
  [
    [1964.9, 3731.7],
    [1965.7, 3725],
    [1966.6, 3719.5],
    [1966.9, 3717.5],
    [1968, 3714],
    [1969.4, 3711.3],
    [1970.2, 3708.8],
    [1971.6, 3706],
    [1973.5, 3703.7],
    [1975.5, 3702.2],
    [1977.6, 3701.1],
    [1980.5, 3699.9],
    [1984, 3698.7],
    [1987.5, 3697.9],
    [1989.5, 3696.7],
    [1992, 3695.5],
    [1994.8, 3695.3],
    [1996.7, 3696.8],
    [1997.6, 3699.5],
    [1996.9, 3701.7],
    [1994.8, 3703],
    [1991.5, 3703.4],
    [1987, 3702.9],
    [1983, 3702.4],
    [1979.5, 3701.9],
    [1977.2, 3701.4],
  ],
  [
    [1966.8, 3718],
    [1965.8, 3715.7],
    [1964.4, 3713.7],
    [1962.6, 3712.1],
    [1960.7, 3710.7],
    [1959.4, 3708.8],
    [1959, 3706.5],
    [1959.5, 3704.4],
    [1961, 3702.9],
    [1963.5, 3702.4],
    [1966.3, 3702.6],
    [1969, 3702.8],
    [1972.3, 3702.7],
    [1975.8, 3702.1],
  ],
  [
    [1967, 3702.9],
    [1967.9, 3705.2],
    [1969.2, 3707.6],
    [1970.1, 3709.6],
  ],
  [
    [1961.6, 3711.4],
    [1963.5, 3711.9],
    [1966, 3712.1],
    [1969, 3712],
    [1972, 3711.9],
    [1974.5, 3711.1],
    [1977, 3709.5],
    [1979.5, 3706.8],
    [1981.5, 3704],
    [1983.5, 3701.5],
    [1985.5, 3699.6],
    [1987.3, 3698.2],
  ],
];

/** Width of the small streets, in metres. */
const STREET_WIDTH = 0.95;

/** The sandpit: metres east and north, and metres to the ring of setts. */
const SANDPIT = { x: 1964.4, y: 3737.1, radius: 5.35 };

/** The asphalt of the small streets. */
const [SMALL_ASPHALT, PLAY_SAND] = [
  paint('#4b4a49', { kind: 5, roughness: 1 }),
  paint('#bda985', { roughness: 1 }),
];

/** Setts in two shades. */
const RING_SETTS = ['#8d8a83', '#79766f'].map((colour) => paint(colour, { kind: STONE.granite }));

/** The white of the benches. */
const PARK_WHITE = paint('#e6e3da');

/** Where a point in the sandpit is on the picture of the sand, from 0 to 1 each way. */
const onSandPicture = ([x, y]) => [
  0.5 + (x - SANDPIT.x) / (2 * SANDPIT.radius),
  0.5 + (y - SANDPIT.y) / (2 * SANDPIT.radius),
];

/** The sand: pale and clean around the foal, as in the aerial photo, and trodden together with earth further out. */
function playSand() {
  const random = createRandom(1960);
  const size = 512;
  const map = canvasTexture(size, size, (c) => {
    c.fillStyle = '#8f8468';
    c.fillRect(0, 0, size, size);
    const [left, down] = [size * onSandPicture([1963.3, 0])[0], size * (1 - onSandPicture([0, 3739])[1])];
    const pale = c.createRadialGradient(left, down, 40, left, down, 190);
    pale.addColorStop(0, 'rgba(196,178,142,1)');
    pale.addColorStop(0.45, 'rgba(190,172,136,.85)');
    pale.addColorStop(1, 'rgba(180,162,126,0)');
    c.fillStyle = pale;
    c.fillRect(0, 0, size, size);
    for (let i = 0; i < 2600; i++) {
      const [x, y, r] = [random() * size, random() * size, 1 + random() ** 3 * 16];
      c.fillStyle = random() < 0.5 ? 'rgba(92,82,58,.09)' : 'rgba(214,198,164,.09)';
      c.beginPath();
      c.ellipse(x, y, r, r * (0.4 + random() * 0.6), random() * 3, 0, Math.PI * 2);
      c.fill();
    }
  });
  return standardMaterial({ map, roughness: 1 });
}

/** Asphalt with small stones in it, in a picture of 1.2 metres. */
function smallAsphalt() {
  const random = createRandom(1959);
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#575655';
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = ['rgba(40,40,41,.4)', 'rgba(128,125,120,.35)', 'rgba(84,82,79,.5)'][
        Math.floor(random() * 3)
      ];
      c.fillRect(random() * 256, random() * 256, 1 + random() * 1.6, 1 + random() * 1.6);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, roughness: 1 });
}

/**
 * A surface that follows the ground.
 *
 * @param {number[][][]} rows - rows of points: metres east and north, and metres above the ground. All are equally long
 * @param {THREE.Material} material - what it is made of
 * @param {function(number[]): number[]} onPicture - where a point is on the picture of the material
 */
function drapeOnGround(rows, material, onPicture) {
  const [x0, y0] = rows[0][0];
  const base = groundHeight(x0, y0);
  const build = createBuilder(x0, y0, base, 0, sharedTile(x0, y0));
  const points = rows.flat().flatMap(([x, y, up]) => [x - x0, groundHeight(x, y) + up - base, y0 - y]);
  const wide = rows[0].length;
  const index = [];
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < wide - 1; j++) {
      const a = i * wide + j;
      index.push(a, a + 1, a + wide, a + 1, a + wide + 1, a + wide);
    }
  }
  const surface = new THREE.BufferGeometry();
  surface.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  surface.setAttribute('uv', new THREE.Float32BufferAttribute(rows.flat().flatMap(onPicture), 2));
  surface.setIndex(index);
  surface.computeVertexNormals();
  build.add(surface, material, 0, 0, 0);
}

/**
 * Lays one of the small streets.
 *
 * @param {number[][]} line - points along the middle, metres east and north
 * @param {number} up - metres above the ground, a little different for each, so that they do not flicker
 * @param {THREE.Material} asphalt - what it is made of
 */
function laySmallStreet(line, up, asphalt) {
  const curve = new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const steps = Math.round(curve.getLength() / 0.4);
  const half = STREET_WIDTH / 2;
  const rows = curve.getSpacedPoints(steps).map((at, i) => {
    const way = curve.getTangentAt(i / steps);
    const beside = (across, high) => [at.x - way.y * across, at.y + way.x * across, high];
    return [
      beside(half + 0.02, -0.08),
      beside(half, up - 0.012),
      beside(half - 0.05, up),
      beside(0, up + 0.012),
      beside(0.05 - half, up),
      beside(-half, up - 0.012),
      beside(-half - 0.02, -0.08),
    ];
  });
  drapeOnGround(rows, asphalt, ([x, y]) => [(x % 260) / 1.2, (y % 260) / 1.2]);
}

/** The round sandpit: the sand, and two rows of setts around it. */
function laySandpit() {
  const { x, y, radius } = SANDPIT;
  const random = createRandom(1961);
  const rings = [0.01, 0.6, 1.2, 1.8, 2.4, 3, 3.6, 4.2, 4.8, radius - 0.1];
  const rows = Array.from({ length: 49 }, (_, i) => {
    const turn = (i / 48) * Math.PI * 2;
    return rings.map((r) => [
      x + Math.cos(turn) * r,
      y + Math.sin(turn) * r,
      0.06 + 0.012 * Math.sin(r * 2.7) * Math.cos(turn * 3) - (r > radius - 0.2 ? 0.02 : 0),
    ]);
  });
  drapeOnGround(rows, playSand(), onSandPicture);
  const base = groundHeight(x, y);
  const build = createBuilder(x, y, base, 0, sharedTile(x, y));
  for (const [row, r] of [radius, radius + 0.15].entries()) {
    const count = Math.round((2 * Math.PI * r) / 0.17);
    for (let i = 0; i < count; i++) {
      const turn = ((i + row / 2) / count) * Math.PI * 2;
      const [X, Z] = [Math.cos(turn) * r, -Math.sin(turn) * r];
      const ground = groundHeight(x + X, y - Z) - base;
      const top = 0.075 - row * 0.03 + random() * 0.018;
      const long = 0.15 + random() * 0.012;
      build.box(0.135, 0.3, long, RING_SETTS[random() < 0.5 ? 0 : 1], X, ground + top - 0.3, Z, 0, turn);
    }
  }
}

/**
 * Builds the playground.
 */
export function buildSmallestStreets() {
  const asphalt = smallAsphalt();
  SMALL_STREETS.forEach((line, i) => laySmallStreet(line, 0.035 + i * 0.003, asphalt));
  laySandpit();
  buildPlaythings();
  for (const place of [
    [1989.4, 3722.6, 0.75],
    [1958.2, 3741.2, 0.75],
    [1971.3, 3741, 2.2],
  ]) {
    buildWhiteBench(place, PARK_WHITE);
  }
}
