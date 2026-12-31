/**
 * @file The two tennis courts in Lystlunden, HORTEN-339: the lines, the nets, the high fence and the bench between the
 * courts. The hut beside them is drawn from its file.
 *
 * The courts, the nets and the fence are measured in the aerial photo of 18 May 1964, and seen on oblique photos from
 * 1965 and 1970. The colour is from the last one.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { drawChalk } from '../outdoors/ground-lines.js';
import { sharedTile } from '../houses/house-types.js';
import { wireNetting } from '../outdoors/wire-netting.js';

/** The corner in the west in metres, the direction of the side towards the avenue, and the length of both sides. */
const COURTS = { corner: [1934.3, 4153.5], angle: 0.4415, long: 35.6, deep: 35.4 };

/** Middle of each net, in metres along the side towards the avenue, and in from it. */
const NETS = [
  [9.4, 17.5],
  [28.4, 16.8],
];

/** Half the length and the width of a court, half the width for two players, and from the net to the service line. */
const COURT = { half: 11.885, wide: 5.485, single: 4.115, service: 6.4 };

/** Height of the fence, metres between its posts, and where the gate is on the side with the hut. */
const COURT_FENCE = { high: 3.3, spacing: 2.95, gate: [10.6, 13.4] };

/**
 * From metres along the side towards the avenue, and in from it, to metres east and north.
 *
 * @param {number} along - metres
 * @param {number} into - metres
 */
function courtPoint(along, into) {
  const { corner, angle } = COURTS;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [corner[0] + along * cos + into * sin, corner[1] + along * sin - into * cos];
}

/**
 * The white lines of a court.
 *
 * @param {number[]} middle - from NETS
 */
function drawCourt([along, into]) {
  const { half, wide, single, service } = COURT;
  const line = (...points) => drawChalk([points.map(([a, b]) => courtPoint(along + a, into + b)), 0.06]);
  line([-wide, -half], [wide, -half], [wide, half], [-wide, half], [-wide, -half]);
  for (const side of [-1, 1]) {
    line([side * single, -half], [side * single, half]);
    line([-single, side * service], [single, side * service]);
  }
  line([0, -service], [0, service]);
}

/** Tarred cord, tied in squares of four centimetres. */
function cordNetting() {
  const map = canvasTexture(128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.fillStyle = 'rgba(38,40,38,.95)';
    for (let i = 0; i < 8; i++) {
      c.fillRect(i * 16, 0, 2.6, 128);
      c.fillRect(0, i * 16, 128, 2.6);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const material = standardMaterial({ map, side: 2, transparent: true, depthWrite: false });
  material.userData.noShadow = 1;
  return material;
}

/**
 * An upright sheet of netting, whose picture covers so many metres.
 *
 * @param {number} long - metres
 * @param {number} high - metres
 * @param {number} metres - size of the picture
 */
function netSheet(long, high, metres) {
  const sheet = new THREE.PlaneGeometry(long, high);
  const { uv } = sheet.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * long) / metres, (uv.getY(i) * high) / metres);
  return sheet;
}

/**
 * A net with a white band on top, between two posts.
 *
 * @param {number[]} middle - from NETS
 * @param {THREE.Material} cord - from cordNetting
 */
function hangCourtNet([along, into], cord) {
  const [x, y] = courtPoint(along, into);
  const build = createBuilder(x, y, groundHeight(x, y), COURTS.angle, sharedTile(x, y));
  const half = COURT.wide + 0.9;
  build.add(netSheet(half * 2, 0.88, 0.32), cord, 0, 0.47, 0);
  build.box(half * 2, 0.07, 0.03, whitePaint, 0, 0.88, 0);
  build.box(0.05, 0.9, 0.035, whitePaint, 0, 0.02, 0);
  for (const X of [-half, half])
    build.add(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 10), paint('#4d5a4c'), X, 0.4, 0);
  obstacles.push([x, y, COURTS.angle, half, 0.15]);
}

/** The red surface, laid in squares that follow the ground. */
function layClay() {
  const { long, deep } = COURTS;
  const count = 16;
  const sheet = new THREE.PlaneGeometry(1, 1, count, count);
  const { position } = sheet.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y] = courtPoint((position.getX(i) + 0.5) * long, (0.5 - position.getY(i)) * deep);
    position.setXYZ(i, x, groundHeight(x, y) + 0.025, -y);
  }
  sheet.computeVertexNormals();
  const clay = paint('#96593f', { kind: 4, side: 2 });
  createBuilder(0, 0, 0, 0, sharedTile(...COURTS.corner)).add(sheet, clay, 0, 0, 0);
}

/** The fence of netting on posts, all around the courts. */
function fenceCourts() {
  const { long, deep, angle } = COURTS;
  const { high, spacing, gate } = COURT_FENCE;
  const netting = wireNetting();
  const post = paint('#5f665f', { metalness: 0.3, roughness: 0.6 });
  const sides = [
    [[0, 0], [long, 0], 0],
    [[long, 0], [long, deep], -Math.PI / 2],
    [[0, deep], [gate[0], deep], 0],
    [[gate[1], deep], [long, deep], 0],
    [[0, 0], [0, deep], -Math.PI / 2],
  ];
  for (const [[a, b], [c, d], turn] of sides) {
    const length = Math.hypot(c - a, d - b);
    const count = Math.round(length / spacing);
    for (let k = 0; k <= count; k++) {
      const [x, y] = courtPoint(a + ((c - a) * k) / count, b + ((d - b) * k) / count);
      const build = createBuilder(x, y, groundHeight(x, y), angle + turn, sharedTile(x, y));
      build.box(0.06, high + 0.5, 0.06, post, 0, -0.4, 0);
      if (k == count) continue;
      const piece = length / count;
      build.add(netSheet(piece, high, 1), netting, piece / 2, high / 2 + 0.05, 0);
      build.box(piece, 0.035, 0.035, post, piece / 2, high, 0);
    }
    const [x, y] = courtPoint((a + c) / 2, (b + d) / 2);
    obstacles.push([x, y, angle + turn, length / 2, 0.2]);
  }
}

/**
 * Builds the courts.
 */
export function buildTennisCourts() {
  layClay();
  const cord = cordNetting();
  for (const middle of NETS) {
    drawCourt(middle);
    hangCourtNet(middle, cord);
  }
  fenceCourts();
  // the bench between the courts, with a back on both sides
  const [x, y] = courtPoint(18.6, 17.2);
  const build = createBuilder(x, y, groundHeight(x, y), COURTS.angle - Math.PI / 2, sharedTile(x, y));
  const wood = paint('#6b6152', { kind: 1 });
  for (const Z of [-0.24, 0.24]) build.box(1.9, 0.05, 0.38, wood, 0, 0.42, Z);
  for (const up of [0.62, 0.82]) build.box(1.9, 0.12, 0.04, wood, 0, up, 0);
  for (const X of [-0.8, 0.8]) build.box(0.07, 0.95, 0.5, wood, X, 0, 0);
  build.obstruct(0, 0, 1, 0.45);
}
