/**
 * @file Borre church: walls, roofs, doors and obstacles.
 */
import { addPorchDetails, addStainedGlass, addTimberFraming } from './church-details.js';
import { addRidgeTurret, addSpire } from './ridge-turret.js';
import { vec3 } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/**
 * Drawn colours for plaster and roof tiles. The surface itself comes from photographs.
 */
function churchTextures() {
  const plaster = canvasTexture(256, 256, (x, w) => {
    x.fillStyle = '#ebe9e0';
    x.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = `rgba(${random() < 0.5 ? '120,115,100' : '255,255,250'},${random() * 0.035})`;
      x.beginPath();
      x.arc(random() * w, random() * w, randomBetween(2, 14), 0, 7);
      x.fill();
    }
  });
  plaster.wrapS = plaster.wrapT = 1000;
  plaster.repeat.set(0.15, 0.15);
  const brick = canvasTexture(256, 256, (x, w) => {
    x.fillStyle = '#a8573c';
    x.fillRect(0, 0, w, w);
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 16; i++) {
        x.fillStyle = `hsl(${randomBetween(9, 19)},${randomBetween(38, 52)}%,${randomBetween(36, 50)}%)`;
        x.globalAlpha = 0.35;
        x.fillRect(i * 16 - 8, j * 16 - 8, 32, 32);
      }
  });
  brick.wrapS = brick.wrapT = 1000;
  brick.repeat.set(0.28, 0.28);
  return { plaster, brick };
}

/**
 * The church: measured in today's surface model, looks from Wilse and the colour picture.
 *
 * @param {THREE.Texture} churchGlassMap - picture of the stained glass
 */
export function buildChurch(churchGlassMap) {
  const kx0 = 84.5,
    ky0 = -5.6,
    t = (8.5 * Math.PI) / 180,
    z = groundHeight(82, -16) - 0.1,
    cos = Math.cos(t),
    sin = Math.sin(t),
    g = new THREE.Group();
  g.position.set(kx0, z, -ky0);
  g.rotation.y = t;
  scene.add(g);
  const { plaster, brick } = churchTextures();
  const wallMat = standardMaterial({ map: plaster, side: 2, kind: 5 }),
    tm = standardMaterial({ map: brick, side: 2, kind: 3, roughness: 0.8 }),
    beamMat = paint('#4b3b31');
  const addPart = (geometry, mat) => {
    const o = new THREE.Mesh(geometry, mat);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  const addSection = (x0, x1, b0, b1, eaves, ridge, o = 0.5) => {
    const by = (b0 + b1) / 2,
      w = (b1 - b0) / 2,
      f = (...q) => {
        const positions = [],
          uvs = [];
        const n = vec3(...q[1])
          .sub(vec3(...q[0]))
          .cross(vec3(...q[2]).sub(vec3(...q[0])));
        for (let i = 1; i < q.length - 1; i++)
          for (const k of [0, i, i + 1]) {
            positions.push(...q[k]);
            const a = q[k];
            uvs.push(
              Math.abs(n.x) > Math.abs(n.z) + 0.01 && Math.abs(n.x) > Math.abs(n.y) ? a[2] : a[0],
              a[1],
            );
          }
        return buildGeometry(positions, uvs);
      },
      Q = (a, b, h) => [a, h, -b];
    for (const b of [b0, b1])
      addPart(f(Q(x0, b, -1.5), Q(x1, b, -1.5), Q(x1, b, eaves), Q(x0, b, eaves)), wallMat);
    for (const a of [x0, x1])
      addPart(f(Q(a, b0, -1.5), Q(a, b1, -1.5), Q(a, b1, eaves), Q(a, by, ridge), Q(a, b0, eaves)), wallMat);
    const slope = (ridge - eaves) / w;
    for (const e of [-1, 1]) {
      const positions = [],
        uvs = [],
        q = [
          [x0 - 0.35, by + e * (w + o), eaves - o * slope + 0.12],
          [x1 + 0.35, by + e * (w + o), eaves - o * slope + 0.12],
          [x1 + 0.35, by, ridge + 0.12],
          [x0 - 0.35, by, ridge + 0.12],
        ],
        len = Math.hypot(w + o, ridge - eaves + o * slope);
      [0, 1, 2, 0, 2, 3].forEach((i) => {
        positions.push(q[i][0], q[i][2], -q[i][1]);
        uvs.push(q[i][0], i < 2 ? 0 : len);
      });
      addPart(buildGeometry(positions, uvs), tm);
    }
  };
  // roofs measured in the national surface model; windows, doors and turret from the photo taken from the south in 1950
  addSection(-9.5, 10.2, -7, 7, 7.2, 13.8, 0.8);
  addSection(10.2, 20.4, -5, 4.2, 5.2, 10.4, 0.55);
  addSection(20.4, 27, -4, 2.6, 2.8, 6.3);
  addSection(-15.9, -9.5, -3.7, 4.1, 4.2, 8.2);
  addTimberFraming(addPart, beamMat);
  const block = (x, y, b, sx, sy, sz, mat) => {
      const o = addPart(new THREE.BoxGeometry(sx, sy, sz), mat);
      o.position.set(x, y, -b);
      return o;
    },
    wood = paint('#3b2b24'),
    mk = paint('#1b1d20');
  block(24.2, 6.5, -1, 0.6, 1.5, 0.6, paint('#cfcac0'));
  block(-9.62, 9.4, 1.6, 0.08, 0.9, 0.9, mk);
  block(27.08, 4.1, -0.5, 0.08, 1.1, 0.8, paint('#77695a'));
  addStainedGlass(churchGlassMap, addPart, wood, block);
  addPorchDetails(addPart, wallMat, mk, block);
  // doors: chancel, sacristy and porch
  block(11.9, 0.65, -5.03, 0.95, 1.7, 0.1, paint('#a9a59a'));
  block(11.9, 0.6, -5.07, 0.75, 1.55, 0.08, wood);
  block(23, 0.95, -4.04, 1.2, 2.1, 0.1, wood);
  block(23, 2.05, -4.12, 1.45, 0.14, 0.3, wood);
  block(23, 1.25, -4.11, 0.62, 0.8, 0.04, mk);
  const dx = -15.93;
  {
    const d = addPart(new THREE.BoxGeometry(0.14, 2.5, 1.5), wood);
    d.position.set(dx, 1.25, -0.2);
    const bu = addPart(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 20, 1, false, 0, Math.PI), wood);
    bu.rotation.set(0, 0, Math.PI / 2);
    bu.position.set(dx, 2.5, -0.2);
  }
  // the ridge turret sits in the middle of the nave; the spire goes from square to octagon
  const tx = 0.5;
  addRidgeTurret(tx, addPart, block);
  addSpire(addPart, tx, block);
  const H = (a0, a1, b, b0 = 0) => {
    const a = (a0 + a1) / 2;
    obstacles.push([kx0 + cos * a - sin * b0, ky0 + sin * a + cos * b0, t, (a1 - a0) / 2 + 0.4, b + 0.4]);
  };
  H(-9.5, 10.2, 7);
  H(10.2, 20.4, 4.6, -0.4);
  H(20.4, 27, 3.3, -0.7);
  H(-15.9, -9.5, 3.9, 0.2);
}
