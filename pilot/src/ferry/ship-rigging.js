/**
 * @file The funnels, masts and lifeboats of the ferry, and the winches and the name at both ends.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { flagMaterial } from '../landmarks/flags.js';
import { HULL_PAINT } from './ship-hull.js';
import { BULWARK, DECKS, FUNNELS, HULL_HALF, LIFEBOATS, halfBeamAt } from './ship-plan.js';

/**
 * One funnel: long and narrow, with round corners, and a little shorter at the top.
 *
 * @param {number} high - metres
 */
function shapeFunnel(high) {
  const [long, wide] = FUNNELS.half;
  const [round, soft] = [0.62, 0.22];
  const shape = new THREE.Shape();
  const [a, b] = [long - round - soft, wide - round - soft];
  shape.absarc(a, b, round, 0, Math.PI / 2, false);
  shape.absarc(-a, b, round, Math.PI / 2, Math.PI, false);
  shape.absarc(-a, -b, round, Math.PI, Math.PI * 1.5, false);
  shape.absarc(a, -b, round, Math.PI * 1.5, Math.PI * 2, false);
  const bevel = { bevelThickness: soft, bevelSize: soft, bevelSegments: 3 };
  const pipe = new THREE.ExtrudeGeometry(shape, { depth: high - soft, curveSegments: 6, ...bevel });
  pipe.rotateX(-Math.PI / 2);
  const { position } = pipe.attributes;
  for (let i = 0; i < position.count; i++) {
    const up = Math.max(0, position.getY(i) / high);
    position.setX(i, position.getX(i) * (1 - 0.13 * up));
    position.setZ(i, position.getZ(i) * (1 - 0.06 * up));
  }
  return pipe;
}

/**
 * The black funnels, with the letter of A/S Alpha on the outside, and the radar.
 *
 * @param {Object} build - from createBuilder
 * @param {number} count - 1 or 2
 */
export function addFunnels(build, count) {
  const letter = standardMaterial({
    transparent: true,
    alphaTest: 0.4,
    map: canvasTexture(128, 128, (c) => {
      c.fillStyle = '#f2efe6';
      c.font = '700 118px Georgia,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('A', 64, 70);
    }),
  });
  const high = 5.4;
  const { pair, single, half } = FUNNELS;
  for (const [X, Z] of count == 2 ? pair : single) {
    build.add(shapeFunnel(high), HULL_PAINT.black, X, DECKS.upper, Z);
    for (const side of Z ? [Math.sign(Z)] : [-1, 1])
      build.add(
        new THREE.PlaneGeometry(1.7, 1.7),
        letter,
        X,
        DECKS.upper + 3.7,
        Z + side * (half[1] * 0.96 + 0.05),
        side * -0.012,
        side < 0 ? Math.PI : 0,
      );
  }
  const [X, Z] = (count == 2 ? pair : single)[0];
  const top = DECKS.upper + high;
  build.add(new THREE.CylinderGeometry(0.05, 0.08, 2, 10), HULL_PAINT.white, X, top + 1, Z);
  for (const e of [-1, 1]) build.box(0.05, 1.1, 0.05, HULL_PAINT.white, X, top - 0.05, Z + e * 0.3, e * -0.5);
  build.box(0.24, 0.2, 0.24, HULL_PAINT.white, X, top + 2, Z);
  build.box(0.12, 0.2, 1.5, HULL_PAINT.white, X, top + 2.2, Z, 0, 0.6);
}

/**
 * A thin rope between two points.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, Y and Z
 * @param {number[]} to - X, Y and Z
 */
function addStay(build, from, to) {
  const [dx, dy, dz] = [0, 1, 2].map((i) => to[i] - from[i]);
  const long = Math.hypot(dx, dy, dz);
  const rope = new THREE.CylinderGeometry(0.018, 0.018, long, 4);
  const up = new THREE.Vector3(0, 1, 0);
  const turn = new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(dx, dy, dz).normalize());
  rope.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
  build.add(rope, HULL_PAINT.deck, from[0] + dx / 2, from[1] + dy / 2, from[2] + dz / 2);
}

/**
 * Two white masts with stays, and the flag.
 *
 * @param {Object} build - from createBuilder
 */
export function addMasts(build) {
  for (const [X, top] of [
    [14.6, 26],
    [-17, 24],
  ]) {
    build.add(
      new THREE.CylinderGeometry(0.08, 0.2, top - DECKS.upper, 10),
      HULL_PAINT.white,
      X,
      (top + DECKS.upper) / 2,
      0,
    );
    build.box(0.1, 0.1, 2.6, HULL_PAINT.white, X, top - 3.4, 0);
    build.box(0.3, 0.3, 0.3, HULL_PAINT.white, X + 0.2, top - 2.4, 0);
    for (const side of [-1, 1]) {
      addStay(build, [X, top - 1, 0], [X - 3, DECKS.upper + 0.1, side * 6.3]);
      addStay(build, [X, top - 1, 0], [X + 2.4, DECKS.upper + 0.1, side * 6.3]);
    }
  }
  addStay(build, [14.6, 25.5, 0], [-17, 23.5, 0]);
  addStay(build, [14.6, 25.5, 0], [31, BULWARK, 0]);
  addStay(build, [-17, 23.5, 0], [-31, BULWARK, 0]);
  const X = -HULL_HALF.length + 0.5;
  build.add(new THREE.CylinderGeometry(0.035, 0.05, 4.2, 8), HULL_PAINT.white, X, BULWARK + 2, 0);
  const cloth = new THREE.PlaneGeometry(2.2, 1.6, 12, 1).translate(1.1, 0, 0);
  const { position } = cloth.attributes;
  for (let i = 0; i < position.count; i++)
    position.setZ(i, Math.sin(position.getX(i) * 3.4) * 0.12 * position.getX(i));
  cloth.computeVertexNormals();
  build.add(cloth, flagMaterial(), X, BULWARK + 3.2, 0, 0, 0.35);
}

/**
 * The lifeboats under their covers, hanging in davits.
 *
 * @param {Object} build - from createBuilder
 */
export function addLifeboats(build) {
  const { along, across, half } = LIFEBOATS;
  const canvas = paint('#d9d4c3', { side: 2 });
  for (const end of [-1, 1])
    for (const side of [-1, 1]) {
      const [X, Y, Z] = [end * along, DECKS.passengers + 1.75, side * across];
      const hull = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
      build.add(hull.scale(half[0], 0.95, half[1]), HULL_PAINT.white, X, Y, Z);
      const cover = new THREE.SphereGeometry(1, 20, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      build.add(cover.scale(half[0] + 0.03, 0.42, half[1] + 0.03), canvas, X, Y, Z);
      for (const e of [-1, 1]) {
        build.box(0.14, 2.9, 0.14, HULL_PAINT.white, X + e * 2.1, DECKS.passengers, Z - side * 1.05);
        build.box(0.14, 0.14, 1.3, HULL_PAINT.white, X + e * 2.1, DECKS.passengers + 2.8, Z - side * 0.45);
        build.box(0.2, 0.75, 1, HULL_PAINT.white, X + e * 1.5, DECKS.passengers, Z);
      }
    }
}

/**
 * Paints the name on the bow, so that it follows the bend of the side.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} letters - with the name
 * @param {number} end - 1 at the end with the bridge, and -1 at the other
 * @param {number} side - 1 to the right and -1 to the left
 */
function paintName(build, letters, end, side) {
  const [from, wide, low, high] = [26.75, 2.9, 7.48, 8.02];
  const columns = 14;
  const name = new THREE.PlaneGeometry(1, 1, columns, 1);
  const { position, uv } = name.attributes;
  // seen from outside, the text runs towards the bridge on the right side and away from it on the left
  const isForward = side > 0;
  for (let i = 0; i < position.count; i++) {
    const across = isForward ? uv.getX(i) : 1 - uv.getX(i);
    const along = end > 0 ? from + wide * across : -from - wide * (1 - across);
    const height = low + (high - low) * uv.getY(i);
    position.setXYZ(i, along, height, side * (halfBeamAt(along, height) + 0.035));
  }
  name.computeVertexNormals();
  build.add(name, letters, 0, 0, 0);
}

/**
 * Winches, bollards and the name at both ends.
 *
 * @param {Object} build - from createBuilder
 * @param {string} name - name of the ship
 */
export function addEndThings(build, name) {
  const rusty = paint('#8c3f2a', { roughness: 0.7 });
  const letters = standardMaterial({
    transparent: true,
    alphaTest: 0.4,
    roughness: 0.5,
    map: canvasTexture(512, 96, (c) => {
      c.fillStyle = '#f2efe6';
      c.font = '700 84px Arial,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(name, 256, 52, 500);
    }),
  });
  const Y = DECKS.passengers;
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      build.box(1.5, 1.1, 1.2, rusty, end * 28.4, Y, side * 1.5);
      build.add(
        new THREE.CylinderGeometry(0.32, 0.32, 1.1, 14),
        rusty,
        end * 28.4,
        Y + 0.75,
        side * 2.45,
        Math.PI / 2,
      );
      for (const e of [0, 0.6])
        build.add(
          new THREE.CylinderGeometry(0.13, 0.15, 0.6, 10),
          HULL_PAINT.black,
          end * (26 + e),
          Y + 0.3,
          side * 3.6,
        );
      paintName(build, letters, end, side);
    }
  }
}
