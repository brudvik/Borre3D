/**
 * @file Stones for the walls and the gate pillars in Borreparken: rounded field stones and squared blocks.
 */
import { createBuilder } from '../core/builder.js';
import { paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { parkDummy, parkTint } from './park-helpers.js';
import { STONE } from '../shading/masonry.js';

/** Metres between the middles of the groups that are drawn, or left out, together. */
const STONE_GROUP = 50;

/** Random numbers for the stones, so that they do not disturb the rest of the village. */
const stoneRandom = createRandom(1932);

/** How round each kind of stone is: 0 is a box and 1 is a ball. */
const STONE_ROUNDNESS = { field: 0.62, block: 0.2, boulder: 0.85 };

/** The mortar and small stones between the large ones. */
export const mortar = paint('#5d5a53', { kind: 4 });

/**
 * Random number between two values, from the generator of the stones.
 *
 * @param {number} a - lowest value
 * @param {number} b - highest value
 */
export function stoneBetween(a, b) {
  return a + (b - a) * stoneRandom();
}

/**
 * An uneven stone, one metre in every direction.
 *
 * @param {string} kind - field, block or boulder
 */
function stoneShape(kind) {
  const sides = { field: 3, block: 2, boulder: 5 }[kind],
    // without shared corners every facet gets one direction, which the stone surface in the shader needs
    geometry = new THREE.BoxGeometry(1, 1, 1, sides, sides, sides).toNonIndexed(),
    position = geometry.attributes.position,
    rough = kind == 'block' ? 0.05 : 0.09,
    point = new THREE.Vector3(),
    ball = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    ball.copy(point).normalize().multiplyScalar(0.56);
    // the same place always gives the same bump, so that the sides stay together
    const bump = Math.sin(point.x * 9.1 + point.y * 5.3) + Math.sin(point.y * 8.7 - point.z * 7.9);
    point.lerp(ball, STONE_ROUNDNESS[kind]).multiplyScalar(1 + rough * bump * 0.7);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Sets the colour of one stone: grey granite, some of it dark and some of it reddish. */
function tintStone() {
  const kind = stoneRandom();
  if (kind < 0.1) return parkTint.setHSL(0.08, 0.13, stoneBetween(0.2, 0.28));
  if (kind < 0.38) return parkTint.setHSL(0.13, 0.12, stoneBetween(0.09, 0.15));
  return parkTint.setHSL(stoneBetween(0.1, 0.18), 0.15, stoneBetween(0.17, 0.33));
}

/**
 * Draws many stones. They are drawn in groups, so that those behind the visitor cost nothing.
 *
 * @param {number[][]} stones - middle (x, y, height), length, height, thickness, direction and lean of every stone
 * @param {string} kind - field, block or boulder
 */
export function layStones(stones, kind) {
  const shape = stoneShape(kind),
    material = standardMaterial({ color: '#ffffff', kind: STONE.granite }),
    groups = new Map();
  for (const stone of stones) {
    const key = Math.round(stone[0] / STONE_GROUP) + ',' + Math.round(stone[1] / STONE_GROUP);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(stone);
  }
  for (const group of groups.values()) {
    const geometry = shape.clone(),
      instances = new THREE.InstancedMesh(geometry, material, group.length),
      box = new THREE.Box3();
    group.forEach(([x, y, z, length, height, thickness, direction, lean = 0.08], i) => {
      parkDummy.position.set(x, z, -y);
      parkDummy.rotation.set(stoneBetween(-lean, lean), direction, stoneBetween(-lean, lean));
      parkDummy.scale.set(length, height, thickness);
      parkDummy.updateMatrix();
      instances.setMatrixAt(i, parkDummy.matrix);
      instances.setColorAt(i, tintStone());
      box.expandByPoint(parkDummy.position);
    });
    parkDummy.scale.set(1, 1, 1);
    geometry.boundingSphere = box.expandByScalar(1.5).getBoundingSphere(new THREE.Sphere());
    instances.castShadow = instances.receiveShadow = true;
    scene.add(instances);
  }
}

/**
 * A pillar of squared blocks with a boulder on top.
 *
 * @param {Object} pillar - place and measurements
 * @param {number} pillar.x - metres east of the origin
 * @param {number} pillar.y - metres north of the origin
 * @param {number} pillar.z - height of the ground
 * @param {number} pillar.angle - direction of the wall in radians
 * @param {number} pillar.length - metres along the wall
 * @param {number} pillar.thickness - metres across the wall
 * @param {number} pillar.height - metres up to the boulder
 * @param {number[]} boulder - length, height and thickness of the boulder
 */
export function buildPillar({ x, y, z, angle, length, thickness, height }, boulder) {
  const blocks = [],
    // the largest blocks lie at the bottom
    courses = [0.34, 0.31, 0.25, 0.18].map((share) => share * height),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    build = createBuilder(x, y, z, angle);
  build.box(length - 0.16, height + 0.3, thickness - 0.16, mortar, 0, -0.35, 0);
  build.finish();
  let bottom = -0.05;
  for (const tall of courses) {
    for (const side of [-1, 1])
      for (let at = 0; at < length - 0.05;) {
        let long = stoneBetween(0.3, 0.78);
        if (length - at - long < 0.3) long = length - at;
        const along = at + long / 2 - length / 2,
          across = (side * thickness) / 4;
        blocks.push([
          x + cos * along + sin * across,
          y + sin * along - cos * across,
          z + bottom + tall / 2 + stoneBetween(-0.02, 0.02),
          long * 1.03,
          tall * stoneBetween(1, 1.14),
          thickness / 2 + stoneBetween(-0.02, 0.05),
          angle,
          0.05,
        ]);
        at += long;
      }
    bottom += tall;
  }
  layStones(blocks, 'block');
  const [long, tallest, thick] = boulder;
  layStones([[x, y, z + height + tallest * 0.36, long, tallest, thick, angle + 0.3, 0.1]], 'boulder');
}
