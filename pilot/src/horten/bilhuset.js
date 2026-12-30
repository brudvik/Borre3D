/**
 * @file Bilhuset by the ferry: the terrace with coloured tables on the roof, the fins with flagpoles, and the petrol
 * station in front. The walls and signs are in the file of the house, `data/horten/067.json`.
 *
 * All of it is from a colour photo by Widerøe from 1960. The number of tables, and what lies behind them, are read from
 * the photo as well as it allows.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { startHouse } from './drawn-house.js';

/** The painted parts of the station. */
const STATION_WHITE = paint('#efeadb', { roughness: 0.6 });

/** The red of Caltex, on the pumps and the star. */
const CALTEX_RED = paint('#b3262e', { roughness: 0.45 });

/** Tables and chairs on the terrace: red, violet, yellow and white. */
const TERRACE_COLOURS = ['#b22c3a', '#8d3f7c', '#d9b23c', '#ece8dc', '#c2476b', '#ece8dc'].map((colour) =>
  paint(colour, { roughness: 0.5 }),
);

/** Where the terrace is, in metres along and across the low part, and how high its floor is. */
const TERRACE = { from: -12.6, to: 12.6, back: -3.3, front: 3.2, floor: 3.4 };

/**
 * A table with four chairs.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the house
 * @param {number} Z - metres towards the street
 * @param {number} number - which table it is
 */
function setTerraceTable(build, X, Z, number) {
  const top = TERRACE_COLOURS[number % TERRACE_COLOURS.length];
  const seat = TERRACE_COLOURS[(number * 5 + 1) % TERRACE_COLOURS.length];
  const { floor } = TERRACE;
  build.box(0.95, 0.04, 0.7, top, X, floor + 0.7, Z);
  build.box(0.07, 0.7, 0.07, STATION_WHITE, X, floor, Z);
  for (const [dx, dz] of [
    [-0.75, 0],
    [0.75, 0],
    [0, -0.65],
    [0, 0.65],
  ]) {
    build.box(0.4, 0.05, 0.4, seat, X + dx, floor + 0.43, Z + dz);
    build.box(dx ? 0.04 : 0.4, 0.42, dx ? 0.4 : 0.04, seat, X + dx * 1.24, floor + 0.46, Z + dz * 1.28);
    build.box(0.05, 0.43, 0.05, STATION_WHITE, X + dx, floor, Z + dz);
  }
}

/** The terrace with its parapet, the tables, and the dark red wall behind them. */
function furnishTerrace() {
  const { build, width } = startHouse('HORTEN-067', 1);
  const { from, to, back, front, floor } = TERRACE;
  const wall = paint('#6f2f33', { kind: 1 });
  const parapet = (long, deep, X, Z) => {
    build.box(long, 0.95, deep, STATION_WHITE, X, floor, Z);
    build.box(long + 0.06, 0.06, deep + 0.06, paint('#8f9490'), X, floor + 0.95, Z);
  };
  parapet(to - from + 0.6, 0.16, 0, width / 2 - 0.1);
  parapet(0.16, width, -12.8, 0);
  parapet(0.16, width - 0.4, 12.8, 0.1);
  // the wall of the upper storey towards the terrace
  build.box(16.7, 2.7, 0.08, wall, 4.4, floor, -width / 2 - 0.02);
  for (const X of [-2.5, 0.6, 3.7, 6.8, 9.9])
    build.box(1.9, 1.7, 0.06, paint('#1f262b', { roughness: 0.15 }), X, floor + 0.6, -width / 2 + 0.05);
  let number = 0;
  for (let Z = back + 1.1; Z < front - 0.6; Z += 2.05)
    for (let X = from + 1.3; X < to - 0.8; X += 2.3)
      setTerraceTable(build, X + (number % 3) * 0.12, Z + (number % 2) * 0.15, number++);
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
  for (const X of [-5.7, -3.7, -1.7]) placeCaltexPump(build, X, out + 6.3, 0.1);
  for (const X of [-4.7, -2.6]) {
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

/** Builds what the file of the house cannot tell. */
export function buildBilhuset() {
  furnishTerrace();
  buildPetrolStation();
}
