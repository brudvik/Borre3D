/**
 * @file The fountain on Torget by Carl E. Paulsen, unveiled on 5 December 1954: a bear cub that plays with a ball on a
 * pillar, and a child on each side of it, in a round basin of granite.
 *
 * It follows postcards from the 1960s in Nasjonalbiblioteket. The place and the width of the basin are measured in the
 * aerial photo of 18 May 1964.
 */
import { paint, standardMaterial } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';
import { startHouse } from './drawn-house.js';

/** Light granite in the basin and the steps around it. */
const FOUNTAIN_BASIN_STONE = paint('#a8a297', { kind: STONE.granite });

/** Dark, polished stone in the pillar. */
const FOUNTAIN_DARK_STONE = paint('#3a3633', { roughness: 0.35 });

/** Wet bronze. */
const FOUNTAIN_WET_BRONZE = paint('#33342c', { metalness: 0.5, roughness: 0.4 });

/** Water in the basin. */
const FOUNTAIN_BASIN_WATER = paint('#5f7f7c', { roughness: 0.06, envMapIntensity: 1.1 });

/** Water in the air. */
const FOUNTAIN_SPRAY = standardMaterial({
  color: '#eef5f6',
  transparent: true,
  opacity: 0.38,
  roughness: 0.2,
  depthWrite: false,
});

/** Height of the pillar and half its width, in metres. */
const FOUNTAIN_COLUMN = { high: 2.35, half: 0.42 };

/** A round body of bronze, stretched in three directions. */
const castLump = (build, [X, Y, Z], [wide, high, deep]) =>
  build.add(new THREE.SphereGeometry(1, 16, 12).scale(wide, high, deep), FOUNTAIN_WET_BRONZE, X, Y, Z);

/**
 * An arm or a leg between two points.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, Y and Z
 * @param {number[]} to - X, Y and Z
 * @param {number} thick - radius in metres
 */
function limb(build, from, to, thick) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const shape = new THREE.CylinderGeometry(thick * 0.8, thick, a.distanceTo(b), 10);
  const turn = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    b.clone().sub(a).normalize(),
  );
  const middle = a.add(b).multiplyScalar(0.5);
  build.add(
    shape.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn)),
    FOUNTAIN_WET_BRONZE,
    middle.x,
    middle.y,
    middle.z,
  );
}

/**
 * The bear cub sits and holds the ball over its head.
 * @param {Object} build - from createBuilder
 * @param {number} foot - height of the top of the column
 */
function castBear(build, foot) {
  castLump(build, [0, foot + 0.3, 0], [0.29, 0.33, 0.27]);
  castLump(build, [0, foot + 0.62, 0.08], [0.2, 0.18, 0.2]);
  castLump(build, [0, foot + 0.58, 0.28], [0.08, 0.07, 0.09]);
  for (const side of [-1, 1]) {
    castLump(build, [side * 0.17, foot + 0.76, 0.04], [0.06, 0.07, 0.04]);
    castLump(build, [side * 0.24, foot + 0.12, 0.2], [0.11, 0.12, 0.19]);
    limb(build, [side * 0.22, foot + 0.45, 0.05], [side * 0.27, foot + 0.86, -0.02], 0.085);
  }
  castLump(build, [0, foot + 1.05, -0.04], [0.27, 0.27, 0.27]);
}

/**
 * One of the children, sitting with its back to the pillar.
 *
 * @param {Object} build - from createBuilder
 * @param {number} turn - which side of the pillar, in quarters of a turn
 */
function castChild(build, turn) {
  const [cos, sin] = [Math.cos((turn * Math.PI) / 2), Math.sin((turn * Math.PI) / 2)];
  const at = ([a, Y, out]) => [
    cos * a + sin * (FOUNTAIN_COLUMN.half + out),
    Y,
    -sin * a + cos * (FOUNTAIN_COLUMN.half + out),
  ];
  build.box(0.5, 0.35, 0.5, FOUNTAIN_DARK_STONE, ...at([0, 0.45, 0.2]), 0, (turn * Math.PI) / 2, 0);
  castLump(build, at([0, 1.02, 0.2]), [0.15, 0.22, 0.15]);
  castLump(build, at([0, 1.34, 0.22]), [0.13, 0.14, 0.13]);
  for (const side of [-1, 1]) {
    limb(build, at([side * 0.09, 0.86, 0.25]), at([side * 0.15, 0.9, 0.52]), 0.07);
    limb(build, at([side * 0.15, 0.9, 0.52]), at([side * 0.13, 0.66, 0.6]), 0.055);
    limb(build, at([side * 0.14, 1.14, 0.2]), at([side * 0.27, side > 0 ? 1.4 : 0.92, 0.36]), 0.045);
  }
  // a thin jet that falls into the basin
  for (let i = 0; i < 7; i++) {
    const [a, b] = [i / 7, (i + 1) / 7].map((u) => at([0, 0.85 + 0.75 * u - 1.05 * u * u, 0.62 + 1.35 * u]));
    const middle = a.map((value, k) => (value + b[k]) / 2);
    build.add(new THREE.SphereGeometry(0.03, 6, 4), FOUNTAIN_SPRAY, ...middle);
    build.add(new THREE.SphereGeometry(0.022, 6, 4), FOUNTAIN_SPRAY, ...b);
  }
}

/**
 * Builds the fountain.
 */
export function buildFountain() {
  const { build, length, deep } = startHouse('HORTEN-063');
  const radius = length / 2;
  const ring = (top, bottom, high, Y, sides, mat) =>
    build.add(new THREE.CylinderGeometry(top, bottom, high, sides), mat, 0, Y, 0, 0, Math.PI / 8);
  // an octagon of slabs with one step
  ring(radius + 2, radius + 2, deep + 0.12, 0.12 - (deep + 0.12) / 2, 8, FOUNTAIN_BASIN_STONE);
  ring(radius + 0.12, radius + 0.18, 0.2, 0.2, 48, FOUNTAIN_BASIN_STONE);
  const wall = [
    [radius - 0.38, 0.3],
    [radius, 0.3],
    [radius + 0.03, 0.72],
    [radius + 0.1, 0.76],
    [radius + 0.1, 0.86],
    [radius + 0.02, 0.94],
    [radius - 0.34, 0.94],
    [radius - 0.42, 0.86],
    [radius - 0.38, 0.3],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  build.add(new THREE.LatheGeometry(wall, 56), FOUNTAIN_BASIN_STONE, 0, 0, 0);
  build.add(new THREE.CircleGeometry(radius - 0.36, 48), FOUNTAIN_BASIN_WATER, 0, 0.74, 0, -Math.PI / 2);
  build.box(
    FOUNTAIN_COLUMN.half * 2,
    FOUNTAIN_COLUMN.high,
    FOUNTAIN_COLUMN.half * 2,
    FOUNTAIN_DARK_STONE,
    0,
    0.2,
    0,
  );
  castBear(build, FOUNTAIN_COLUMN.high + 0.2);
  for (const turn of [0, 1, 2, 3]) castChild(build, turn);
  const top = FOUNTAIN_COLUMN.high + 1.52;
  for (let i = 0; i < 9; i++) {
    const turn = (i * Math.PI * 2) / 9;
    const reach = 0.12 + (i % 3) * 0.07;
    build.add(
      new THREE.ConeGeometry(0.045, 0.75 - reach, 6),
      FOUNTAIN_SPRAY,
      Math.cos(turn) * reach,
      top + 0.4 - reach / 2,
      Math.sin(turn) * reach,
    );
  }
  build.obstruct(0, 0, radius + 0.1, radius * 0.45);
  build.obstruct(0, 0, radius * 0.45, radius + 0.1);
  build.obstruct(0, 0, radius * 0.78, radius * 0.78);
}
