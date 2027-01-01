/**
 * @file The altar of Horten church with its tall frame, the painting after Tidemand, and the rail where people kneel.
 */
import { flatWall, tube, turned } from '../../church/rooms/church-shapes.js';
import { indoorPicture } from '../../core/indoor-light.js';
import { canvasTexture } from '../../core/materials.js';
import { pointedOutline, ringOf, tapered } from '../gothic-walls.js';
import { CHOIR } from './navy-church-plan.js';
import { CHOIR_ROOM } from './navy-church-hall.js';
import { CHURCH_ROOMS } from './navy-church-furniture.js';

/**
 * The altarpiece: the baptism of Jesus in the river, painted after Tidemand. It is drawn in broad strokes.
 */
function baptismPicture() {
  return canvasTexture(320, 560, (c, w, h = 560) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#e9d9a2');
    sky.addColorStop(0.28, '#b9b492');
    sky.addColorStop(0.55, '#76806f');
    sky.addColorStop(1, '#3a4a4a');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // light from above, with the dove
    c.fillStyle = 'rgba(255,246,205,.35)';
    for (let i = -3; i <= 3; i++) {
      c.beginPath();
      c.moveTo(w / 2, 50);
      c.lineTo(w / 2 + i * 46 - 12, 330);
      c.lineTo(w / 2 + i * 46 + 12, 330);
      c.fill();
    }
    c.fillStyle = '#f7f3e4';
    c.beginPath();
    c.ellipse(w / 2, 62, 7, 14, 0, 0, 7);
    c.ellipse(w / 2 - 16, 56, 17, 5, 0.35, 0, 7);
    c.ellipse(w / 2 + 16, 56, 17, 5, -0.35, 0, 7);
    c.fill();
    // hills and the bank of the river
    c.fillStyle = '#5b6450';
    c.beginPath();
    c.moveTo(0, 300);
    c.quadraticCurveTo(80, 255, 170, 300);
    c.quadraticCurveTo(250, 330, w, 285);
    c.lineTo(w, 420);
    c.lineTo(0, 420);
    c.fill();
    c.fillStyle = '#4c6a6c';
    c.fillRect(0, 405, w, h - 405);
    c.strokeStyle = 'rgba(205,220,210,.35)';
    for (let i = 0; i < 26; i++) {
      c.beginPath();
      c.moveTo((i * 67) % w, 415 + i * 5.4);
      c.lineTo(((i * 67) % w) + 46, 416 + i * 5.4);
      c.stroke();
    }
    const figure = (x, foot, tall, cloth, folds, lean) => {
      c.fillStyle = cloth;
      c.beginPath();
      c.moveTo(x - 30, foot);
      c.quadraticCurveTo(x - 34, foot - tall * 0.5, x - 20 + lean, foot - tall * 0.8);
      c.quadraticCurveTo(x + lean, foot - tall * 0.9, x + 22 + lean, foot - tall * 0.78);
      c.quadraticCurveTo(x + 34, foot - tall * 0.5, x + 30, foot);
      c.fill();
      c.strokeStyle = folds;
      c.lineWidth = 2.5;
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(x + i * 7 + lean, foot - tall * 0.72);
        c.quadraticCurveTo(x + i * 13, foot - tall * 0.4, x + i * 12, foot - 4);
        c.stroke();
      }
      c.fillStyle = '#c99d78';
      c.beginPath();
      c.ellipse(x + lean * 1.25, foot - tall * 0.93, 11, 15, lean * 0.02, 0, 7);
      c.fill();
      c.fillStyle = '#4b2f1e';
      c.beginPath();
      c.ellipse(x + lean * 1.25, foot - tall * 0.965, 13, 11, 0, 0, 7);
      c.fill();
    };
    figure(120, 455, 200, '#e8e2d2', '#b9b19c', 4);
    figure(214, 440, 245, '#8a5b3a', '#5d3b25', -12);
    // the arm of John over the head of Jesus
    c.strokeStyle = '#c99d78';
    c.lineWidth = 11;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(196, 262);
    c.quadraticCurveTo(168, 226, 134, 244);
    c.stroke();
  });
}

/**
 * The altar with its table, its tall frame and the painting, and the rail in front.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function furnishNavyChoir(house, paints) {
  const build = house.inner;
  const { floor } = CHOIR_ROOM;
  const Z = CHOIR.middle;
  const X = 20.1;
  build.box(2.3, 0.15, 3.6, paints.stone, X + 0.1, floor, Z);
  const white = house.paint('#eeebe2', { roughness: 0.9 });
  build.box(0.95, 0.98, 2.1, paints.grey, X, floor + 0.15, Z);
  build.box(1.02, 0.04, 2.24, white, X, floor + 1.13, Z);
  build.box(0.02, 0.34, 2.24, white, X - 0.51, floor + 0.8, Z);
  for (const e of [-1, 1]) {
    const stick = turned(
      [
        [0.11, 0],
        [0.1, 0.03],
        [0.03, 0.07],
        [0.035, 0.2],
        [0.02, 0.24],
        [0.05, 0.42],
        [0.05, 0.44],
      ],
      10,
    );
    build.add(stick, paints.gold, X + 0.05, floor + 1.17, Z + e * 0.75);
    build.box(0.035, 0.4, 0.035, white, X + 0.05, floor + 1.6, Z + e * 0.75);
  }
  // the frame: a gable between two pinnacles
  const at = X + 0.75;
  const low = floor + 1.2;
  const opening = pointedOutline(Z, 0.85, [low + 0.35, low + 2.5, low + 3.9], 10);
  const gable = [
    [Z - 1.15, low],
    [Z + 1.15, low],
    [Z + 1.15, low + 3.3],
    [Z, low + 5.3],
    [Z - 1.15, low + 3.3],
  ];
  const put = (geometry, material) => build.add(geometry, material, 0, 0, 0);
  put(flatWall('g', at, gable, [opening]), paints.grey);
  const picture = flatWall('g', at + 0.06, opening);
  const { position, uv } = picture.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + (position.getZ(i) - Z) / 1.72, (position.getY(i) - low - 0.35) / 3.55);
  const painting = indoorPicture(CHURCH_ROOMS, baptismPicture());
  painting.side = THREE.DoubleSide;
  put(picture, painting);
  const rim = opening.slice(2).map(([z, y]) => [at - 0.03, y, z]);
  const peak = Math.floor(rim.length / 2);
  for (const part of [rim.slice(0, peak + 1), rim.slice(peak)]) put(tube(part, 0.05, 6, 12), paints.gold);
  for (const e of [-1, 1]) {
    build.box(0.06, 2.2, 0.08, paints.gold, at - 0.03, low + 0.33, Z + e * 0.87);
    const z = Z + e * 1.28;
    build.box(0.34, 3.9, 0.34, paints.pale, at, low - 0.4, z);
    const ring = ringOf(at, z, 0.27, 4, Math.PI / 4);
    put(
      tapered(
        ring,
        low + 3.5,
        ring.map(() => [at, z]),
        low + 5,
      ),
      paints.gold,
    );
    const slope = Math.atan2(2, 1.15);
    build.box(0.16, 0.1, 2.31, paints.gold, at - 0.02, low + 4.26, Z + e * 0.575, e * slope);
  }
  build.box(0.3, 0.3, 2.9, paints.grey, at, low - 0.35, Z);
  build.box(0.06, 0.66, 0.06, paints.gold, at, low + 5.2, Z);
  build.box(0.06, 0.06, 0.36, paints.gold, at, low + 5.6, Z);
  house.block(X + 0.3, Z, 0.95, 1.5, 0.5, 2.3);
  // the rail where people kneel
  const rail = [
    [X + 0.4, Z - 2.9],
    [X - 1.1, Z - 2.7],
    [X - 1.9, Z - 1.5],
    [X - 2.05, Z],
    [X - 1.9, Z + 1.5],
    [X - 1.1, Z + 2.7],
    [X + 0.4, Z + 2.9],
  ];
  put(
    tube(
      rail.map(([x, z]) => [x, floor + 0.82, z]),
      0.05,
      6,
      40,
    ),
    paints.dark,
  );
  put(
    tube(
      rail.map(([x, z]) => [X + (x - X) * 1.16, floor + 0.12, Z + (z - Z) * 1.1]),
      0.13,
      8,
      40,
    ),
    house.paint('#6d2a28', { roughness: 0.95 }),
  );
  const line = new THREE.CatmullRomCurve3(rail.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  for (let i = 0; i <= 26; i++) {
    const { x, z } = line.getPointAt(i / 26);
    build.box(0.045, 0.8, 0.045, paints.pale, x, floor, z);
    build.box(0.07, 0.05, 0.07, paints.gold, x, floor + 0.42, z);
  }
}
