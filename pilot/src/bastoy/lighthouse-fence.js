/**
 * @file The high fence with barbed wire around the lighthouse on Bastøy, which kept the pupils of the school out.
 * Store norske leksikon tells of it, and the posts are seen in the oldest photo. Its line is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addMesh, mergeGeometries, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** The fence, from the gap where the path to the boathouse goes through, and around the station. */
const LIGHT_FENCE = {
  line: [
    [4477, 163],
    [4490, 160.5],
    [4500, 155],
    [4506.5, 148],
    [4508.6, 141],
    [4508, 133],
    [4502, 126.5],
    [4490, 122.5],
    [4474, 122.5],
    [4460, 125],
    [4451, 132],
    [4450.5, 146],
    [4456, 156],
    [4465, 162.5],
    [4473.2, 163.5],
  ],
  ...{ high: 1.95, spacing: 3 },
};

/** Netting of wire, one metre in each direction. */
function wireNetting() {
  const map = canvasTexture(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(120,124,120,.95)';
    c.lineWidth = 2.4;
    const cell = 256 / 14;
    c.beginPath();
    for (let i = -14; i <= 28; i++)
      for (const e of [-1, 1]) {
        c.moveTo(i * cell, 0);
        c.lineTo(i * cell + e * 256, 256);
      }
    c.stroke();
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return standardMaterial({ map, side: 2, transparent: true, depthWrite: false, roughness: 0.8 });
}

/**
 * The fence of netting on posts of iron that lean outwards at the top, with three barbed wires.
 */
export function fenceLighthouse() {
  const { line, high, spacing } = LIGHT_FENCE;
  const build = createBuilder(0, 0, 0, 0);
  const post = paint('#6b706c', { metalness: 0.35, roughness: 0.6 });
  const wire = paint('#7b7f7b', { metalness: 0.4, roughness: 0.6 });
  const [lean, rise] = [0.3, 0.32];
  const panels = [];
  let walked = 0;
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    const long = Math.hypot(bx - ax, by - ay);
    const count = Math.max(1, Math.round(long / spacing));
    const angle = Math.atan2(by - ay, bx - ax);
    // the line goes around with the sea on its left, then the wood
    const out = [-Math.sin(angle), Math.cos(angle)];
    obstacles.push([(ax + bx) / 2, (ay + by) / 2, angle, long / 2, 0.22]);
    const at = (t) => {
      const [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
      return [x, y, groundHeight(x, y)];
    };
    for (let k = 0; k < count; k++) {
      const [p, q] = [at(k / count), at((k + 1) / count)];
      const piece = long / count;
      build.box(0.055, high + 0.4, 0.055, post, p[0], p[2] - 0.4, -p[1], 0, angle);
      const tip = (s, share) => [
        s[0] + out[0] * lean * share,
        s[2] + high + rise * share,
        -(s[1] + out[1] * lean * share),
      ];
      strand(build, post, [p[0], p[2] + high - 0.03, -p[1]], tip(p, 1), 0.04);
      const g = new THREE.PlaneGeometry(1, 1);
      const { position, uv } = g.attributes;
      for (let n = 0; n < 4; n++) {
        const [s, up] = [position.getX(n) < 0 ? p : q, position.getY(n) > 0 ? high : 0.03];
        uv.setXY(n, walked + (position.getX(n) < 0 ? 0 : piece), up);
        position.setXYZ(n, s[0], s[2] + up, -s[1]);
      }
      g.computeVertexNormals();
      panels.push(g.toNonIndexed());
      for (const share of [0.3, 0.65, 1]) strand(build, wire, tip(p, share), tip(q, share), 0.011);
      walked += piece;
    }
  }
  build.finish();
  // netting has no shadow of its own
  addMesh(mergeGeometries(panels), wireNetting(), false);
}

/**
 * A thin straight bar between two points.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - material
 * @param {number[]} a - one end
 * @param {number[]} b - the other end
 * @param {number} thick - thickness in metres
 */
function strand(build, material, a, b, thick) {
  const way = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const bar = new THREE.BoxGeometry(thick, thick, way.length());
  bar.lookAt(way.clone().normalize());
  build.add(bar, material, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
