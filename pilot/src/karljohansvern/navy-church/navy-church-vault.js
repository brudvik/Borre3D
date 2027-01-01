/**
 * @file The vault over the choir of Horten church. It is of masonry with ribs that meet in the shape of stars.
 */
import { tube } from '../../church/rooms/church-shapes.js';
import { buildGeometry } from '../../core/meshes.js';
import { CHOIR } from './navy-church-plan.js';
import { CHOIR_ROOM } from './navy-church-hall.js';

/**
 * The vault over the choir: thin ribs from the corners to a knob in the middle of each part, with masonry between them.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} paints - from hallPaints
 */
export function buildRibVault(build, paints) {
  const { west, half, spring, top } = CHOIR_ROOM;
  const Z = CHOIR.middle;
  const parts = [
    {
      corners: [
        [west, Z - half],
        [16.35, Z - half],
        [16.35, Z + half],
        [west, Z + half],
      ],
      middle: [(west + 16.35) / 2, Z],
    },
    {
      corners: [
        [16.35, Z - half],
        [19.4, Z - half],
        [21.85, Z - 1.65],
        [21.85, Z + 1.65],
        [19.4, Z + half],
        [16.35, Z + half],
      ],
      middle: [18.6, Z],
    },
  ];
  const rise = (t) => spring + (top - spring) * Math.sin((t * Math.PI) / 2);
  for (const { corners, middle } of parts) {
    const at = (corner, t) => corner.map((value, k) => value + (middle[k] - value) * t);
    corners.forEach((corner, i) => {
      const next = corners[(i + 1) % corners.length];
      const wide = Math.hypot(next[0] - corner[0], next[1] - corner[1]);
      const lift = Math.min(2.7, wide * 0.72);
      const point = (s, t) => {
        const [a, b] = [at(corner, t), at(next, t)];
        const y = rise(t) + lift * Math.sin(Math.PI * s) * (1 - t) * (1 - t * 0.4);
        return [a[0] + (b[0] - a[0]) * s, Math.min(y, top + 0.1), a[1] + (b[1] - a[1]) * s];
      };
      const [across, along] = [8, 7];
      const positions = [];
      const uvs = [];
      for (let p = 0; p < across; p++)
        for (let q = 0; q < along; q++)
          for (const [dp, dq] of [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 0],
            [1, 1],
            [0, 1],
          ]) {
            const place = point((p + dp) / across, (q + dq) / along);
            positions.push(...place);
            uvs.push(place[0], place[2]);
          }
      build.add(buildGeometry(positions, uvs), paints.plaster, 0, 0, 0);
      const rib = Array.from({ length: 8 }, (_, k) => point(0, k / 7)).map(([x, y, z]) => [x, y - 0.04, z]);
      build.add(tube(rib, 0.085, 6, 12), paints.brick, 0, 0, 0);
      const ridge = Array.from({ length: 6 }, (_, k) => point(0.5, 0.08 + (k / 5) * 0.92));
      build.add(
        tube(
          ridge.map(([x, y, z]) => [x, y - 0.03, z]),
          0.055,
          6,
          10,
        ),
        paints.brick,
        0,
        0,
        0,
      );
      build.add(
        new THREE.CylinderGeometry(0.07, 0.07, spring - 0.83, 8),
        paints.brick,
        corner[0],
        (spring + 0.83) / 2,
        corner[1],
      );
    });
    build.add(new THREE.CylinderGeometry(0.28, 0.2, 0.16, 12), paints.gold, middle[0], top - 0.08, middle[1]);
  }
}
