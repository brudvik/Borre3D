/**
 * @file The bell tower of Løvøy kapell from 1956: boarded, with a wide foot, hatches for the sound, and a top of slate.
 *
 * The measures are from a photo, where the door gives the scale, and the height fits the shadow in the photo of 1964.
 */
import { createBuilder } from '../../core/builder.js';
import { canvasTexture, paint } from '../../core/materials.js';
import { ringOf, tapered } from '../../karljohansvern/gothic-walls.js';
import { layWalk } from '../../church/flagstones.js';

/** Where it stands: metres east and north, height of the ground, and its direction. */
const ISLAND_BELLS = [-665.6, 7442.9, 6.4, -0.0436];

/** Half the width at the foot, where the walls turn upright, and at the eaves, with the height of each. */
const BELL_STAGES = [
  [2.15, 0.95],
  [1.62, 2.35],
  [1.48, 3.5],
  [1.46, 7.4],
];

/** The path of slabs from the gate past the south door to the spring, and to the west door, as in the photo of 1964. */
const SLAB_PATHS = [
  [
    [-668, 7417.9],
    [-664, 7418.4],
    [-659, 7418.7],
    [-654, 7418.5],
    [-649, 7418.1],
  ],
  [
    [-660.6, 7418.9],
    [-660.6, 7421.4],
  ],
  [
    [-666.3, 7419],
    [-666.9, 7422.5],
    [-666.6, 7426.6],
  ],
];

/**
 * The hatches, two on every side, and the double window to the north.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - the materials
 */
function hangHatches(build, { frame, hatch, glass }) {
  const out = BELL_STAGES[3][0] + 0.02;
  for (let side = 0; side < 4; side++) {
    const turn = (side * Math.PI) / 2;
    const at = (u, away = out) => [
      Math.cos(turn) * u + Math.sin(turn) * away,
      -Math.sin(turn) * u + Math.cos(turn) * away,
    ];
    const put = (u, y, [wide, high, thick], material, away) => {
      const [X, Z] = at(u, away);
      build.box(wide, high, thick, material, X, y, Z, 0, turn);
    };
    for (const e of [-1, 1]) put(e * 0.46, 6.05, [0.88, 1.2, 0.05], hatch);
    for (let i = -4; i <= 4; i++) put(i * 0.2, 6.05, [0.014, 1.2, 0.02], frame, out + 0.03);
    put(0, 5.98, [1.95, 0.08, 0.1], frame);
    put(0, 7.25, [1.95, 0.06, 0.08], frame);
  }
  const north = -BELL_STAGES[1][0] - 0.1;
  for (const e of [-1, 1]) {
    build.box(0.6, 0.85, 0.08, frame, e * 0.33, 2.35, north);
    for (const q of [-1, 1])
      for (let i = 0; i < 3; i++)
        build.box(0.23, 0.23, 0.1, glass, e * 0.33 + q * 0.13, 2.4 + i * 0.265, north);
  }
}

/**
 * The door to the south with boards in a herringbone pattern, the small gable over it, and the steps.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - the materials
 */
function buildTowerDoor(build, { frame, door, stone }) {
  const Z = BELL_STAGES[0][0] - 0.02;
  const sill = BELL_STAGES[0][1];
  // the frame stands upright in front of the sloping wall
  for (const e of [-1, 1]) build.box(0.14, 2.1, 0.75, frame, e * 0.58, sill, Z - 0.36);
  build.box(1.02, 2.05, 0.06, door, 0, sill, Z - 0.1);
  for (let i = 0; i < 12; i++)
    for (const e of [-1, 1])
      build.box(0.62, 0.014, 0.02, frame, e * 0.25, sill + 0.2 + i * 0.145, Z - 0.065, 0, 0, e * 0.6);
  for (const e of [-1, 1])
    build.box(0.78, 0.06, 0.95, frame, e * 0.35, sill + 2.14, Z - 0.34, 0, 0, -e * 0.24);
  for (let i = 0; i < 6; i++) build.box(1.4, 0.95 - i * 0.16, 0.3, stone, 0, 0, Z + 0.12 + i * 0.28);
  for (const e of [-1, 1]) {
    build.box(0.05, 0.9, 0.05, frame, e * 0.7, sill, Z + 0.15);
    build.box(0.05, 0.9, 0.05, frame, e * 0.7, 0.1, Z + 1.55);
    build.box(0.05, 0.09, 1.7, frame, e * 0.7, 1.35, Z + 0.85, 0.54);
  }
}

/**
 * Slates with round ends in rows, some of them lighter than the others.
 */
function scalloped() {
  const texture = canvasTexture(256, 256, (c, size) => {
    const tones = ['#5b605e', '#676c68', '#747a72', '#8b9184'];
    const step = size / 8;
    for (let row = 8; row >= -1; row--)
      for (let i = -1; i < 9; i++) {
        const x = (i + (row % 2 ? 0.5 : 0)) * step;
        c.fillStyle = tones[Math.abs(i * 7 + row * 5 + ((i * row) % 3)) % 4];
        c.strokeStyle = '#33373a';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(x, (row - 1) * step);
        c.lineTo(x, row * step + step * 0.4);
        c.arc(x + step / 2, row * step + step * 0.4, step / 2, Math.PI, 0, true);
        c.lineTo(x + step, (row - 1) * step);
        c.fill();
        c.stroke();
      }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 0.65);
  return texture;
}

/**
 * The top of slate, and the rod with a cross and the year.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - the materials
 */
function roofTower(build, { slate, frame, iron }) {
  const [half, eaves] = BELL_STAGES[3];
  const ring = (size) => ringOf(0, 0, size * Math.SQRT2, 4, Math.PI / 4);
  build.add(tapered(ring(half + 0.14), eaves - 0.02, ring(0.03), eaves + 2.15), slate, 0, 0, 0);
  build.box(2 * half + 0.24, 0.1, 2 * half + 0.24, frame, 0, eaves - 0.1, 0);
  const top = eaves + 2.1;
  build.box(0.035, 1.75, 0.035, iron, 0, top, 0);
  build.box(0.42, 0.035, 0.035, iron, 0, top + 1.5, 0);
  build.box(0.62, 0.2, 0.014, iron, 0.16, top + 0.95, 0);
  const sign = document.createElement('canvas');
  [sign.width, sign.height] = [128, 40];
  const pen = sign.getContext('2d');
  pen.fillStyle = '#1b1c1d';
  pen.fillRect(0, 0, 128, 40);
  pen.fillStyle = '#8f999f';
  pen.font = '22px Georgia';
  pen.textAlign = 'center';
  pen.fillText('ANNO 1956', 64, 29, 120);
  const words = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(sign),
    color: '#8a8a8a',
    roughness: 0.7,
  });
  for (const turn of [0, Math.PI])
    build.add(new THREE.PlaneGeometry(0.58, 0.18), words, 0.16, top + 1.05, turn ? -0.009 : 0.009, 0, turn);
}

/**
 * Builds the tower, and lays the slabs from the gate to the doors.
 */
export function buildIslandBellTower() {
  const build = createBuilder(...ISLAND_BELLS);
  const looks = {
    wall: paint('#33363a', { kind: 2, side: 2, roughness: 0.8 }),
    frame: paint('#26282b', { roughness: 0.75 }),
    hatch: paint('#63666a', { kind: 1, roughness: 0.9 }),
    door: paint('#1f2022', { roughness: 0.7 }),
    glass: paint('#20272a', { roughness: 0.15 }),
    concrete: paint('#8b877e', { kind: 10 }),
    stone: paint('#77756f', { kind: 11 }),
    slate: new THREE.MeshStandardMaterial({ map: scalloped(), color: '#747879', side: 2, roughness: 0.75 }),
    iron: paint('#1b1c1d', { roughness: 0.6 }),
  };
  const ring = (size) => ringOf(0, 0, size * Math.SQRT2, 4, Math.PI / 4);
  const [foot, sill] = BELL_STAGES[0];
  build.box(2 * foot + 0.1, sill + 1, 2 * foot + 0.1, looks.concrete, 0, -1, 0);
  for (let i = 1; i < BELL_STAGES.length; i++) {
    const [[low, y0], [high, y1]] = [BELL_STAGES[i - 1], BELL_STAGES[i]];
    build.add(tapered(ring(low), y0, ring(high), y1), looks.wall, 0, 0, 0);
  }
  build.box(2 * foot + 0.06, 0.05, 2 * foot + 0.06, looks.frame, 0, sill - 0.02, 0);
  hangHatches(build, looks);
  buildTowerDoor(build, looks);
  roofTower(build, looks);
  build.obstruct(0, 0, foot + 0.1, foot + 0.1);
  build.obstruct(0, foot + 0.9, 0.75, 0.95);
  build.finish();

  const ground = createBuilder(0, 0, 0, 0);
  const tones = ['#7e7c76', '#8c8880', '#6f706e'].map((tone) => paint(tone, { kind: 11 }));
  SLAB_PATHS.forEach((line, i) =>
    layWalk(
      ground,
      { line, half: () => 0.42, joint: 0.07, lift: 0.03, rows: 2, covered: 0.25, seed: 1956 + i },
      tones,
    ),
  );
  ground.finish();
}
