/**
 * @file The memorial to the fallen.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addMesh, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/**
 * The memorial to the fallen (unveiled 17 May 1948): outline and motif from a photo of 2015, height
 * 2.5 m from Borreminne 2022.
 */
export function buildWarMemorial() {
  const x = 36.2,
    y = -75.5,
    z = groundHeight(x, y) - 0.12,
    k = 2.62 / 790,
    pk = [
      [597, 893],
      [586, 780],
      [598, 640],
      [580, 565],
      [582, 430],
      [574, 330],
      [612, 270],
      [624, 200],
      [655, 125],
      [695, 103],
      [725, 150],
      [800, 235],
      [864, 320],
      [883, 400],
      [878, 560],
      [888, 680],
      [892, 893],
    ].map((q) => [(q[0] - 742) * k, (893 - q[1]) * k]),
    sh = new THREE.Shape(pk.map((q) => new THREE.Vector2(...q)));
  const map = canvasTexture(600, 1000, (c, w, h) => {
    c.fillStyle = '#a9a496';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = [
        'rgba(70,66,58,.13)',
        'rgba(235,230,215,.16)',
        'rgba(120,104,84,.12)',
        'rgba(150,150,140,.2)',
      ][i % 4];
      c.fillRect(random() * w, random() * h, randomBetween(1, 5), randomBetween(1, 4));
    }
    for (let i = 0; i < 16; i++) {
      c.fillStyle = `rgba(${random() < 0.5 ? '86,84,70' : '190,186,168'},.05)`;
      c.beginPath();
      c.ellipse(random() * w, random() * h, randomBetween(20, 90), randomBetween(14, 60), random() * 3, 0, 7);
      c.fill();
    }
    const u = (X, Y) => [(X - 742 + 200) * 1.5, (Y - 93) * 1.25],
      mv = (X, Y) => c.moveTo(...u(X, Y)),
      trim = (X, Y) => c.lineTo(...u(X, Y)),
      kv = (a, b2, X, Y) => c.quadraticCurveTo(...u(a, b2), ...u(X, Y));
    // the carved recess with the kneeling figure
    c.fillStyle = 'rgba(96,90,78,.30)';
    c.beginPath();
    mv(648, 470);
    kv(745, 440, 835, 515);
    kv(845, 585, 790, 612);
    kv(700, 618, 645, 585);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(50,46,38,.75)';
    c.lineWidth = 5;
    c.beginPath();
    mv(650, 470);
    kv(745, 438, 836, 515);
    kv(842, 560, 812, 600);
    c.stroke();
    for (const [f, d] of [
      ['rgba(48,44,36,.8)', 4],
      ['#bdb7a6', 0],
    ]) {
      c.strokeStyle = f;
      c.lineCap = c.lineJoin = 'round';
      c.lineWidth = 20;
      c.save();
      c.translate(d, d);
      c.beginPath();
      mv(650, 560);
      kv(690, 556, 716, 562);
      kv(700, 530, 712, 508);
      kv(752, 488, 788, 512);
      kv(800, 535, 793, 556);
      c.stroke();
      c.lineWidth = 13;
      c.beginPath();
      mv(770, 512);
      kv(768, 540, 782, 560);
      c.stroke();
      c.fillStyle = f;
      c.beginPath();
      c.ellipse(...u(797, 552), 13, 11, 0.4, 0, 7);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#24221c';
    c.textAlign = 'center';
    c.font = '600 40px Georgia,serif';
    c.fillText('FALT  FOR', ...u(738, 667), 190);
    c.fillText('FEDRELANDET', ...u(738, 700), 300);
    c.fillText('1940 · 1945', ...u(738, 733), 240);
  });
  const front = standardMaterial({ map: map }),
    side = paint('#96907f', { kind: STONE.granite }),
    geometry = new THREE.ExtrudeGeometry(sh, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
  {
    const p = geometry.attributes.position,
      u = geometry.attributes.uv;
    for (let i = 0; i < p.count; i++)
      u.setXY(i, ((p.getX(i) / k + 200) * 1.5) / 600, 1 - ((893 - p.getY(i) / k - 93) * 1.25) / 1000);
  }
  const rotY = -Math.PI / 2 - 0.55,
    o = addMesh(geometry, [front, side]);
  o.position.set(x, z, -y);
  o.rotation.y = rotY;
  obstacles.push([x, y, 0, 0.7, 0.7]); // the front faces the path from the crossroads
  // the slab with the names lies in the slope in front of the memorial
  const nx = Math.sin(rotY),
    ny = -Math.cos(rotY),
    hx = x + nx * 2.5,
    wallTop = y + ny * 2.5,
    h0 = groundHeight(hx, wallTop),
    dh =
      (groundHeight(hx + nx * 0.7, wallTop + ny * 0.7) - groundHeight(hx - nx * 0.7, wallTop - ny * 0.7)) /
      1.4,
    nk = canvasTexture(512, 384, (c, w, h) => {
      c.fillStyle = '#a59d8d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) {
        c.fillStyle = ['rgba(70,66,58,.2)', 'rgba(235,230,215,.22)', 'rgba(130,106,84,.2)'][i % 3];
        c.fillRect(random() * w, random() * h, randomBetween(1, 5), randomBetween(1, 4));
      }
      c.fillStyle = 'rgba(50,46,40,.72)';
      for (let i = 0; i < 15; i++) {
        const n = Math.floor(randomBetween(15, 24)),
          W = n * 13;
        for (let j = 0; j < n; j++)
          if (random() > 0.13)
            c.fillRect(w / 2 - W / 2 + j * 13, 30 + i * 22, randomBetween(5, 9), randomBetween(8, 12));
      }
    });
  const hl = new THREE.Group(),
    pl = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 1.3), [
      side,
      side,
      standardMaterial({ map: nk }),
      side,
      side,
      side,
    ]);
  pl.castShadow = pl.receiveShadow = true;
  pl.rotation.x = -Math.atan(dh) + 0.06;
  hl.add(pl);
  hl.position.set(hx, h0 + 0.1, -wallTop);
  hl.rotation.y = rotY;
  scene.add(hl);
}
