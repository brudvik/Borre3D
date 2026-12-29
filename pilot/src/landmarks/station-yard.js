/**
 * @file The grounds of Borre station: the green bench between red roses, the little house with «Kvinder» and «Mænd»
 * (BORRE-287), the heap of gravel and the rusty tipping trolley.
 *
 * They are all described in Gjengangeren of 9 September 1959. The aerial photo of 18 May 1964 shows the path from the
 * platform to the little house, and the colour photo from July 1960 light heaps by the track. The flagpole, the
 * roses and the hedge of poplars are in data/borre/287.json. What the bench, the house and the trolley looked like is
 * assumed.
 */
import { placeSign, signTexture, specialBox } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { addFarmDoor, addGabledHouse, FARM_PLANKS, farmBuilder } from './farm-parts.js';

/** The little house: metres east and north, and its direction. The doors are in the north, behind the hedge. */
const STATION_PRIVY = [238.3, 176.9, 0.147];

/** The heap of gravel and the trolley beside the track. */
const [GRAVEL_HEAP, TIPPING_TROLLEY] = [
  [279, 191.5, 0.3],
  [274.4, 190.6, 0.36],
];

/** Green paint on the bench. */
const BENCH_GREEN = paint('#3f6b48', { kind: 1 });

/** Rust. */
const TROLLEY_RUST = paint('#7b4a33', { side: 2, roughness: 0.95 });

/** The bench by the wall of the goods shed, where the old postcard has one. One sits with a view of the fields. */
function placePlatformBench() {
  const [x, y, angle] = specialBox('stasjon');
  const [along, out] = [-10.35, -3.1];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const build = farmBuilder([x + cos * along + sin * out, y + sin * along - cos * out, angle]);
  for (const Z of [-0.2, -0.07, 0.06]) build.box(1.8, 0.035, 0.11, BENCH_GREEN, 0, 0.43, Z);
  for (const Y of [0.58, 0.74]) build.box(1.8, 0.11, 0.03, BENCH_GREEN, 0, Y, 0.17, -0.12);
  for (const X of [-0.75, 0.75]) {
    build.box(0.06, 0.43, 0.06, BENCH_GREEN, X, 0, -0.18);
    build.box(0.06, 0.86, 0.06, BENCH_GREEN, X, 0, 0.14, -0.08);
    build.box(0.06, 0.06, 0.36, BENCH_GREEN, X, 0.37, -0.03);
  }
  build.finish();
  build.obstruct(0, 0, 1, 0.3);
}

/** The little house with a door for women and one for men. */
function buildStationPrivy() {
  const [x, y, angle] = STATION_PRIVY;
  const size = { X: 1.7, Z: 1.1, eaves: 2.25, ridge: 3 };
  const build = farmBuilder(STATION_PRIVY);
  addGabledHouse(build, size, {
    walls: paint('#c2a05a', { kind: 2, side: 2 }),
    roof: paint('#5f5d5e', { kind: 3, side: 2 }),
    trim: paint('#efece1'),
    over: 0.25,
    deep: 0.8,
  });
  for (const [X, text] of [
    [-0.85, 'Mænd'],
    [0.85, 'Kvinder'],
  ]) {
    addFarmDoor(build, 'l', X, -size.Z, [0.7, 1.75], FARM_PLANKS);
    const letters = signTexture(text, '#efece1', '#1d1c1a', 256, 72, '600 48px Arial,sans-serif', '#1d1c1a');
    const board = standardMaterial({ map: letters });
    const plate = new THREE.PlaneGeometry(0.5, 0.14);
    placeSign(plate, board, x, y, groundHeight(x, y), angle, X, 2.08, -size.Z - 0.06, Math.PI);
  }
  build.finish();
}

/** The gravel for the platform, and the old trolley with its skip. */
function leaveGravelAndTrolley() {
  const heap = farmBuilder(GRAVEL_HEAP);
  const gravel = paint('#8d867a', { kind: 4 });
  for (const [X, Z, wide, high] of [
    [0, 0, 2.3, 0.8],
    [1.8, 0.4, 1.7, 0.55],
    [-1.6, 0.3, 1.5, 0.45],
  ])
    heap.add(new THREE.ConeGeometry(wide, high + 0.3, 14, 3), gravel, X, high / 2 - 0.15, Z, 0, X);
  heap.finish();
  heap.obstruct(0.2, 0.2, 2.4, 1.3);
  const trolley = farmBuilder(TIPPING_TROLLEY);
  for (const Z of [-0.32, 0.32]) {
    trolley.box(1.5, 0.09, 0.07, TROLLEY_RUST, 0, 0.3, Z);
    for (const X of [-0.45, 0.45])
      trolley.add(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 14), TROLLEY_RUST, X, 0.17, Z, Math.PI / 2);
  }
  for (const X of [-0.6, 0.6]) trolley.box(0.07, 0.09, 0.7, TROLLEY_RUST, X, 0.3, 0);
  // the skip hangs between two bearers, and is narrow at the bottom
  for (const side of [-1, 1])
    trolley.face(
      TROLLEY_RUST,
      [-0.62, 0.46, side * 0.14],
      [0.62, 0.46, side * 0.14],
      [0.7, 1.02, side * 0.52],
      [-0.7, 1.02, side * 0.52],
    );
  for (const end of [-1, 1]) {
    trolley.face(
      TROLLEY_RUST,
      [end * 0.62, 0.46, -0.14],
      [end * 0.62, 0.46, 0.14],
      [end * 0.7, 1.02, 0.52],
      [end * 0.7, 1.02, -0.52],
    );
    trolley.box(0.06, 0.5, 0.08, TROLLEY_RUST, end * 0.72, 0.32, 0);
  }
  trolley.box(1.24, 0.03, 0.28, TROLLEY_RUST, 0, 0.44, 0);
  trolley.finish();
  trolley.obstruct(0, 0, 0.8, 0.6);
}

/** Builds what stood around Borre station. */
export function buildStationYard() {
  placePlatformBench();
  buildStationPrivy();
  leaveGravelAndTrolley();
}
