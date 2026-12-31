/**
 * @file The see-saw, the slide and the small traffic signs on the playground in Lystlunden.
 *
 * The newspaper tells of them on 18 August 1960, and of a sign that forbids parking. What they looked like, where they
 * stood and what the other signs said is assumed, after what was usual at the time.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';

/** Painted pipes, planks and sheets on what the children play with. */
const [PLAY_PIPE, PLANK, STEEL_SHEET] = [
  paint('#3f6d57', { roughness: 0.5 }),
  paint('#a8453a', { roughness: 0.6 }),
  paint('#b9bdbf', { roughness: 0.25, metalness: 0.7 }),
];

/** The posts of the signs. */
const SIGN_POST = paint('#d9d6cc');

/** The signs: metres east and north, which way they look in radians, and what they say. */
const SMALL_SIGNS = [
  [1967.9, 3718.6, -1.45, 'noParking'],
  [1961.4, 3713.2, -2.2, 'giveWay'],
  [1971.4, 3713, 3.0, 'giveWay'],
  [1982.7, 3700.4, 0.55, 'giveWay'],
  [1986, 3704, 1.6, 'noParking'],
];

/** The see-saw: a plank on a stand of pipes, with a handle at each end. */
function buildSeeSaw() {
  const [x, y, angle] = [1994.6, 3715.3, -0.5];
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const pipe = (long, r) => new THREE.CylinderGeometry(r, r, long, 10);
  for (const e of [-1, 1]) {
    build.add(pipe(0.95, 0.024), PLAY_PIPE, 0.15, 0.24, e * 0.2, 0, 0, 0.42);
    build.add(pipe(0.95, 0.024), PLAY_PIPE, -0.15, 0.24, e * 0.2, 0, 0, -0.42);
  }
  build.add(pipe(0.5, 0.028), PLAY_PIPE, 0, 0.6, 0, Math.PI / 2);
  const tilt = 0.19;
  const along = (X, Y) => [
    X * Math.cos(tilt) - Y * Math.sin(tilt),
    0.64 + X * Math.sin(tilt) + Y * Math.cos(tilt),
  ];
  build.add(new THREE.BoxGeometry(3.3, 0.045, 0.24), PLANK, ...along(0, 0.01), 0, 0, 0, tilt);
  for (const e of [-1, 1]) {
    build.add(pipe(0.26, 0.013), PLAY_PIPE, ...along(e * 1.22, 0.14), 0, 0, 0, tilt);
    build.add(pipe(0.36, 0.014), PLAY_PIPE, ...along(e * 1.22, 0.26), 0, Math.PI / 2);
  }
  obstacles.push([x, y, angle, 1.6, 0.25]);
}

/** The slide: a ladder, a small platform with rails, and a chute of steel that ends just above the sand. */
function buildSlide() {
  const [x, y, angle] = [1998, 3712.1, 0.13];
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const pipe = (from, to, r, material = PLAY_PIPE) => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const line = new THREE.LineCurve3(a, b);
    build.add(new THREE.TubeGeometry(line, 1, r, 8), material, 0, 0, 0);
  };
  const [high, wide] = [1.55, 0.22];
  for (const e of [-1, 1]) {
    pipe([-1.75, -0.1, e * wide], [-1.05, high + 0.6, e * wide], 0.02);
    pipe([-0.7, -0.1, e * wide], [-0.7, high + 0.55, e * wide], 0.02);
    pipe([-1.05, high + 0.6, e * wide], [-0.7, high + 0.55, e * wide], 0.018);
    // the raised edges of the chute
    pipe([-0.7, high + 0.12, e * wide], [1.35, 0.42, e * wide], 0.022);
    pipe([1.35, 0.42, e * wide], [1.8, 0.36, e * wide], 0.022);
    pipe([1.5, -0.1, e * wide], [1.5, 0.36, e * wide], 0.02);
  }
  for (let i = 0; i < 6; i++) {
    const share = (0.22 + i * 0.25 + 0.1) / (high + 0.7);
    pipe([-1.75 + 0.7 * share, 0.22 + i * 0.25, -wide], [-1.75 + 0.7 * share, 0.22 + i * 0.25, wide], 0.014);
  }
  build.box(0.4, 0.035, 0.44, PLANK, -0.88, high, 0);
  const [drop, run] = [high - 0.3, 2.05];
  build.add(
    new THREE.BoxGeometry(Math.hypot(drop, run), 0.012, 0.42),
    STEEL_SHEET,
    -0.7 + run / 2,
    0.3 + drop / 2,
    0,
    0,
    0,
    -Math.atan2(drop, run),
  );
  build.box(0.48, 0.012, 0.42, STEEL_SHEET, 1.57, 0.29, 0);
  obstacles.push([x, y, angle, 1.8, 0.3]);
}

/**
 * Draws the face of a small sign.
 *
 * @param {string} says - `giveWay` or `noParking`
 */
function smallSignFace(says) {
  const map = canvasTexture(256, 256, (c) => {
    c.lineJoin = 'round';
    c.fillStyle = '#f2efe4';
    c.strokeStyle = '#b8231c';
    c.beginPath();
    if (says == 'giveWay') {
      c.moveTo(22, 34);
      c.lineTo(234, 34);
      c.lineTo(128, 226);
      c.closePath();
      c.lineWidth = 30;
      c.stroke();
      c.fill();
      return;
    }
    c.arc(128, 128, 108, 0, Math.PI * 2);
    c.lineWidth = 32;
    c.stroke();
    c.fill();
    c.fillStyle = '#1d1c1a';
    c.font = '700 132px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('P', 130, 136);
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(56, 56);
    c.lineTo(200, 200);
    c.stroke();
  });
  return standardMaterial({ map, alphaTest: 0.5, roughness: 0.5 });
}

/** The traffic signs, as high as a child of five. */
function raiseSmallSigns() {
  const faces = { giveWay: smallSignFace('giveWay'), noParking: smallSignFace('noParking') };
  for (const [x, y, angle, says] of SMALL_SIGNS) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    build.add(new THREE.CylinderGeometry(0.016, 0.016, 1.3, 8), SIGN_POST, 0, 0.5, -0.02);
    build.add(new THREE.PlaneGeometry(0.3, 0.3), faces[says], 0, 1.02, 0.002);
    const [corners, down] = says == 'giveWay' ? [3, Math.PI / 6] : [24, 0];
    const back = new THREE.CircleGeometry(says == 'giveWay' ? 0.145 : 0.14, corners, down);
    build.add(back, SIGN_POST, 0, says == 'giveWay' ? 1.045 : 1.02, 0, 0, Math.PI);
  }
}

/**
 * Builds what the children play with, and the signs along the small streets.
 */
export function buildPlaythings() {
  buildSeeSaw();
  buildSlide();
  raiseSmallSigns();
}
