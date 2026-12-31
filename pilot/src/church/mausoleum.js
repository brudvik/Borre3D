/**
 * @file Sam Eyde's mausoleum (BORRE-181): a small cross of grey stone under a dome, with a hedge around it.
 *
 * The place and the ring are from the aerial photo of 18 May 1964. The arms, the walls, the cross-shaped openings, the
 * light dome with a grating at the top and the hedge are measured in Widerøe 128832 (24 June 1959). The height is also
 * in the laser scan of Kartverket. The stone, the door and the name plate are drawn after a photo of 2013. The arm with
 * the door points north, which is -X, and Z is west.
 */
import { createBuilder } from '../core/builder.js';
import { TAU, vec3 } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { buildHedges, createHedgeMaterial } from '../vegetation/hedges.js';

/** Metres east and north, and the direction. */
const TOMB_PLACE = [163.4, -37.2, -1.52];

/** Half the length and half the width of the arms, the height of the walls, and the dome: radius and height. */
const TOMB = { arm: 2.1, half: 1.25, high: 2.5, dome: 1.52, rise: 1.02 };

/** The hedge: how far out it stands, how high and how wide it is, and half the angle that is open before the door. */
const TOMB_HEDGE = { radius: 3, high: 0.85, wide: 0.95, open: 0.5 };

/** Where the random numbers of the village go on after the mausoleum, so that what is placed later does not move. */
const AFTER_THE_TOMB = 428370003;

/** Numbers of its own for the pattern in the stone and the slabs. */
const tombRandom = createRandom(1940);

/**
 * Grey gneiss with light and dark bands, in six courses. One picture covers the height of the wall.
 */
function tombStone() {
  const between = (a, b) => a + (b - a) * tombRandom();
  const map = canvasTexture(512, 512, (c, w) => {
    const course = w / 6;
    for (let row = 0; row < 6; row++) {
      const shift = row % 2 ? w * 0.3 : 0;
      for (const [from, width] of [
        [shift, w / 2],
        [shift + w / 2, w / 2],
        [shift - w / 2, w / 2],
      ]) {
        c.save();
        c.beginPath();
        c.rect(from, row * course, width, course);
        c.clip();
        c.fillStyle = `hsl(200,3%,${between(66, 72)}%)`;
        c.fillRect(from, row * course, width, course);
        const [bend, phase] = [between(0.012, 0.03), between(0, 7)];
        for (let i = 0; i < 22; i++) {
          const middle = row * course + between(-0.3, 1.3) * course;
          const swing = between(4, 13);
          c.strokeStyle = `rgba(${tombRandom() < 0.5 ? '84,90,96' : '226,227,224'},${between(0.14, 0.42)})`;
          c.lineWidth = between(1, 6);
          c.beginPath();
          for (let X = 0; X <= w; X += 8)
            c[X ? 'lineTo' : 'moveTo'](
              X,
              middle + Math.sin(X * bend + phase) * swing + Math.sin(X * 0.06) * 3,
            );
          c.stroke();
        }
        c.restore();
        c.fillStyle = 'rgba(60,64,66,.55)';
        c.fillRect(from, row * course, 1.5, course);
      }
      c.fillRect(0, row * course, w, 2);
    }
  });
  map.wrapS = map.wrapT = 1000;
  map.repeat.set(1 / TOMB.high, 1 / TOMB.high);
  return standardMaterial({ map, roughness: 0.7 });
}

/**
 * The door in the north: two leaves of iron bars with small crosses, a frame of stone, and the plate with the name.
 *
 * @param {Object} build - builder of the mausoleum
 * @param {THREE.Material} frame - stone of the frame
 * @param {THREE.Material} dark - what is seen through the bars
 */
function tombDoor(build, frame, dark) {
  const iron = paint('#5d6365');
  const wall = -TOMB.arm;
  build.box(0.08, 1.8, 1.02, dark, wall - 0.01, 0.06, 0);
  for (const e of [-1, 1]) build.box(0.14, 1.95, 0.17, frame, wall - 0.05, 0.02, e * 0.59);
  build.box(0.16, 0.15, 1.35, frame, wall - 0.05, 1.86, 0);
  build.box(0.12, 0.24, 0.56, frame, wall - 0.05, 2.06, 0);
  for (let i = -3; i <= 3; i++) {
    build.box(0.03, 1.8, i ? 0.022 : 0.05, iron, wall - 0.07, 0.06, i * 0.165);
    for (const Y of i % 2 ? [0.3, 0.72, 1.14, 1.56] : [0.5, 0.92, 1.34]) {
      if (i == 3) continue;
      build.box(0.03, 0.02, 0.165, iron, wall - 0.07, Y, (i + 0.5) * 0.165);
      build.box(0.03, 0.12, 0.02, iron, wall - 0.07, Y, (i + 0.5) * 0.165);
      build.box(0.03, 0.02, 0.07, iron, wall - 0.07, Y + 0.075, (i + 0.5) * 0.165);
    }
  }
}

/**
 * The dome of pale metal with standing seams, the grating at the top, and the cross.
 *
 * @param {Object} build - builder of the mausoleum
 * @param {number} foot - height of the foot of the dome
 */
function tombDome(build, foot) {
  const metal = paint('#c9cdca', { side: 2 });
  const [grating, iron] = [paint('#70777a'), paint('#3c4041')];
  const steep = TOMB.rise / TOMB.dome;
  const on = (angle, turn, lift = 0) => [
    Math.cos(turn) * Math.cos(angle) * (TOMB.dome + lift),
    foot + Math.sin(angle) * (TOMB.dome + lift) * steep,
    Math.sin(turn) * Math.cos(angle) * (TOMB.dome + lift),
  ];
  const shell = new THREE.SphereGeometry(TOMB.dome, 40, 12, 0, TAU, 0, Math.PI / 2).scale(1, steep, 1);
  build.add(shell, metal, 0, foot, 0);
  for (let i = 0; i < 24; i++) {
    const seam = [0, 0.25, 0.5, 0.75, 1].map((u) => vec3(...on(u * 0.95, (i / 24) * TAU)));
    build.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam), 6, 0.016, 4), metal, 0, 0, 0);
  }
  for (let ring = 0; ring < 5; ring++)
    for (let i = 0; i < 30 - ring * 5; i++) {
      const [X, Y, Z] = on(1 + ring * 0.105, ((i + (ring % 2) / 2) / (30 - ring * 5)) * TAU, 0.004);
      build.box(0.07, 0.02, 0.07, grating, X, Y - 0.01, Z);
    }
  const top = foot + TOMB.rise;
  build.box(0.26, 0.07, 0.26, metal, 0, top - 0.02, 0);
  build.box(0.035, 0.72, 0.035, iron, 0, top, 0);
  build.box(0.035, 0.035, 0.36, iron, 0, top + 0.46, 0);
}

/**
 * The slabs around the hedge, and those from the north to the door.
 */
function layTombSlabs() {
  const [x, y, angle] = TOMB_PLACE;
  const slabs = [];
  for (let i = 0; i < 40; i++) {
    const turn = (i / 40) * TAU;
    slabs.push([x + Math.cos(turn) * 3.95, y + Math.sin(turn) * 3.95, turn]);
  }
  for (let i = 0; i < 8; i++) {
    const [out, aside] = [2.35 + Math.floor(i / 2) * 0.56, ((i % 2) - 0.5) * 0.66];
    slabs.push([
      x - Math.cos(angle) * out - Math.sin(angle) * aside,
      y - Math.sin(angle) * out + Math.cos(angle) * aside,
      angle + Math.PI / 2,
    ]);
  }
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.52, 0.09, 0.6),
    paint('#a3a39c', { kind: STONE.granite }),
    slabs.length,
  );
  const [dummy, tint] = [new THREE.Object3D(), new THREE.Color()];
  slabs.forEach(([a, b, turn], i) => {
    dummy.position.set(a, groundHeight(a, b) + 0.002, -b);
    dummy.rotation.set(0, turn + (tombRandom() - 0.5) * 0.08, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, tint.setHSL(0.11, 0.04, 0.8 + tombRandom() * 0.2));
  });
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

/** The hedge between the graves and the garden, in the photos of 1959 and 1964: line, height and width in metres. */
const TOMB_GARDEN_HEDGE = [
  [
    [152.5, -28.3],
    [155.4, -48.3],
  ],
  1.1,
  0.9,
];

/**
 * Plants the hedge in a ring, open in front of the door, and the one along the west side of the garden.
 */
function plantTombHedge() {
  const [x, y, angle] = TOMB_PLACE;
  const { radius, high, wide, open } = TOMB_HEDGE;
  const line = Array.from({ length: 41 }, (_, i) => {
    const turn = angle + Math.PI + open + ((TAU - 2 * open) * i) / 40;
    return [x + Math.cos(turn) * radius, y + Math.sin(turn) * radius];
  });
  buildHedges(createHedgeMaterial(), [[line, high, wide], TOMB_GARDEN_HEDGE]);
}

/**
 * Builds the mausoleum, with the hedge and the slabs around it.
 */
export function buildMausoleum() {
  const [x, y, angle] = TOMB_PLACE;
  const { arm, half, high } = TOMB;
  const lowest = Math.min(...[-2, 2].flatMap((d) => [groundHeight(x + d, y), groundHeight(x, y + d)]));
  const build = createBuilder(x, y, lowest + 0.05, angle);
  const [ledge, frame] = ['#c9c9c4', '#b9bab6'].map((colour) => paint(colour, { kind: STONE.granite }));
  const [stone, dark] = [tombStone(), paint('#15171a')];
  for (const [length, width, lift] of [
    [arm, half, 0],
    [half, arm, 0.001],
  ]) {
    build.box(2 * length + 0.7, 0.3, 2 * width + 0.7, ledge, 0, -0.28 + lift, 0);
    build.box(2 * length, high, 2 * width, stone, 0, 0, 0);
    build.box(2 * length + 0.16, 0.09, 2 * width + 0.16, ledge, 0, high + lift, 0);
  }
  // a cross-shaped opening in each of the other three arms
  build.box(0.04, 0.64, 0.17, dark, arm, 1.42, 0);
  build.box(0.041, 0.17, 0.64, dark, arm, 1.655, 0);
  for (const side of [-1, 1]) {
    build.box(0.17, 0.64, 0.04, dark, 0, 1.42, side * arm);
    build.box(0.64, 0.17, 0.041, dark, 0, 1.655, side * arm);
  }
  tombDoor(build, frame, dark);
  tombDome(build, high + 0.09);
  build.finish();
  obstacles.push([x, y, angle, arm + 0.2, arm + 0.2]);
  plantTombHedge();
  layTombSlabs();
  state.randomSeed = AFTER_THE_TOMB;
}
