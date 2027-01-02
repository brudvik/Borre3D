/**
 * @file The front of Storgata 29, the house of the petty officers of the navy: the open porch with its columns and the
 * balcony above it, the steps, and the anchor inside its ring of chain by the flagpole.
 *
 * From two old photos of the front. The colour photo of 1960, taken from the air, has the same balcony and columns. The
 * place of the anchor and the flagpole was read from the later of the two photos, and is right within a few metres.
 */
import { paint } from '../core/materials.js';
import { outdoorLampGlass, lightOutdoorLamp } from '../core/outdoor-lamps.js';
import { isStanding } from '../core/period.js';
import { hangChain } from '../ferry/quay-parts.js';
import { startHouse } from './drawn-house.js';
import { startOnSquare } from './square-furniture.js';

/** Number of the house. */
const CLUB = 'HORTEN-191';

/** The porch: its ends along the wall, how far it stands out, its floor, the underside and the top of the balcony. */
const CLUB_PORCH = { from: -3.5, to: 1.7, out: 2, floor: 1, under: 3.85, deck: 4.3 };

/** Where the columns stand along the front. The door is between the two in the middle. */
const COLUMNS = [-3.35, -1.95, 0.15, 1.55];

/** Middle of the ring of posts around the anchor, and its radius. */
const ANCHOR_RING = { x: 1557.4, y: 3586.2, radius: 1.55, posts: 8 };

/** White paint on the woodwork. */
const PORCH_WHITE = paint('#efece2');

/** Outline of a turned baluster, from the foot to the top: radius and height. */
const BALUSTER = [
  [0.035, 0],
  [0.035, 0.09],
  [0.022, 0.12],
  [0.05, 0.27],
  [0.022, 0.5],
  [0.036, 0.56],
  [0.036, 0.66],
];

/**
 * A length of railing with turned balusters.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} start - X and Z
 * @param {number[]} end - X and Z
 * @param {number} floor - height it stands on
 * @param {number} high - how high it is
 */
function layBalustrade(build, [x0, z0], [x1, z1], floor, high) {
  const long = Math.hypot(x1 - x0, z1 - z0);
  const isAlong = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const middle = [(x0 + x1) / 2, (z0 + z1) / 2];
  const rail = (Y, thick, deep) =>
    build.box(isAlong ? long : deep, thick, isAlong ? deep : long, PORCH_WHITE, middle[0], Y, middle[1]);
  rail(floor + 0.06, 0.07, 0.1);
  rail(floor + high - 0.07, 0.07, 0.15);
  const count = Math.max(2, Math.round(long / 0.17));
  const scale = (high - 0.2) / 0.66;
  const outline = BALUSTER.map(([radius, height]) => new THREE.Vector2(radius, height * scale));
  for (let i = 0; i < count; i++) {
    const share = (i + 0.5) / count;
    build.add(
      new THREE.LatheGeometry(outline, 7),
      PORCH_WHITE,
      x0 + (x1 - x0) * share,
      floor + 0.13,
      z0 + (z1 - z0) * share,
    );
  }
}

/**
 * The porch and the balcony.
 *
 * @param {Object} house - from startHouse
 */
function raiseClubPorch({ build, halfWidth, deep }) {
  const { from, to, out, floor, under, deck } = CLUB_PORCH;
  const [middle, long] = [(from + to) / 2, to - from];
  const front = halfWidth + out;
  const stone = paint('#6f6c68', { kind: 2 });
  build.box(long + 0.1, floor + deep, out + 0.05, stone, middle, -deep, halfWidth + out / 2);
  build.box(long + 0.2, 0.06, out + 0.1, paint('#8d8a82', { kind: 1 }), middle, floor, halfWidth + out / 2);
  for (const X of COLUMNS) {
    build.add(
      new THREE.CylinderGeometry(0.095, 0.12, under - floor - 0.3, 14),
      PORCH_WHITE,
      X,
      (floor + under) / 2,
      front - 0.16,
    );
    build.box(0.28, 0.12, 0.28, PORCH_WHITE, X, floor + 0.05, front - 0.16);
    build.box(0.28, 0.12, 0.28, PORCH_WHITE, X, under - 0.12, front - 0.16);
  }
  for (const X of [COLUMNS[0], COLUMNS[3]])
    build.box(0.14, under - floor, 0.1, PORCH_WHITE, X, floor, halfWidth + 0.06);
  // the beam, the cornice with its dark edge of tin, and the floor of the balcony
  build.box(long, deck - under - 0.1, out, PORCH_WHITE, middle, under, halfWidth + out / 2);
  build.box(long + 0.3, 0.07, out + 0.15, PORCH_WHITE, middle, deck - 0.1, halfWidth + out / 2 + 0.06);
  build.box(
    long + 0.34,
    0.035,
    out + 0.18,
    paint('#3a393b', { roughness: 0.5 }),
    middle,
    deck - 0.03,
    halfWidth + out / 2 + 0.06,
  );
  const edge = front - 0.12;
  const posts = [from + 0.12, -1.95, 0.15, to - 0.12];
  for (const X of posts) {
    build.box(0.2, 1.22, 0.2, PORCH_WHITE, X, deck, edge);
    build.box(0.26, 0.06, 0.26, PORCH_WHITE, X, deck + 1.22, edge);
  }
  for (let i = 1; i < posts.length; i++)
    layBalustrade(build, [posts[i - 1] + 0.1, edge], [posts[i] - 0.1, edge], deck, 1.08);
  for (const X of [posts[0], posts[3]])
    layBalustrade(build, [X, halfWidth + 0.05], [X, edge - 0.1], deck, 1.08);
  layBalustrade(build, [COLUMNS[0] + 0.1, front - 0.16], [COLUMNS[1] - 0.1, front - 0.16], floor + 0.06, 0.9);
  layBalustrade(build, [COLUMNS[2] + 0.1, front - 0.16], [COLUMNS[3] - 0.1, front - 0.16], floor + 0.06, 0.9);
  for (const X of [COLUMNS[0], COLUMNS[3]])
    layBalustrade(build, [X, halfWidth + 0.1], [X, front - 0.28], floor + 0.06, 0.9);
  // the box of flowers on the rail
  const pot = [-0.75, deck + 1.1, edge + 0.02];
  build.box(1, 0.2, 0.2, PORCH_WHITE, ...pot);
  for (let i = 0; i < 8; i++)
    build.box(
      0.12,
      0.14,
      0.14,
      paint(i % 3 ? '#4a6a35' : '#b8383a'),
      pot[0] - 0.42 + i * 0.12,
      pot[1] + 0.18,
      pot[2],
    );
}

/**
 * The steps with their thin rails, the lantern over the door, and the small signs beside it.
 *
 * @param {Object} house - from startHouse
 */
function layClubSteps({ build, halfWidth, deep, box }) {
  const front = halfWidth + CLUB_PORCH.out;
  const middle = (COLUMNS[1] + COLUMNS[2]) / 2;
  const stone = paint('#8f8c86', { kind: 2 });
  const count = 5;
  for (let i = 0; i < count; i++)
    build.box(
      2.5,
      0.2 + deep + CLUB_PORCH.floor * (1 - (i + 1) / count),
      0.34,
      stone,
      middle,
      -deep - 0.2,
      front + 0.17 + i * 0.32,
    );
  const iron = paint('#d9d6cc', { roughness: 0.5 });
  for (const side of [-1, 1]) {
    const X = middle + side * 1.12;
    const [long, fall] = [1.6, CLUB_PORCH.floor * 0.82];
    for (const o of [0.1, 1.55])
      build.box(0.035, 0.9, 0.035, iron, X, CLUB_PORCH.floor * (1 - o / 1.75) - 0.02, front + o);
    build.box(
      0.035,
      0.035,
      Math.hypot(long, fall),
      iron,
      X,
      CLUB_PORCH.floor * 0.53 + 0.87,
      front + 0.84,
      Math.atan2(fall, long),
    );
  }
  const dark = paint('#2c2a2a', { roughness: 0.5 });
  const [lampX, lampY, lampZ] = [middle + 0.35, CLUB_PORCH.under - 0.55, front - 0.6];
  build.box(0.03, 0.2, 0.03, dark, lampX, lampY + 0.38, lampZ);
  build.add(new THREE.ConeGeometry(0.15, 0.12, 6), dark, lampX, lampY + 0.35, lampZ);
  build.add(new THREE.CylinderGeometry(0.12, 0.08, 0.28, 6), outdoorLampGlass(), lampX, lampY + 0.15, lampZ);
  build.box(0.16, 0.03, 0.16, dark, lampX, lampY - 0.01, lampZ);
  const [x, y, angle, , , base] = box;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  lightOutdoorLamp([x + cos * lampX + sin * lampZ, y + sin * lampX - cos * lampZ, base + lampY], 0.7);
  // the door has two panels below a narrow window, and a pane above it
  const wood = paint('#4a382d', { kind: 1 });
  build.box(1.14, 2, 0.05, wood, middle, CLUB_PORCH.floor + 0.05, halfWidth + 0.04);
  for (const [Y, high] of [
    [0.25, 0.6],
    [1, 0.85],
  ])
    for (const side of [-1, 1])
      build.box(
        0.4,
        high,
        0.03,
        paint('#5d4839'),
        middle + side * 0.25,
        CLUB_PORCH.floor + Y,
        halfWidth + 0.07,
      );
  build.box(
    1.14,
    0.36,
    0.04,
    paint('#2b3236', { roughness: 0.15 }),
    middle,
    CLUB_PORCH.floor + 2.1,
    halfWidth + 0.04,
  );
  for (const X of [-0.63, -0.19, 0.19, 0.63])
    build.box(
      Math.abs(X) > 0.5 ? 0.13 : 0.04,
      2.56,
      0.08,
      PORCH_WHITE,
      middle + X,
      CLUB_PORCH.floor,
      halfWidth + 0.03,
    );
  build.box(1.4, 0.13, 0.09, PORCH_WHITE, middle, CLUB_PORCH.floor + 2.5, halfWidth + 0.04);
  build.box(
    0.03,
    0.12,
    0.06,
    paint('#b59a4e', { metalness: 0.5 }),
    middle + 0.45,
    CLUB_PORCH.floor + 1,
    halfWidth + 0.1,
  );
  for (const X of [middle - 1.15, middle + 1.15]) {
    build.box(0.5, 0.14, 0.03, paint('#2c2a2a'), X, 2.75, halfWidth + 0.03);
    build.box(0.5, 0.12, 0.03, PORCH_WHITE, X, 2.58, halfWidth + 0.03);
  }
}

/** The old anchor on the lawn, in a ring of white posts with a chain between them, and a box of flowers beside it. */
function layClubAnchor() {
  const { x, y, radius, posts } = ANCHOR_RING;
  const iron = paint('#26282b', { roughness: 0.6 });
  const build = startOnSquare(x, y, 0.5);
  // the shank leans, with the crown in the ground and the stock across the upper end
  const lean = 0.5;
  const along = (far) => [0.88 - Math.sin(lean) * far, 0.15 + Math.cos(lean) * far];
  const [shankX, shankY] = along(0.95);
  build.box(0.13, 1.9, 0.13, iron, shankX, shankY - 0.95, 0, 0, 0, lean);
  const [armX, armY] = along(0.62);
  const down = lean - Math.PI / 2;
  build.add(new THREE.TorusGeometry(0.62, 0.075, 8, 16, 2.4), iron, armX, armY, 0, 0, 0, down - 1.2);
  for (const side of [-1, 1]) {
    const turn = down + side * 1.15;
    const [X, Y] = [armX + Math.cos(turn) * 0.55, armY + Math.sin(turn) * 0.55];
    build.box(0.07, 0.36, 0.3, iron, X, Y - 0.18, 0, 0, 0, turn);
  }
  const [stockX, stockY] = along(1.6);
  build.box(0.09, 0.09, 1.5, iron, stockX, stockY - 0.045, 0);
  const [ringX, ringY] = along(2);
  build.add(new THREE.TorusGeometry(0.14, 0.03, 6, 14), iron, ringX, ringY, 0);
  const at = (i) => [
    x + Math.cos((i / posts) * Math.PI * 2) * radius,
    y + Math.sin((i / posts) * Math.PI * 2) * radius,
  ];
  for (let i = 0; i < posts; i++) {
    const post = startOnSquare(...at(i), 0);
    post.add(new THREE.CylinderGeometry(0.05, 0.075, 0.5, 10), PORCH_WHITE, 0, 0.24, 0);
    post.add(new THREE.ConeGeometry(0.06, 0.12, 10), PORCH_WHITE, 0, 0.55, 0);
    const [[x0, y0], [x1, y1]] = [at(i), at(i + 1)];
    const link = startOnSquare((x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0));
    hangChain(link, Math.hypot(x1 - x0, y1 - y0), 0.42, 0, 0.16);
  }
  build.obstruct(0, 0, radius, radius);
  const pot = startOnSquare(x + 0.3, y - 3.1, 0.2);
  pot.box(1, 0.36, 0.5, PORCH_WHITE, 0, 0, 0);
  const colours = ['#e8d24a', '#c8414a', '#efe9df', '#4f7038'];
  for (let i = 0; i < 21; i++)
    pot.box(
      0.1,
      0.12 + (i % 4) * 0.03,
      0.1,
      paint(colours[i % 4]),
      (i % 7) * 0.14 - 0.42,
      0.35,
      Math.floor(i / 7) * 0.15 - 0.15,
    );
}

/** Dresses the front of the house and the lawn before it. */
export function dressNavyClub() {
  if (!isStanding(CLUB)) return;
  const house = startHouse(CLUB);
  raiseClubPorch(house);
  layClubSteps(house);
  layClubAnchor();
}
