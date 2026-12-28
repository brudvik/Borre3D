/**
 * @file Paths, flagpoles, flower beds and benches at the town hall.
 */
import { TAU } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox, addMesh, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { addFlag } from './flags.js';

/**
 * The grounds of the town hall: aerial strips from 18 May 1964, pictures from 1960 and 1962.
 */
export function buildTownHallGrounds() {
  const dummy = new THREE.Object3D();
  const eaves = paint('#b5b0a5', { kind: 4 }),
    whiteMat = paint('#f1efe6'),
    jo = paint('#5b4a38'),
    b = (x, y, ...r) => addBox(x, y, ...r);
  // the flagstone walk from Raveien to the entrance, and stepping stones across the lawn
  const H = [],
    pavePath = (l, br) => {
      for (let i = 0; i < l.length - 1; i++) {
        const [a, q] = [l[i], l[i + 1]],
          d = Math.hypot(q[0] - a[0], q[1] - a[1]),
          r = Math.atan2(q[1] - a[1], q[0] - a[0]);
        for (let k = 0; k < d; k += 0.7)
          for (let v = -br / 2 + 0.35; v < br / 2; v += 0.7)
            H.push([
              a[0] + ((q[0] - a[0]) * k) / d - Math.sin(r) * v,
              a[1] + ((q[1] - a[1]) * k) / d + Math.cos(r) * v,
              r,
              randomBetween(0.88, 1.02),
              randomBetween(0.88, 1.02),
            ]);
      }
    };
  pavePath(
    [
      [-200.4, -262.2],
      [-221.5, -272.4],
      [-243.2, -282.8],
    ],
    2.1,
  );
  pavePath(
    [
      [-246.8, -273.6],
      [-243, -282.6],
    ],
    2.1,
  );
  {
    const a = [-211.5, -261],
      q = [-243.4, -278.2],
      d = Math.hypot(q[0] - a[0], q[1] - a[1]),
      r = Math.atan2(q[1] - a[1], q[0] - a[0]);
    for (let k = 0; k < d; k += 1)
      H.push([
        a[0] + ((q[0] - a[0]) * k) / d,
        a[1] + ((q[1] - a[1]) * k) / d,
        r + randomBetween(-0.25, 0.25),
        randomBetween(0.9, 1.1),
        randomBetween(0.65, 0.8),
      ]);
  }
  {
    const instances = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.1, 0.66), eaves, H.length),
      tint = new THREE.Color();
    H.forEach(([x, y, r, a, c], i) => {
      dummy.position.set(x, groundHeight(x, y) - 0.02 + random() * 0.012, -y);
      dummy.rotation.set(0, r + randomBetween(-0.03, 0.03), 0);
      dummy.scale.set(a, 1, c);
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
      instances.setColorAt(i, tint.setHSL(0.11, 0.06, randomBetween(0.72, 1)));
    });
    instances.receiveShadow = true;
    instances.frustumCulled = false;
    scene.add(instances);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
  }
  // three flagpoles on the foundations that show up as light spots in 1964
  const glslFloat = canvasTexture(220, 160, (c) => {
      c.fillStyle = '#a92a30';
      c.fillRect(0, 0, 220, 160);
      c.fillStyle = '#f2f0ea';
      c.fillRect(60, 0, 40, 160);
      c.fillRect(0, 60, 220, 40);
      c.fillStyle = '#22355f';
      c.fillRect(70, 0, 20, 160);
      c.fillRect(0, 70, 220, 20);
    }),
    fm = standardMaterial({ map: glslFloat, side: 2 });
  for (const [x, y] of [
    [-236.8, -274.4],
    [-226, -268.6],
    [-215.6, -262.9],
  ]) {
    const z = groundHeight(x, y),
      h = 10.5;
    b(x, y, z - 0.25, 2.1, 0.34, 1.2, 0.5, eaves);
    const o = addMesh(new THREE.CylinderGeometry(0.045, 0.085, h, 10), whiteMat);
    o.position.set(x, z + h / 2, -y);
    const k = addMesh(new THREE.SphereGeometry(0.1, 8, 6), paint('#c9a94c'));
    k.position.set(x, z + h + 0.05, -y);
    obstacles.push([x, y, 0, 0.35, 0.35]);
    addFlag(x, y, z + h - 0.2, fm);
  }
  // the flower bed by the Start memorial (picture from 1962)
  {
    const x = -228,
      y = -272.5;
    const flowerBed = addMesh(new THREE.CylinderGeometry(1.5, 1.6, 0.12, 18), jo, false);
    flowerBed.position.set(x + 1.1, groundHeight(x + 1.1, y + 1) + 0.02, -(y + 1));
    const g = new THREE.IcosahedronGeometry(0.05, 0),
      n = 420,
      instances = new THREE.InstancedMesh(g, paint('#ffffff'), n),
      tint = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const a = random() * TAU,
        r = Math.sqrt(random()) * 1.45,
        X = x + 1.1 + Math.cos(a) * r,
        Y = y + 1 + Math.sin(a) * r;
      dummy.position.set(X, groundHeight(X, Y) + randomBetween(0.12, 0.34), -Y);
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
      instances.setColorAt(
        i,
        tint.set(['#c23b34', '#d9b23d', '#3f6b34', '#4c7a3b', '#e8ddd0'][i % 5]).convertSRGBToLinear(),
      );
    }
    instances.castShadow = true;
    instances.frustumCulled = false;
    scene.add(instances);
  }
  // the bed along the facade towards the car park, and benches
  {
    const a = [-259.8, -250.8],
      q = [-251.5, -267.3],
      d = Math.hypot(q[0] - a[0], q[1] - a[1]),
      r = Math.atan2(q[1] - a[1], q[0] - a[0]),
      n = 44,
      instances = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 1), hedgePaint(), n);
    b((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, groundHeight(-255.6, -259) - 0.1, d, 0.16, 1.5, r, jo, false);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n,
        v = randomBetween(-0.35, 0.35);
      const X = a[0] + (q[0] - a[0]) * k - Math.sin(r) * v,
        Y = a[1] + (q[1] - a[1]) * k + Math.cos(r) * v;
      dummy.position.set(X, groundHeight(X, Y) + 0.25, -Y);
      dummy.scale.set(randomBetween(0.7, 1.1), randomBetween(0.6, 1.2), randomBetween(0.7, 1.1));
      dummy.rotation.y = random() * 3;
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
    }
    instances.castShadow = instances.receiveShadow = true;
    instances.frustumCulled = false;
    scene.add(instances);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
  }
}

/**
 * Colour of the low hedges at the town hall.
 */
function hedgePaint() {
  return paint('#48663a');
}
