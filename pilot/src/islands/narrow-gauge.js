/**
 * @file The narrow-gauge track of the navy on the islands, between the stores, the workshops and the quays.
 *
 * Wikipedia, which quotes the list of the Armed Forces, tells that it was several kilometres long. The pieces here are
 * those where its bed is seen in the aerial photo of 18 May 1964. The gauge, the rails and the trolleys are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** The pieces of track: points, in metres east and north. */
const ISLAND_TRACKS = [
  [
    [694, 6692.4],
    [704, 6690],
    [716, 6684.4],
    [728, 6676.6],
    [740, 6666.4],
    [750, 6656],
    [760, 6643],
    [770, 6630],
    [779, 6618],
    [788, 6607.6],
    [796, 6601],
  ],
];

/** Flat trolleys: metres east and north, and direction in degrees. */
const NAVY_TROLLEYS = [[712.4, 6686.1, -25]];

/** Half the gauge of 60 centimetres, the height of a rail, and metres from sleeper to sleeper. */
const SMALL_TRACK = { half: 0.3, rail: 0.07, sleeper: 0.62 };

/** Sleepers, rusty rails, iron and grey boards. */
const TRACK_PAINT = {
  sleepers: ['#5a4c3e', '#4e4236', '#665848'].map((colour) => paint(colour, { kind: 1 })),
  rail: paint('#6b4a38', { metalness: 0.3, roughness: 0.7 }),
  iron: paint('#3b3835', { metalness: 0.4, roughness: 0.6 }),
  ballast: paint('#6a6459', { kind: 7 }),
  boards: paint('#9a907d', { kind: 1 }),
};

/** Small differences from sleeper to sleeper. */
const trackWear = createRandom(1955);

/**
 * The height of the track bed.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} angle - direction of the track
 */
const bedHeight = (x, y, angle) =>
  Math.max(...[-0.55, 0, 0.55].map((Z) => groundHeight(x + Math.sin(angle) * Z, y - Math.cos(angle) * Z)));

/**
 * Lays sleepers and rails from one point to the next, on the ground.
 *
 * @param {number[]} from - metres east and north
 * @param {number[]} to - metres east and north
 */
function layTrackPiece([x0, y0], [x1, y1]) {
  const [long, angle] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  // the bed is level across, as high as the highest of the ground below it
  const ground = (X) => bedHeight(x0 + Math.cos(angle) * X, y0 + Math.sin(angle) * X, angle);
  const build = createBuilder(x0, y0, 0, angle);
  const count = Math.round(long / SMALL_TRACK.sleeper);
  for (let i = 0; i < count; i++) {
    const X = ((i + 0.5) * long) / count;
    const wood = TRACK_PAINT.sleepers[Math.floor(trackWear() * 3)];
    build.box(
      0.14,
      0.1,
      1.05 + trackWear() * 0.1,
      wood,
      X,
      ground(X) - 0.065,
      0,
      0,
      (trackWear() - 0.5) * 0.06,
    );
  }
  const bays = Math.max(1, Math.round(long / 2));
  for (let i = 0; i < bays; i++) {
    const [a, b] = [(i * long) / bays, ((i + 1) * long) / bays];
    const [low, high] = [ground(a), ground(b)];
    const pitch = Math.atan2(high - low, b - a);
    build.box(
      b - a + 0.1,
      0.4,
      1.3,
      TRACK_PAINT.ballast,
      (a + b) / 2,
      (low + high) / 2 - 0.44,
      0,
      0,
      0,
      pitch,
    );
    for (const e of [-1, 1])
      build.box(
        ...[Math.hypot(b - a, high - low) + 0.05, SMALL_TRACK.rail, 0.045, TRACK_PAINT.rail],
        ...[(a + b) / 2, (low + high) / 2 + 0.035, e * SMALL_TRACK.half, 0, 0, pitch],
      );
  }
  build.finish();
}

/**
 * A flat trolley for shells and crates, left on the track.
 *
 * @param {number[]} place - from NAVY_TROLLEYS
 */
function parkTrolley([x, y, degrees]) {
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, bedHeight(x, y, angle) + 0.105, angle);
  const { iron, boards } = TRACK_PAINT;
  for (const X of [-0.55, 0.55]) {
    build.add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), iron, X, 0.16, 0, Math.PI / 2);
    for (const e of [-1, 1])
      build.add(
        new THREE.CylinderGeometry(0.17, 0.17, 0.07, 16),
        iron,
        X,
        0.17,
        e * SMALL_TRACK.half,
        Math.PI / 2,
      );
  }
  for (const e of [-1, 1]) build.box(1.9, 0.12, 0.08, iron, 0, 0.3, e * 0.36);
  for (let i = 0; i < 9; i++) build.box(0.2, 0.05, 1.05, boards, -0.88 + i * 0.22, 0.42, 0);
  for (const e of [-1, 1]) build.box(0.06, 0.5, 0.06, iron, 0.92, 0.47, e * 0.42);
  build.box(0.05, 0.05, 0.9, iron, 0.92, 0.95, 0);
  build.finish();
  obstacles.push([x, y, angle, 1, 0.55]);
}

/** Lays the track, and leaves the trolleys on it. */
export function buildIslandTracks() {
  for (const line of ISLAND_TRACKS) for (let i = 1; i < line.length; i++) layTrackPiece(line[i - 1], line[i]);
  for (const trolley of NAVY_TROLLEYS) parkTrolley(trolley);
}
