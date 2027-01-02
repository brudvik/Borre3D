/**
 * @file Flags in the wind.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { addMesh, buildGeometry } from '../core/meshes.js';
import { weather } from '../weather/conditions.js';
import { windAt } from '../weather/gusts.js';
import { FLAG_GRID, moveCloth, restingCloth, shapeFlag } from './flag-motion.js';

/** Flags farther away than this stand still, in metres. */
const FLAG_SIGHT = 900;

/** A ship that moves faster than this has been put in another place, in metres per second. */
const FASTEST_SHIP = 25;

/** All the flags. Their cloth is recalculated every frame. */
const flags = [];

/** The cloth of the flags, made the first time it is needed. */
let flagCloth = null;

/**
 * The length of an everyday flag: a third of the height of its pole, in the sizes the flag makers sell. This gives
 * the same as the table in the booklet of the Norwegian reserve officers (NROF): 2.5 m for 8 m, and 3.5 m for 10 m.
 *
 * @param {number} poleHeight - height of the pole in metres
 */
function flagLength(poleHeight) {
  return Math.round((poleHeight / 3) * 2) / 2;
}

/** The Norwegian flag, 22 by 16 parts. */
export function flagMaterial() {
  flagCloth ||= standardMaterial({
    side: 2,
    map: canvasTexture(220, 160, (c) => {
      c.fillStyle = '#a92a30';
      c.fillRect(0, 0, 220, 160);
      c.fillStyle = '#f2f0ea';
      c.fillRect(60, 0, 40, 160);
      c.fillRect(0, 60, 220, 40);
      c.fillStyle = '#22355f';
      c.fillRect(70, 0, 20, 160);
      c.fillRect(0, 70, 220, 20);
    }),
  });
  return flagCloth;
}

/**
 * Makes the cloth of a flag, which shapeFlag bends.
 *
 * @param {number} length - of the flag in metres
 * @param {THREE.Material} material - the cloth
 */
function sewFlag(length, material) {
  const [along, down] = FLAG_GRID;
  const [uvs, indices] = [[], []];
  for (let i = 0; i <= along; i++)
    for (let j = 0; j <= down; j++) {
      uvs.push(i / along, 1 - j / down);
      if (i && j) {
        const [a, b] = [(i - 1) * (down + 1) + j, i * (down + 1) + j];
        indices.push(a - 1, a, b, a - 1, b, b - 1);
      }
    }
  const geometry = buildGeometry(new Float32Array((along + 1) * (down + 1) * 3), uvs, indices);
  const mesh = addMesh(geometry, material);
  mesh.frustumCulled = false;
  const points = geometry.attributes.position;
  /** Bends the cloth, which is tied at a place and points a way in radians. */
  const bend = (cloth, [x, y, z], heading) => {
    const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
    shapeFlag(length, cloth, (n, out, up, aside) =>
      points.setXYZ(n, x + cos * (out + 0.08) - sin * aside, z + up, -(y + sin * (out + 0.08) + cos * aside)),
    );
    points.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  return { mesh, bend };
}

/**
 * Hoists a flag, and stores how its cloth moves.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} z - height above sea level in metres
 * @param {number} poleHeight - height of the pole in metres
 * @param {THREE.Material} [material] - another flag than the Norwegian
 */
export function addFlag(x, y, z, poleHeight, material = flagMaterial()) {
  const { bend } = sewFlag(flagLength(poleHeight), material);
  const cloth = restingCloth(windAt(weather.wind, 0, x, y), x * 0.7);
  bend(cloth, [x, y, z], cloth.heading);
  flags.push({
    place: () => [x, y],
    wave: (time, dt) => {
      moveCloth(cloth, windAt(weather.wind, time, x, y), dt);
      bend(cloth, [x, y, z], cloth.heading);
    },
  });
}

/**
 * Hoists a flag on a ship. The wind that the ship makes herself works on it too, so under way it streams aft.
 *
 * @param {THREE.Group} ship - what the flag follows
 * @param {number[]} at - where the top of the flag is tied, in the metres of the ship: along, across and up
 * @param {number} length - of the flag in metres
 */
export function addShipFlag(ship, at, length) {
  const { mesh, bend } = sewFlag(length, flagMaterial());
  ship.add(mesh);
  const cloth = restingCloth(windAt(weather.wind, 0, 0, 0), 0);
  bend(cloth, at, cloth.heading);
  let before = null;
  flags.push({
    place: () => [ship.position.x, -ship.position.z],
    wave: (time, dt) => {
      const { x, z } = ship.position;
      const { speed, heading } = windAt(weather.wind, time, x, -z);
      let [east, north] = before && dt ? [(x - before[0]) / dt, (before[1] - z) / dt] : [0, 0];
      if (Math.hypot(east, north) > FASTEST_SHIP) [east, north] = [0, 0];
      before = [x, z];
      const [along, across] = [speed * Math.cos(heading) - east, speed * Math.sin(heading) - north];
      moveCloth(cloth, { speed: Math.hypot(along, across), heading: Math.atan2(across, along) }, dt);
      bend(cloth, at, cloth.heading - ship.rotation.y);
    },
  });
}

/**
 * Moves the flags near a point.
 *
 * @param {number} time - time in seconds
 * @param {number} dt - seconds since the last picture
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function waveFlags(time, dt, x, y) {
  for (const { place, wave } of flags) {
    const [east, north] = place();
    if (Math.hypot(east - x, north - y) < FLAG_SIGHT) wave(time, dt);
  }
}
