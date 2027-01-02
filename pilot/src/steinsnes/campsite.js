/**
 * @file The campsite at Rørestrand: the kiosk of 1963 with its canopy and counter, the fence along the road with the
 * oil drums for litter, and the sign for weekly papers.
 *
 * The kiosk was found in the aerial photo of 18 May 1964, by the shadow it throws. How it looked is from a colour photo
 * of 1966, and the place of the fence, the drums and the signs is worked out from that photo. That they stood there two
 * years earlier is assumed.
 */
import { gables, wallBox } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { startHouse } from '../horten/drawn-house.js';
import { startOnSquare } from '../horten/square-furniture.js';

/** Number of the campsite in the register. */
const CAMPSITE = 'HORTEN-648';

/** How far the roof reaches out over the counter. */
const KIOSK_CANOPY = 1.15;

/** The fence between the road and the campsite, from the south to the north. */
const CAMP_FENCE = { from: [1122.1, 1676.7], to: [1132.6, 1693] };

/** The drums: metres along the fence from the south, and the colours of the upper and the lower half. */
const LITTER_DRUMS = [
  [5.1, '#a92b2b', '#d9b23a'],
  [6.7, '#a32326', '#a32326'],
  [8.1, '#a9282a', '#e6e1d4'],
  [9.4, '#a92b2b', '#d9b23a'],
  [10.5, '#6b4436', '#6b4436'],
];

/**
 * A cloth or a plate with a picture, where the rest is left out.
 *
 * @param {number} width - pixels
 * @param {number} height - pixels
 * @param {function(CanvasRenderingContext2D): void} draw - draws the picture
 */
const signCutOut = (width, height, draw) =>
  standardMaterial({ roughness: 0.6, alphaTest: 0.5, side: 2, map: canvasTexture(width, height, draw) });

/** The pennants under the canopy, with a letter on each. */
const weeklyPennants = () =>
  signCutOut(896, 128, (c) => {
    c.textAlign = 'center';
    c.font = '800 78px Arial,sans-serif';
    [...'UKEBLAD'].forEach((letter, i) => {
      const x = i * 128 + 64;
      const sag = 10 * (1 - ((i - 3) / 3) ** 2);
      c.fillStyle = '#f1ecdd';
      c.fillRect(x - 46, 4 + sag, 92, 104);
      c.fillStyle = i % 2 ? '#a92b2b' : '#23508a';
      c.fillText(letter, x, 84 + sag);
    });
  });

/** The round sign of the soft drink on the gable. */
const drinkSign = () =>
  signCutOut(256, 256, (c) => {
    c.beginPath();
    c.arc(128, 128, 124, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#f4f0e6';
    c.fillRect(0, 0, 256, 256);
    for (const [colour, side] of [
      ['#c8323a', -1],
      ['#22529a', 1],
    ]) {
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(0, 128 + side * 46);
      c.bezierCurveTo(80, 128 + side * 46 - 34, 176, 128 + side * 46 + 34, 256, 128 + side * 46);
      c.lineTo(256, 128 + side * 128);
      c.lineTo(0, 128 + side * 128);
      c.fill();
    }
    c.fillStyle = '#1d3f7c';
    c.textAlign = 'center';
    c.font = 'italic 800 66px Georgia,serif';
    c.fillText('Pepsi', 128, 150);
  });

/**
 * The yellow arrow that points to the kiosk.
 *
 * @param {boolean} isLeft - whether it points to the left, as seen from the road
 */
const arrowSign = (isLeft) =>
  signCutOut(512, 160, (c) => {
    c.fillStyle = '#e4bb35';
    c.beginPath();
    for (const [x, y] of [
      [4, 80],
      [70, 8],
      [508, 8],
      [508, 152],
      [70, 152],
    ])
      c.lineTo(isLeft ? x : 512 - x, y);
    c.fill();
    c.fillStyle = '#a3242a';
    c.textAlign = 'center';
    c.font = 'italic 800 82px Georgia,serif';
    c.fillText('Ukeblad', isLeft ? 290 : 222, 88);
    c.font = '700 40px Arial,sans-serif';
    c.fillText('i kiosken', isLeft ? 330 : 200, 136);
  });

/** Walls, roof and gables of the kiosk. The gable with the counter is at the negative end. */
function raiseCampKiosk() {
  const house = startHouse(CAMPSITE);
  const { build, length, width, eaves, ridge, deep, roofMat } = house;
  const [half, wide] = [length / 2, width / 2];
  const yellow = paint('#e0c065', { kind: 1, side: 2 });
  const cream = paint('#efe9d8', { side: 2 });
  wallBox(build, yellow, -half, half, -wide, wide, eaves);
  gables(build, yellow, -half, half, wide, eaves, ridge);
  build.box(length + 0.06, deep + 0.15, width + 0.06, paint('#8b8880', { kind: 2 }), 0, -deep, 0);
  build.gableRoof(
    roofMat,
    -half - KIOSK_CANOPY + 0.3,
    half - 0.1,
    0,
    wide,
    eaves + 0.06,
    ridge + 0.06,
    0.4,
    0.3,
  );
  // the cream front of the canopy, and two posts at its corners
  const front = -half - KIOSK_CANOPY;
  const drop = (0.4 * (ridge - eaves)) / wide;
  build.face(
    cream,
    [front, eaves - drop - 0.12, -wide - 0.4],
    [front, eaves - drop - 0.12, wide + 0.4],
    [front, eaves - drop + 0.05, wide + 0.4],
    [front, ridge + 0.04, 0],
    [front, eaves - drop + 0.05, -wide - 0.4],
  );
  build.box(KIOSK_CANOPY, 0.04, width + 0.6, cream, -half - KIOSK_CANOPY / 2, eaves - drop - 0.12, 0);
  build.obstruct(0, 0, half + 0.3, wide + 0.3);
  return { ...house, half, wide, front, low: eaves - drop - 0.12 };
}

/** The counter with its windows, the pennants, the round signs, the pails for paper and the wooden step. */
function dressKioskFront({ build, half, wide, front, low }) {
  const brown = paint('#7c4630', { kind: 1 });
  const dark = paint('#4b3227');
  const wood = paint('#a08a68', { kind: 1 });
  build.box(0.07, 1, 2 * wide - 0.1, brown, -half - 0.03, 0, 0);
  build.box(0.42, 0.05, 2 * wide, wood, -half - 0.2, 1, 0);
  // a band of windows from the counter to the canopy, with one hatch open
  const glass = paint('#232a2c', { roughness: 0.15 });
  build.box(0.04, low - 1.1, 2 * wide - 0.16, glass, -half - 0.03, 1.05, 0);
  const bays = 6;
  for (let i = 0; i <= bays; i++)
    build.box(0.08, low - 1.05, 0.08, dark, -half - 0.05, 1.05, (2 * i * (wide - 0.1)) / bays - wide + 0.1);
  build.box(0.08, 0.08, 2 * wide, dark, -half - 0.05, low - 0.1, 0);
  for (const side of [-1, 1])
    build.box(0.09, low + 0.02, 0.09, paint('#efe9d8'), front + 0.1, 0, side * (wide + 0.2));
  const facing = -Math.PI / 2;
  build.add(new THREE.PlaneGeometry(3.6, 0.51), weeklyPennants(), front + 0.02, low - 0.2, 0, 0, facing);
  const drink = drinkSign();
  for (const Z of [-0.5, 0.5])
    build.add(new THREE.CircleGeometry(0.25, 24), drink, front - 0.03, low + 0.43, Z, 0, facing);
  const pail = paint('#e2c23f', { roughness: 0.5, side: 2 });
  for (const Z of [-2.4, -1.9, 0.1, 2, 2.45]) {
    build.add(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 14, 1, true), pail, -half - 0.25, 0.68, Z);
    build.add(new THREE.CircleGeometry(0.13, 14), pail, -half - 0.25, 0.55, Z, -Math.PI / 2);
  }
  build.box(0.85, 0.16, 3, wood, -half - 0.75, -0.1, 0.3);
}

/** One rail of raw boards on posts, with two wires below it, and the litter drums and the tins inside it. */
function fenceCampsite() {
  const { from, to } = CAMP_FENCE;
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const at = (along, aside = 0) => [
    from[0] + Math.cos(angle) * along + Math.sin(angle) * aside,
    from[1] + Math.sin(angle) * along - Math.cos(angle) * aside,
  ];
  const raw = paint('#c9a877', { kind: 1 });
  const wire = paint('#8a8880', { roughness: 0.5 });
  const count = Math.round(long / 2.45);
  const step = long / count;
  for (let i = 0; i <= count; i++) {
    const post = startOnSquare(...at(i * step), angle);
    post.box(0.09, i == 3 ? 2.1 : 1.05, 0.09, raw, 0, -0.1, 0);
    if (i == count) continue;
    const middle = startOnSquare(...at((i + 0.5) * step), angle);
    middle.box(step, 0.13, 0.03, raw, 0, 0.78, 0.06);
    for (const Y of [0.3, 0.55]) middle.box(step, 0.012, 0.012, wire, 0, Y, 0.05);
    middle.obstruct(0, 0, step / 2, 0.12);
  }
  const rim = paint('#5a4a42', { roughness: 0.6, side: 2 });
  for (const [along, upper, lower] of LITTER_DRUMS) {
    const drum = startOnSquare(...at(along, 0.75), angle);
    const shell = (colour, Y) => {
      const metal = paint(colour, { roughness: 0.55, side: 2 });
      drum.add(new THREE.CylinderGeometry(0.29, 0.29, 0.44, 20, 1, true), metal, 0, Y, 0);
    };
    shell(lower, 0.22);
    shell(upper, 0.66);
    for (const Y of [0.02, 0.3, 0.59, 0.87])
      drum.add(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 20, 1, true), rim, 0, Y, 0);
    drum.add(new THREE.CircleGeometry(0.28, 20), paint('#3a302b'), 0, 0.6, 0, -Math.PI / 2);
    drum.obstruct(0, 0, 0.33, 0.33);
  }
  const zinc = paint('#9a9d9e', { roughness: 0.45 });
  for (const along of [12, 12.55]) {
    const tin = startOnSquare(...at(along, 0.75), angle);
    tin.add(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 18), zinc, 0, 0.25, 0);
    tin.add(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 18), zinc, 0, 0.52, 0);
  }
  return at;
}

/**
 * The arrow on its post with a box of flowers below it, and a white table with chairs.
 *
 * @param {function(number, number): number[]} along - a place by the fence: metres along it and metres inside it
 */
function furnishCampsite(along) {
  const white = paint('#ece8dc');
  const sign = startOnSquare(...along(2.6, 1.9), 0.95);
  sign.box(0.08, 2.45, 0.08, paint('#c9a877', { kind: 1 }), 0, -0.1, 0);
  for (const [Z, turn] of [
    [0.06, 0],
    [-0.06, Math.PI],
  ])
    sign.add(new THREE.PlaneGeometry(1.3, 0.41), arrowSign(Z < 0), 0, 2.1, Z, 0, turn);
  for (let i = -4; i <= 4; i++) sign.box(0.09, 0.55, 0.03, white, i * 0.11, 0, 0.35);
  sign.box(1, 0.42, 0.3, white, 0, 0, 0.16);
  sign.box(0.94, 0.06, 0.26, paint('#4c5b33'), 0, 0.42, 0.16);
  const yellow = paint('#e7c53c');
  for (let i = 0; i < 9; i++)
    sign.box(0.07, 0.07, 0.07, yellow, i * 0.1 - 0.4, 0.5 + (i % 3) * 0.04, 0.1 + (i % 2) * 0.1);
  const table = startOnSquare(1142.2, 1684.6, 0.3);
  for (let i = 0; i < 6; i++) table.box(1.1, 0.03, 0.1, white, 0, 0.7, i * 0.12 - 0.3);
  for (const X of [-0.45, 0.45]) for (const Z of [-0.25, 0.25]) table.box(0.05, 0.7, 0.05, white, X, 0, Z);
  for (const [X, Z, back] of [
    [-0.3, 0.75, 1],
    [0.4, -0.8, -1],
    [-0.4, -0.75, -1],
  ]) {
    table.box(0.46, 0.04, 0.44, white, X, 0.42, Z);
    for (const Y of [0.62, 0.76, 0.9]) table.box(0.46, 0.07, 0.03, white, X, Y, Z + back * 0.21);
    for (const u of [-0.2, 0.2]) {
      table.box(0.04, 1, 0.04, white, X + u, 0, Z + back * 0.2);
      table.box(0.04, 0.42, 0.04, white, X + u, 0, Z - back * 0.2);
    }
  }
  table.obstruct(0, 0, 0.75, 1);
}

/** Builds the campsite. The house for the washrooms and the transformer are ordinary houses in the register. */
export function buildCampsite() {
  if (!isStanding(CAMPSITE)) return;
  dressKioskFront(raiseCampKiosk());
  furnishCampsite(fenceCampsite());
}
