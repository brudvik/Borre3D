/**
 * @file Flags in the wind.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { addMesh, buildGeometry } from '../core/meshes.js';
import { weather } from '../weather/conditions.js';
import { advanceWaves, FLAG_GRID, flagLift, shapeFlag } from './flag-motion.js';

/** All the flags. Their cloth is recalculated every frame. The wind blows from the west-northwest. */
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
 * Hoists a flag, and stores how its cloth moves.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} z - height above sea level in metres
 * @param {number} poleHeight - height of the pole in metres
 * @param {THREE.Material} [cloth] - another flag than the Norwegian
 */
export function addFlag(x, y, z, poleHeight, cloth = flagMaterial()) {
  const [N, M] = FLAG_GRID,
    L = flagLength(poleHeight),
    p = new Float32Array((N + 1) * (M + 1) * 3),
    uvs = [],
    indices = [],
    phase = x * 0.7;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= M; j++) {
      uvs.push(i / N, 1 - j / M);
      if (i && j) {
        const a = (i - 1) * (M + 1) + j,
          b = i * (M + 1) + j;
        indices.push(a - 1, a, b, a - 1, b, b - 1);
      }
    }
  const g = buildGeometry(p, uvs, indices),
    o = addMesh(g, cloth),
    at = g.attributes.position;
  o.frustumCulled = false;
  let way = phase;
  const pose = (time, wind, dt) => {
    const lift = flagLift(wind, time, phase),
      angle = -0.45 + 0.12 * Math.sin(time * 0.17 + phase),
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    way = advanceWaves(way, lift, dt);
    shapeFlag(L, lift, way, (n, out, up, aside) =>
      at.setXYZ(n, x + cos * (out + 0.08) - sin * aside, z + up, -(y + sin * (out + 0.08) + cos * aside)),
    );
    at.needsUpdate = true;
    g.computeVertexNormals();
  };
  pose(0, weather.wind, 0);
  flags.push({ x, y, pose });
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
  for (const f of flags) if (Math.hypot(f.x - x, f.y - y) < 900) f.pose(time, weather.wind, dt);
}
