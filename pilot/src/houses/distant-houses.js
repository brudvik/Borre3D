/**
 * @file Farms and houses out in the landscape.
 */
import { SCENE } from '../core/helpers.js';
import { addMesh, buildGeometry } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Farms and houses out in the landscape: the footprints are on today's map and show a roof and a
 * shadow in the aerial photo of 1964. Heights, colours and windows are assumed.
 */
export function buildDistantHouses() {
  const positions = [],
    colours = [],
    tint = new THREE.Color(),
    addPolygon = (c, ...q) => {
      tint.set(c).convertSRGBToLinear();
      for (let i = 1; i < q.length - 1; i++)
        for (const k of [0, i, i + 1]) {
          positions.push(...q[k]);
          colours.push(tint.r, tint.g, tint.b);
        }
    };
  for (const [x, y, angle, length, width, brightness] of SCENE.farHouses || []) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      area = length * width,
      h = [...String(x * 7 + y)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) | 0, 3) >>> 0,
      isBarn = area > 190,
      isOutbuilding = area < 62,
      eaves = isBarn ? 4.8 : isOutbuilding ? 2.4 : h % 3 ? 3.4 : 5.2,
      ridge = eaves + (width / 2) * (isBarn ? 0.85 : 0.72),
      W = (a, b) => [x + cos * a - sin * b, y + sin * a + cos * b];
    const z =
        Math.max(
          ...[
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ].map(([a, b]) => groundHeight(...W((a * length) / 2, (b * width) / 2))),
        ) + 0.25,
      p = (a, b, q) => {
        const [X, Y] = W(a, b);
        return [X, z + q, -Y];
      };
    const wallColour =
        isBarn || (isOutbuilding && h % 2)
          ? ['#5f302c', '#66332f', '#5f4034'][h % 3]
          : ['#cfcdc4', '#cbc8bc', '#c9b98c', '#d2d0c8', '#c6c1ae', '#66332f', '#cfcdc4'][h % 7],
      roofColour =
        brightness > 150
          ? ['#8d8b84', '#7d5042'][h % 2]
          : brightness > 115
            ? ['#7d5042', '#6d534a'][h % 2]
            : '#6b6762',
      o = 0.4,
      slope = (ridge - eaves) / (width / 2);
    for (const e of [-1, 1]) {
      addPolygon(
        wallColour,
        p(-length / 2, (e * width) / 2, -1.6),
        p(length / 2, (e * width) / 2, -1.6),
        p(length / 2, (e * width) / 2, eaves),
        p(-length / 2, (e * width) / 2, eaves),
      );
      addPolygon(
        wallColour,
        p((e * length) / 2, -width / 2, -1.6),
        p((e * length) / 2, width / 2, -1.6),
        p((e * length) / 2, width / 2, eaves),
        p((e * length) / 2, 0, ridge),
        p((e * length) / 2, -width / 2, eaves),
      );
      addPolygon(
        roofColour,
        p(-length / 2 - o, e * (width / 2 + o), eaves - o * slope + 0.1),
        p(length / 2 + o, e * (width / 2 + o), eaves - o * slope + 0.1),
        p(length / 2 + o, 0, ridge + 0.1),
        p(-length / 2 - o, 0, ridge + 0.1),
      );
      const n = Math.max(2, Math.round(length / (isBarn ? 6 : 3.2)));
      for (const Y of eaves > 5 && !isBarn ? [1, 3.7] : [1])
        for (let i = 0; i < n; i++) {
          const u = -length / 2 + ((i + 0.5) * length) / n,
            w = isBarn ? 0.4 : 0.55,
            d = e * (width / 2 + 0.05);
          addPolygon(
            isBarn ? '#d8d3c4' : '#2f363b',
            p(u - w, d, Y),
            p(u + w, d, Y),
            p(u + w, d, Y + (isBarn ? 0.9 : 1.2)),
            p(u - w, d, Y + (isBarn ? 0.9 : 1.2)),
          );
        }
      if (!isOutbuilding && !isBarn)
        for (const u of [-width / 4, width / 4]) {
          const d = e * (length / 2 + 0.05);
          addPolygon('#2f363b', p(d, u - 0.5, 1), p(d, u + 0.5, 1), p(d, u + 0.5, 2.2), p(d, u - 0.5, 2.2));
        }
    }
    if (!isBarn && !isOutbuilding) {
      for (const [a, b] of [
        [0.3, 0.3],
        [0.3, -0.3],
        [-0.3, -0.3],
        [-0.3, 0.3],
      ].map((q, i, l) => [q, l[(i + 1) % 4]]))
        addPolygon(
          '#6e463b',
          p(length * 0.12 + a[0], a[1], ridge - 0.4),
          p(length * 0.12 + b[0], b[1], ridge - 0.4),
          p(length * 0.12 + b[0], b[1], ridge + 0.9),
          p(length * 0.12 + a[0], a[1], ridge + 0.9),
        );
    }
  }
  if (!positions.length) return;
  const g = buildGeometry(
    positions,
    positions.slice(0, (positions.length / 3) * 2).map(() => 0),
  );
  g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.92,
    envMapIntensity: 0.35,
  });
  addMesh(g, patchMaterial(m, {}), false, false).frustumCulled = false;
}
