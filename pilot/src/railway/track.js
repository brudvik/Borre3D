/**
 * @file Ballast, rails, sleepers, platform and the level crossing.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { RAILWAY, sweepAlongTrack } from './alignment.js';

/**
 * Ballast coloured from the 1970 pictures, sleepers, and rails with a polished head.
 *
 * @param {number} trackLength - length of the track in metres
 */
export function layRails(trackLength) {
  const pk = canvasTexture(256, 256, (c, w) => {
    c.fillStyle = '#7b7167';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = ['#8f887e', '#645a50', '#a39c92', '#57493d', '#837567'][i % 5];
      c.beginPath();
      c.ellipse(random() * w, random() * w, randomBetween(2, 6), randomBetween(2, 5), random() * 3, 0, 7);
      c.fill();
    }
  });
  pk.wrapS = pk.wrapT = 1000;
  sweepAlongTrack(
    [
      [2.7, -0.55],
      [1.65, 0.13],
      [-1.65, 0.13],
      [-2.7, -0.55],
    ],
    0,
    trackLength,
    6,
    standardMaterial({ map: pk, side: 2, kind: 4 }),
    false,
  );
  const rustMat = paint('#6e4a35', { side: 2 }),
    railHeadMat = paint('#a9a7a3', { metalness: 0.7, roughness: 0.32, envMapIntensity: 1, side: 2 });
  for (const e of [-0.752, 0.752]) {
    sweepAlongTrack(
      [
        [e + 0.07, 0.2],
        [e + 0.012, 0.24],
        [e + 0.012, 0.33],
        [e + 0.036, 0.345],
        [e + 0.036, 0.375],
      ],
      0,
      trackLength,
      6,
      rustMat,
      false,
    );
    sweepAlongTrack(
      [
        [e - 0.036, 0.375],
        [e - 0.036, 0.345],
        [e - 0.012, 0.33],
        [e - 0.012, 0.24],
        [e - 0.07, 0.2],
      ],
      0,
      trackLength,
      6,
      rustMat,
      false,
    );
    sweepAlongTrack(
      [
        [e + 0.036, 0.375],
        [e - 0.036, 0.375],
      ],
      0,
      trackLength,
      6,
      railHeadMat,
      false,
    );
  }
}

/**
 * Lays the sleepers near the station.
 *
 * @param {THREE.Object3D} dummy - helper for instance matrices
 */
export function laySleepers(dummy) {
  const a = RAILWAY.distanceAtX(-620),
    b = RAILWAY.distanceAtX(560),
    n = Math.floor((b - a) / 0.68),
    instances = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.16, 2.5), paint('#4a3d33'), n),
    tint = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const [x, y, z, r] = RAILWAY.at(a + i * 0.68);
    dummy.position.set(x, z + 0.125, -y);
    dummy.rotation.set(0, r + randomBetween(-0.012, 0.012), 0);
    dummy.updateMatrix();
    instances.setMatrixAt(i, dummy.matrix);
    instances.setColorAt(i, tint.setHSL(0.07, randomBetween(0.05, 0.2), randomBetween(0.6, 1)));
  }
  instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
  dummy.rotation.set(0, 0, 0);
}

/**
 * Platform south of the track: a stone edge towards the track, worn gravel behind it.
 */
export function buildPlatform() {
  const a = RAILWAY.distanceAtX(186),
    b = RAILWAY.distanceAtX(244),
    eaves = paint('#a7a39a', { kind: 4, side: 2 }),
    gr = canvasTexture(128, 128, (c, w) => {
      c.fillStyle = '#5d554c';
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = ['#6b6258', '#4b443c', '#7a7065'][i % 3];
        c.fillRect(random() * w, random() * w, randomBetween(1, 4), randomBetween(1, 3));
      }
    });
  gr.wrapS = gr.wrapT = 1000;
  sweepAlongTrack(
    [
      [-1.72, -0.4],
      [-1.72, 0.5],
      [-2.5, 0.5],
    ],
    a,
    b,
    2,
    eaves,
    true,
  );
  sweepAlongTrack(
    [
      [-2.5, 0.5],
      [-3.6, 0.44],
      [-5, 0.1],
      [-5.6, -0.25],
    ],
    a,
    b,
    2,
    standardMaterial({ map: gr, side: 2 }),
    false,
  );
  for (let s = a + 1.1; s < b; s += 1.1) {
    const [x, y, z, r] = RAILWAY.at(s);
    addBox(
      x + Math.sin(r) * 2.11,
      y - Math.cos(r) * 2.11,
      z + 0.499,
      0.025,
      0.006,
      0.78,
      r,
      paint('#5f5b54'),
      false,
    );
  }
  for (const s of [a, b]) {
    const [x, y, z, r] = RAILWAY.at(s);
    addBox(x + Math.sin(r) * 2.9, y - Math.cos(r) * 2.9, z - 0.4, 0.2, 0.88, 2.3, r, eaves);
  }
}
