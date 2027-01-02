/**
 * @file Bilhuset by the ferry: the terrace on the roof, the fins with flagpoles, the petrol station in front, and a
 * lorry that stood there. The walls and signs are in the file of the house, `data/horten/067.json`.
 *
 * It is drawn from Widerøe's colour photos of 1960 and of 30 September 1964, and a photo from the street of 1959. The
 * newest one counts where they differ: four pumps, a pink wall, and no tables. The aerial photo of 18 May 1964 shows no
 * tables either.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildLorry } from '../ferry/lorry-model.js';
import { sharedTile } from '../houses/house-types.js';
import { startHouse } from './drawn-house.js';

/** The painted parts of the station. */
const STATION_WHITE = paint('#efeadb', { roughness: 0.6 });

/** The red of Caltex, on the pumps and the star. */
const CALTEX_RED = paint('#b3262e', { roughness: 0.45 });

/** Where the terrace is, in metres along the low part, and how high its floor is. */
const TERRACE = { from: -12.6, to: 12.6, floor: 3.4 };

/** The empty terrace with its parapet, and the pink wall with two doors behind it. */
function furnishTerrace() {
  const { build, width } = startHouse('HORTEN-067', 1);
  const { from, to, floor } = TERRACE;
  const wall = paint('#c9857d', { kind: 1 });
  const parapet = (long, deep, X, Z) => {
    build.box(long, 0.95, deep, STATION_WHITE, X, floor, Z);
    build.box(long + 0.06, 0.06, deep + 0.06, paint('#8f9490'), X, floor + 0.95, Z);
  };
  parapet(to - from + 0.6, 0.16, 0, width / 2 - 0.1);
  parapet(0.16, width, -12.8, 0);
  parapet(0.16, width - 0.4, 12.8, 0.1);
  // the wall of the upper storey towards the terrace
  build.box(16.7, 2.7, 0.08, wall, 4.4, floor, -width / 2 - 0.02);
  for (const X of [-0.45, 9.75]) {
    const front = -width / 2 + 0.05;
    build.box(1.9, 2.1, 0.06, STATION_WHITE, X, floor, front);
    for (const side of [-1, 1])
      build.box(
        0.62,
        1.5,
        0.05,
        paint('#1f262b', { roughness: 0.15 }),
        X + side * 0.45,
        floor + 0.42,
        front + 0.03,
      );
  }
  // three fins that carry the flagpoles
  for (const X of [-12.75, -0.2, 12.7]) {
    build.box(0.28, 5.4, 0.75, STATION_WHITE, X, -0.2, width / 2 + 0.3);
    build.add(new THREE.CylinderGeometry(0.045, 0.075, 10.5, 8), STATION_WHITE, X, 8.4, width / 2 + 0.78);
    build.add(new THREE.SphereGeometry(0.1, 8, 6), STATION_WHITE, X, 13.7, width / 2 + 0.78);
  }
}

/** The round sign with the red star, with the lettering of the station. */
function starPicture() {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#f2eee2';
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#26282b';
    c.lineWidth = 10;
    c.beginPath();
    c.arc(128, 128, 118, 0, 7);
    c.stroke();
    c.fillStyle = '#b3262e';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const [turn, r] = [(i * Math.PI) / 5 - Math.PI / 2, i % 2 ? 36 : 94];
      c.lineTo(128 + Math.cos(turn) * r, 134 + Math.sin(turn) * r);
    }
    c.fill();
    c.fillStyle = '#f2eee2';
    c.font = '700 26px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillText('CALTEX', 128, 144);
  });
  return standardMaterial({ map, roughness: 0.4 });
}

/** Where the small dark stars sit on the parapet, in metres along the low part. */
const PARAPET_STARS = [-11.2, -6.5, -1.6, 1.6, 6.4, 11.3];

/** The stars and the thin lines on the parapet, and the round sign that hangs out from the corner towards the west. */
function adornParapet() {
  const { build, width } = startHouse('HORTEN-067', 1);
  const [dark, out] = [paint('#4f4a45', { roughness: 0.6 }), width / 2 + 0.02];
  const star = new THREE.Shape(
    Array.from({ length: 10 }, (_, i) => {
      const [turn, r] = [(i * Math.PI) / 5 + Math.PI / 2, i % 2 ? 0.065 : 0.16];
      return new THREE.Vector2(Math.cos(turn) * r, Math.sin(turn) * r);
    }),
  );
  const pin = () => new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false });
  const high = TERRACE.floor + 0.5;
  for (const X of PARAPET_STARS) build.add(pin(), dark, X, high, out);
  build.add(pin(), dark, 12.9, high, 0, 0, Math.PI / 2);
  build.add(pin(), dark, -12.9, high, 0, 0, -Math.PI / 2);
  for (const Y of [3.16, 3.26, 3.36]) {
    build.box(25.4, 0.025, 0.03, dark, 0, Y, out);
    for (const e of [-1, 1]) build.box(0.03, 0.025, 6.8, dark, e * 12.92, Y, 0);
  }
  const [X, Y, Z] = [-13.75, 3.75, out + 0.25];
  const rim = new THREE.CylinderGeometry(0.68, 0.68, 0.16, 32).rotateX(Math.PI / 2);
  build.add(rim, dark, X, Y, Z);
  for (const side of [-1, 1])
    build.add(
      new THREE.CircleGeometry(0.65, 32),
      starPicture(),
      X,
      Y,
      Z + side * 0.09,
      0,
      side < 0 ? Math.PI : 0,
    );
  for (const up of [-0.62, 0.62]) build.box(0.75, 0.05, 0.05, dark, X + 0.5, Y + up, Z);
}

/**
 * A petrol pump: a red case with a white head and a hose.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the house
 * @param {number} Z - metres towards the street
 * @param {number} low - height of the island
 */
function placeCaltexPump(build, X, Z, low) {
  build.box(0.55, 1.35, 0.42, CALTEX_RED, X, low, Z);
  build.box(0.5, 0.3, 0.38, STATION_WHITE, X, low + 1.35, Z);
  build.box(0.36, 0.3, 0.45, paint('#d9d8cf', { roughness: 0.2 }), X, low + 0.85, Z);
  build.add(new THREE.SphereGeometry(0.2, 12, 8), STATION_WHITE, X, low + 1.85, Z);
  build.box(0.05, 1.1, 0.05, paint('#1f2022'), X + 0.31, low + 0.25, Z + 0.1);
}

/** The pumps on their island, the lamps with two arms, and the star on its post. */
function buildPetrolStation() {
  const { build, width } = startHouse('HORTEN-067', 1);
  const out = width / 2;
  const kerb = paint('#c9c5b8', { kind: 5 });
  build.box(7, 0.3, 1.5, kerb, -3.6, -0.2, out + 6.3);
  for (const X of [-6, -4.4, -2.8, -1.2]) placeCaltexPump(build, X, out + 6.3, 0.1);
  for (const X of [-5.2, -2]) {
    build.box(0.1, 3.7, 0.1, STATION_WHITE, X, 0.1, out + 6.3);
    for (const side of [-1, 1]) {
      const arm = new THREE.BoxGeometry(1.9, 0.09, 0.09).applyMatrix4(
        new THREE.Matrix4().makeRotationZ(side * 0.32),
      );
      build.add(arm, STATION_WHITE, X + side * 0.9, 4.05, out + 6.3);
    }
  }
  const [X, Z] = [-2.4, out + 14.5];
  build.box(7.5, 0.35, 0.8, STATION_WHITE, X + 2.8, -0.2, Z);
  build.add(new THREE.CylinderGeometry(0.17, 0.2, 5, 14), STATION_WHITE, X, 2.4, Z);
  const disc = new THREE.CylinderGeometry(1.1, 1.1, 0.24, 28).applyMatrix4(
    new THREE.Matrix4().makeRotationX(Math.PI / 2),
  );
  build.add(disc, STATION_WHITE, X, 5.7, Z);
  for (const side of [-1, 1])
    build.add(
      new THREE.CircleGeometry(1.06, 28),
      starPicture(),
      X,
      5.7,
      Z + side * 0.13,
      0,
      side < 0 ? Math.PI : 0,
    );
  build.obstruct(-3.6, out + 6.3, 3.5, 0.8);
  build.obstruct(X + 2.8, Z, 3.8, 0.5);
}

/** The long, pale lorry in front of the station in the aerial photo of 18 May 1964. What it was is assumed. */
function parkLorry() {
  const [x, y, angle] = [1819.2, 3309.2, -0.33];
  buildLorry(createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y)), 'canvas', '#dfdacb');
  obstacles.push([x, y, angle, 3.9, 1.2]);
}

/** Builds what the file of the house cannot tell. */
export function buildBilhuset() {
  furnishTerrace();
  adornParapet();
  buildPetrolStation();
  parkLorry();
}
