/**
 * @file Flags in the wind.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { addMesh, buildGeometry } from '../core/meshes.js';

/**
 * Flags in the wind: the cloth is recalculated every frame. The wind blows from the west-northwest and
 * comes in gusts.
 */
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
function flagMaterial() {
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
 */
export function addFlag(x, y, z, poleHeight) {
  const N = 22,
    M = 6,
    L = flagLength(poleHeight),
    H = (L * 16) / 22,
    n = (N + 1) * (M + 1),
    p = new Float32Array(n * 3),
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
    o = addMesh(g, flagMaterial()),
    at = g.attributes.position;
  o.frustumCulled = false;
  const pose = (t) => {
    const v = 0.62 + 0.24 * Math.sin(t * 0.37 + x * 0.02) + 0.14 * Math.sin(t * 0.91 + 1.3 + x * 0.03),
      A = -0.45 + 0.16 * Math.sin(t * 0.23) + 0.07 * Math.sin(t * 0.8 + phase),
      cos = Math.cos(A),
      sin = Math.sin(A),
      slack = 0.95 * Math.pow(1 - v, 1.4);
    for (let j = 0; j <= M; j++) {
      let r = 0,
        drop = 0;
      for (let i = 0; i <= N; i++) {
        const q = i / N,
          w = j / M;
        if (i) {
          const pitch = slack * (0.55 + 0.75 * q) + 0.05 * Math.sin(q * 9 - t * 5 + phase);
          r += (L / N) * Math.cos(pitch) * 0.975;
          drop += (L / N) * Math.sin(pitch);
        }
        const amplitude = (0.05 + 0.2 * v) * Math.pow(q, 0.75),
          b =
            amplitude * Math.sin(q * 7.6 - t * (3.6 + 3 * v) + w * 0.9 + phase) +
            amplitude * 0.4 * Math.sin(q * 14.5 - t * (6.5 + 4 * v) - w * 1.7 + phase * 2);
        at.setXYZ(
          i * (M + 1) + j,
          x + cos * (r + 0.08) - sin * b,
          z - w * H - drop + 0.03 * Math.sin(q * 6 - t * 5) * q,
          -(y + sin * (r + 0.08) + cos * b),
        );
      }
    }
    at.needsUpdate = true;
    g.computeVertexNormals();
  };
  pose(phase);
  flags.push({ x, y, pose });
}

/**
 * Moves the flags near a point.
 *
 * @param {number} time - time in seconds
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function waveFlags(time, x, y) {
  for (const f of flags) if (Math.hypot(f.x - x, f.y - y) < 900) f.pose(time + f.x * 0.05);
}
