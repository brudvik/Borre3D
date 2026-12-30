/**
 * @file The tower of the lighthouse on Bastøy outside: white walls on a base, a gallery with a red parapet, the lantern
 * with its lens, and the stair head with a chimney. It was lit for the first time on 20 November 1918.
 */
import { paint } from '../core/materials.js';
import { turned } from '../church/rooms/church-shapes.js';
import { LANTERN, LIGHT_TOWER, STAIR_HEAD } from './lighthouse-plan.js';
import { LIGHT_PAINT } from './lighthouse-paint.js';

/** Posts of iron between the panes of the lantern. */
const LANTERN_POSTS = 10;

/**
 * The base, the skin above the rooms, and the slab of the gallery.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseTowerSkin(build) {
  const { x, z, band, foot, cornice, gallery } = LIGHT_TOWER;
  const { plaster, trim, iron } = LIGHT_PAINT;
  build.box(2 * x + 0.12, band - foot, 2 * z + 0.12, plaster, 0, foot, 0);
  build.box(2 * x + 0.02, -band - 0.02, 2 * z + 0.02, plaster, 0, band, 0);
  for (const [w, d, X, Z] of [
    [2 * x + 0.2, 0.12, 0, z + 0.04],
    [2 * x + 0.2, 0.12, 0, -z - 0.04],
    [0.12, 2 * z + 0.2, x + 0.04, 0],
    [0.12, 2 * z + 0.2, -x - 0.04, 0],
  ])
    build.box(w, 0.2, d, trim, X, cornice, Z);
  // the slab has a hole where the stairs come up
  const { x0, x1, z0, z1 } = STAIR_HEAD;
  const [ex, ez] = [x + 0.22, z + 0.22];
  const slab = (a, b, c, d) => build.box(b - a, 0.14, d - c, iron, (a + b) / 2, gallery - 0.15, (c + d) / 2);
  slab(-ex, x0, -ez, ez);
  slab(x0, ex, -ez, z0 + 0.25);
  slab(x0, ex, z1 - 0.15, ez);
  slab(x1 - 0.2, ex, z0 + 0.25, z1 - 0.15);
}

/**
 * The red parapet towards the sea, which leans out, and the rails of iron by the stair head.
 *
 * @param {Object} build - builder from createBuilder
 */
function railGallery(build) {
  const { x, z, gallery, parapet, end } = LIGHT_TOWER;
  const { red, iron, sheet } = LIGHT_PAINT;
  const [low, high] = [
    [x + 0.12, z + 0.12],
    [x + 0.36, z + 0.36],
  ];
  const at = ([a, b], X, Z, y) => [X == 'end' ? end : X * a, y, Z * b];
  for (const [from, to] of [
    [
      ['end', -1],
      [-1, -1],
    ],
    [
      [-1, -1],
      [-1, 1],
    ],
    [
      [-1, 1],
      ['end', 1],
    ],
  ])
    for (const shift of [0, 0.05]) {
      const [a, b] = [low, high].map(([p, q]) => [p - shift, q - shift]);
      build.face(
        red,
        at(a, ...from, gallery),
        at(a, ...to, gallery),
        at(b, ...to, parapet),
        at(b, ...from, parapet),
      );
    }
  for (const e of [-1, 1])
    build.box(end + high[0], 0.05, 0.14, sheet, (end - high[0]) / 2, parapet, e * (high[1] - 0.03));
  build.box(0.14, 0.05, 2 * high[1], sheet, 0.03 - high[0], parapet, 0);
  // rails in the west
  const [rx, rz] = [x + 0.12, z + 0.12];
  for (const y of [0.55, 1.05]) {
    for (const e of [-1, 1]) build.box(rx - end, 0.04, 0.04, iron, (rx + end) / 2, gallery + y, e * rz);
    build.box(0.04, 0.04, 2 * rz, iron, rx, gallery + y, 0);
  }
  for (const [X, Z] of [
    [rx, rz],
    [rx, -rz],
    [end, rz],
    [end, -rz],
    [rx, 0],
  ])
    build.box(0.05, 1.08, 0.05, iron, X, gallery, Z);
}

/**
 * The lantern: a ring of plates, panes between posts, a cone of plates and a ball. One can look in at the lens.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseLantern(build) {
  const { gallery } = LIGHT_TOWER;
  const { radius, sill, eaves, top, ball } = LANTERN;
  const { sheet, red, trim } = LIGHT_PAINT;
  const ring = (r, height, material, y) =>
    build.add(new THREE.CylinderGeometry(r, r, height, 40, 1, true), material, 0, y + height / 2, 0);
  ring(radius, sill - gallery, paint('#d9d6cc', { side: 2 }), gallery);
  ring(radius + 0.04, 0.08, sheet, sill - 0.04);
  ring(radius + 0.04, 0.09, sheet, eaves - 0.08);
  for (let i = 0; i < LANTERN_POSTS; i++) {
    const turn = (i * 2 * Math.PI) / LANTERN_POSTS;
    build.box(
      0.045,
      eaves - sill,
      0.07,
      sheet,
      Math.cos(turn) * radius,
      sill,
      Math.sin(turn) * radius,
      0,
      -turn,
    );
  }
  const pane = paint('#c9d8d6', {
    transparent: true,
    opacity: 0.16,
    roughness: 0.04,
    side: 2,
    depthWrite: false,
  });
  ring(radius - 0.02, eaves - sill, pane, sill);
  build.add(
    turned(
      [
        [radius + 0.22, eaves - 0.06],
        [radius + 0.2, eaves + 0.02],
        [0.24, top],
        [0.18, top + 0.32],
        [0.36, top + 0.36],
        [0.38, top + 0.68],
        [0.22, ball],
        [0, ball + 0.1],
      ],
      32,
    ),
    sheet,
    0,
    0,
    0,
  );
  build.box(0.03, 0.9, 0.03, red, 0, ball + 0.05, 0);
  build.add(new THREE.CylinderGeometry(radius, radius, 0.04, 32), trim, 0, eaves - 0.02, 0);
  // the lens on its stand
  build.add(
    new THREE.CylinderGeometry(0.2, 0.28, sill - gallery + 0.02, 16),
    red,
    0,
    (sill + gallery) / 2,
    0,
  );
  const glass = paint('#bcd0c4', { roughness: 0.08, metalness: 0.35, side: 2 });
  const brass = paint('#a98a45', { metalness: 0.6, roughness: 0.35 });
  const rings = 9;
  for (let i = 0; i < rings; i++) {
    const v = (2 * i) / (rings - 1) - 1;
    const wide = 0.3 + 0.09 * (1 - v * v);
    build.add(
      new THREE.TorusGeometry(wide, 0.036, 6, 28).rotateX(Math.PI / 2),
      glass,
      0,
      sill + 0.42 + v * 0.34,
      0,
    );
  }
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI) / 3;
    build.box(0.025, 0.78, 0.025, brass, Math.cos(turn) * 0.42, sill + 0.03, Math.sin(turn) * 0.42);
  }
  for (const y of [0.02, 0.8])
    build.add(new THREE.CylinderGeometry(0.46, 0.46, 0.04, 24), brass, 0, sill + y, 0);
}

/**
 * The small house over the stairs, with a door to the gallery, and the chimney on its roof.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseStairHead(build) {
  const { gallery } = LIGHT_TOWER;
  const { x0, x1, z0, z1, eaves, door } = STAIR_HEAD;
  const { boards, sheet, red } = LIGHT_PAINT;
  const height = eaves - gallery + 0.08;
  const middle = (z0 + z1) / 2;
  for (const X of [x0, x1]) build.box(0.08, height, z1 - z0, boards, X, gallery - 0.1, middle);
  build.box(x1 - x0, height, 0.08, boards, (x0 + x1) / 2, gallery - 0.1, z0);
  const [a, b] = door;
  build.box(a - x0, height, 0.08, boards, (a + x0) / 2, gallery - 0.1, z1);
  build.box(x1 - b, height, 0.08, boards, (b + x1) / 2, gallery - 0.1, z1);
  build.box(b - a, 0.12, 0.08, boards, (a + b) / 2, eaves - 0.12, z1);
  // the door stands open, against the wall
  build.box(0.75, 1.78, 0.045, LIGHT_PAINT.trim, a - 0.1, gallery + 0.03, z1 + 0.32, 0, 1.15);
  const [o, rise] = [0.12, 0.35];
  build.face(
    sheet,
    [x0 - o, eaves + rise, z0 - o],
    [x1 + o, eaves, z0 - o],
    [x1 + o, eaves, z1 + o],
    [x0 - o, eaves + rise, z1 + o],
  );
  for (const [z, X] of [
    [z0, x0],
    [z1, x0],
  ])
    build.face(boards, [X, eaves - 0.05, z], [x1, eaves - 0.05, z], [X, eaves + rise - 0.03, z]);
  build.box(0.62, 0.85, 0.62, sheet, 1.95, eaves, 0.35);
  build.box(0.44, 0.95, 0.44, red, 1.95, eaves + 0.85, 0.35);
  build.box(0.6, 0.14, 0.6, sheet, 1.95, eaves + 1.8, 0.35);
}

/**
 * Raises the outside of the tower.
 *
 * @param {Object} build - builder from createBuilder
 */
export function raiseLightTower(build) {
  raiseTowerSkin(build);
  railGallery(build);
  raiseLantern(build);
  raiseStairHead(build);
  // the mast by the stair head, with its button
  const { x, gallery } = LIGHT_TOWER;
  const { trim } = LIGHT_PAINT;
  build.add(new THREE.CylinderGeometry(0.035, 0.06, 6.2, 10), trim, x + 0.02, gallery + 3.1, 1.55);
  build.add(new THREE.SphereGeometry(0.09, 10, 8), trim, x + 0.02, gallery + 6.25, 1.55);
}
