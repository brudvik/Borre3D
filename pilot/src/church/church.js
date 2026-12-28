/**
 * @file Borre church: walls, roofs, doors and obstacles.
 */
import { addChurchChimneys, addPorchDetails, addRoughPlaster, addStainedGlass } from './church-details.js';
import { addPorchFront, addRoofBoards, addTimberFraming } from './church-gables.js';
import { CHANCEL, CHURCH_WINDOWS, PORCH_ROOM, churchPlace, paneOutline } from './rooms/church-plan.js';
import { OUTER_DOOR } from './rooms/church-porch.js';
import { archOutline, flatWall, rectangle } from './rooms/church-shapes.js';
import { addRidgeTurret, addSpire } from './ridge-turret.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';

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
  const brick = canvasTexture(512, 512, (x, w) => {
    x.fillStyle = '#86503e';
    x.fillRect(0, 0, w, w);
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 16; i++) {
        x.fillStyle = `hsl(${randomBetween(9, 19)},${randomBetween(26, 38)}%,${randomBetween(32, 43)}%)`;
        x.globalAlpha = 0.35;
        x.fillRect(i * 32 - 16, j * 32 - 16, 64, 64);
      }
    // tiles that have been changed or gone dark lie in patches down the slope, as in the photo from 1959
    for (let i = 0; i < 260; i++) {
      const [u, v, shade] = [23.17, 57.31, 91.73].map((k) => Math.abs(Math.sin(i * k + k) * 4375.5) % 1);
      x.globalAlpha = 0.18 + shade * 0.3;
      x.fillStyle = shade < 0.75 ? '#4e3a34' : '#a8745f';
      x.fillRect(Math.floor(u * 40) * 13, Math.floor(v * 32) * 16, 13 * (1 + (i % 3)), 16 * (1 + (i % 5)));
    }
  });
  brick.wrapS = brick.wrapT = 1000;
  brick.repeat.set(0.1, 0.1);
  return { plaster, brick };
}

/**
 * The church: measured in today's surface model, looks from Wilse and the colour picture.
 *
 * @param {THREE.Texture} churchGlassMap - picture of the stained glass
 */
export function buildChurch(churchGlassMap) {
  const [kx0, ky0, z, t] = churchPlace(),
    cos = Math.cos(t),
    sin = Math.sin(t),
    g = new THREE.Group();
  g.position.set(kx0, z, -ky0);
  g.rotation.y = t;
  scene.add(g);
  const { plaster, brick } = churchTextures();
  const wallMat = standardMaterial({ map: plaster, side: 2, kind: 5 }),
    tm = standardMaterial({ map: brick, side: 2, kind: 3, roughness: 0.8 });
  const addPart = (geometry, mat) => {
    const o = new THREE.Mesh(geometry, mat);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  /** One part of the church, from x0 to x1 and from b0 to b1. Holes are listed by the wall they are in. */
  const addSection = (x0, x1, b0, b1, eaves, ridge, o = 0.5, holes = {}) => {
    const by = (b0 + b1) / 2,
      w = (b1 - b0) / 2;
    for (const [side, b] of [
      ['south', b0],
      ['north', b1],
    ])
      addPart(flatWall('l', -b, rectangle(x0, x1, -1.5, eaves), holes[side]), wallMat);
    const gable = [
      [-b1, -1.5],
      [-b0, -1.5],
      [-b0, eaves],
      [-by, ridge],
      [-b1, eaves],
    ];
    for (const [side, a] of [
      ['west', x0],
      ['east', x1],
    ])
      if (holes[side] != 'none') addPart(flatWall('g', a, gable, holes[side]), wallMat);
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
    addRoofBoards(addPart, [x0, x1], [by, w, eaves, ridge, o]);
  };
  // roofs measured in the national surface model; windows, doors and turret from the photo taken from the south in 1950
  const panes = CHURCH_WINDOWS.map((window) => paneOutline(window)),
    { north, south, floor, ceiling } = CHANCEL,
    { half, spring, top, Z } = OUTER_DOOR;
  addSection(-9.5, 10.2, -7, 7, 7.2, 13.8, 0.8, {
    south: panes.slice(0, 2),
    west: [rectangle(PORCH_ROOM.north - 0.05, PORCH_ROOM.south + 0.05, -0.2, PORCH_ROOM.ceiling + 0.05)],
    east: [rectangle(north - 0.05, south + 0.05, floor - 0.2, ceiling + 0.35)],
  });
  addSection(10.2, 20.4, -5, 4.2, 5.2, 10.4, 0.55, { south: panes.slice(2), west: 'none' });
  addSection(20.4, 27, -4, 2.6, 2.8, 6.3);
  addSection(-15.9, -9.5, -3.7, 4.1, 4.2, 8.2, 0.5, {
    west: [archOutline(Z, half, PORCH_ROOM.floor, spring, top)],
    east: 'none',
  });
  addTimberFraming(addPart);
  addRoughPlaster(addPart);
  const block = (x, y, b, sx, sy, sz, mat) => {
      const o = addPart(new THREE.BoxGeometry(sx, sy, sz), mat);
      o.position.set(x, y, -b);
      return o;
    },
    wood = paint('#3b2b24'),
    mk = paint('#1b1d20');
  addChurchChimneys(block);
  // the hatch in the west gable, between the two middle posts
  block(-9.6, 8.95, 0, 0.1, 1.25, 1.24, wood);
  block(-9.64, 8.95, 0, 0.06, 1.05, 1.04, mk);
  addPorchFront(addPart, block, OUTER_DOOR);
  addStainedGlass(churchGlassMap, addPart, wood, block);
  addPorchDetails(addPart, wallMat, mk, block);
  // doors: chancel and sacristy. The door of the porch belongs to the rooms inside
  block(11.9, 0.65, -5.03, 0.95, 1.7, 0.1, paint('#a9a59a'));
  block(11.9, 0.6, -5.07, 0.75, 1.55, 0.08, wood);
  block(23, 0.95, -4.04, 1.2, 2.1, 0.1, wood);
  block(23, 2.05, -4.12, 1.45, 0.14, 0.3, wood);
  block(23, 1.25, -4.11, 0.62, 0.8, 0.04, mk);
  // the ridge turret sits in the middle of the nave; the spire goes from square to octagon
  const tx = 0.5;
  addRidgeTurret(tx, addPart, block);
  addSpire(addPart, tx, block);
  const H = (a0, a1, b, b0 = 0) => {
    const a = (a0 + a1) / 2;
    obstacles.push([kx0 + cos * a - sin * b0, ky0 + sin * a + cos * b0, t, (a1 - a0) / 2 + 0.4, b + 0.4]);
  };
  H(20.4, 27, 3.3, -0.7);
}
