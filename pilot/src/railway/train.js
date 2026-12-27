/**
 * @file The train: an El 1 with two coaches and a guard's van.
 */
import { TAU } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { windowMaterial } from '../core/window-glass.js';
import { RAILWAY } from './alignment.js';
import { buildLocomotive } from './locomotive.js';
import { arch, extrudeProfile, vehicleBuilder } from './vehicle-parts.js';

/**
 * Texture of vertical boards.
 *
 * @param {string} baseColour - base colour
 * @param {string} stripeColour - colour of the gaps
 */
function woodenBoards(baseColour, stripeColour) {
  const c = canvasTexture(512, 256, (q, w, h) => {
    q.fillStyle = baseColour;
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      q.fillStyle = `rgba(${i % 3 ? '20,8,4' : '170,90,60'},${random() * 0.16})`;
      q.fillRect(i * 8, 0, 8, h);
      q.fillStyle = 'rgba(12,5,3,.55)';
      q.fillRect(i * 8, 0, 1.2, h);
    }
    for (let i = 0; i < 200; i++) {
      q.fillStyle = 'rgba(30,12,8,.10)';
      q.fillRect(random() * w, random() * h, 2, randomBetween(10, 70));
    }
  });
  c.wrapS = c.wrapT = 1000;
  c.repeat.set(0.2, 0.35);
  return standardMaterial({ map: c, roughness: 0.6, envMapIntensity: 0.5, side: 2 });
}

/**
 * The train: an El 1 with two wooden coaches and a guard's van. Locomotive from a photo of an El 1
 * (Svein Sando 1971), carriages from photos of the last regular passenger train in 1967.
 *
 * @param {THREE.Material} insulatorMat - material of the insulators
 */
export function buildTrain(insulatorMat) {
  const locomotiveAt = RAILWAY.distanceAtX(232) + 6,
    wheelTexture = canvasTexture(256, 256, (c, w) => {
      c.fillStyle = '#15140f';
      c.fillRect(0, 0, w, w);
      c.translate(w / 2, w / 2);
      c.strokeStyle = '#5a5852';
      c.lineWidth = 20;
      c.beginPath();
      c.arc(0, 0, 112, 0, 7);
      c.stroke();
      c.strokeStyle = '#8a8880';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, 122, 0, 7);
      c.stroke();
      c.strokeStyle = '#4a4842';
      c.lineWidth = 9;
      for (let i = 0; i < 14; i++) {
        c.rotate(TAU / 14);
        c.beginPath();
        c.moveTo(0, 20);
        c.lineTo(0, 104);
        c.stroke();
      }
      c.fillStyle = '#5d5b54';
      c.beginPath();
      c.arc(0, 0, 28, 0, 7);
      c.fill();
    }),
    wheelMat = standardMaterial({ map: wheelTexture, roughness: 0.6 });
  wheelMat.userData.isGlass = 1;
  const darkSteel = paint('#2b2a27', { metalness: 0.3, roughness: 0.6 }),
    blackMat = paint('#23221f'),
    metalMat = paint('#8f8d86', { metalness: 0.6, roughness: 0.35 });

  const addWheels = (build, X, R) => {
    for (const e of [-1, 1]) {
      const g = new THREE.CylinderGeometry(R, R, 0.13, 28);
      build.add(g, darkSteel, X, R, e * 0.755, Math.PI / 2);
      const f = new THREE.CircleGeometry(R * 0.985, 28);
      build.add(f, wheelMat, X, R, e * 0.825, 0, e > 0 ? 0 : Math.PI);
    }
    build.add(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8), darkSteel, X, R, 0, Math.PI / 2);
  };
  const addBuffers = (build, X) => {
    const e = Math.sign(X);
    build.box(0.16, 0.42, 2.5, blackMat, X, 0.82, 0);
    for (const q of [-0.88, 0.88]) {
      build.add(
        new THREE.CylinderGeometry(0.075, 0.1, 0.42, 10),
        blackMat,
        X + e * 0.27,
        1.04,
        q,
        0,
        0,
        Math.PI / 2,
      );
      build.add(
        new THREE.CylinderGeometry(0.24, 0.24, 0.04, 18),
        metalMat,
        X + e * 0.49,
        1.04,
        q,
        0,
        0,
        Math.PI / 2,
      );
    }
    build.box(0.45, 0.1, 0.1, blackMat, X + e * 0.2, 0.95, 0);
  };

  buildLocomotive({ locomotiveAt, addWheels, blackMat, metalMat, darkSteel, addBuffers, insulatorMat });

  const br = woodenBoards('#6a3728'),
    br2 = woodenBoards('#643a30'),
    listMat = paint('#4a251c'),
    carRoofMat = paint('#77766f', { roughness: 0.8 });
  const addWoodenCar = (s, L, type) => {
    const build = vehicleBuilder(s),
      w = 1.5,
      halfLength = L / 2,
      isLuggage = type == 'F',
      mat = isLuggage ? br2 : br;
    for (const e of [-1, 1]) {
      if (isLuggage) addWheels(build, e * 2.9, 0.5);
      else {
        for (const k of [-1.1, 1.1]) addWheels(build, e * (halfLength - 3) + k, 0.48);
        build.box(3, 0.22, 1.9, blackMat, e * (halfLength - 3), 0.42, 0);
        for (const q of [-1, 1]) build.box(2.7, 0.16, 0.08, blackMat, e * (halfLength - 3), 0.52, q * 0.98);
      }
      addBuffers(build, e * (halfLength + 0.02));
    }
    build.box(L, 0.26, 2.5, blackMat, 0, 0.98, 0);
    build.box(L, 2.28, 2 * w, mat, 0, 1.2, 0);
    extrudeProfile(build, arch(w + 0.08, 3.46, 3.98), -halfLength - 0.12, halfLength + 0.12, carRoofMat);
    for (const q of [-1, 1]) {
      build.box(L + 0.2, 0.09, 0.05, listMat, 0, 3.42, q * (w + 0.06));
      build.box(L, 0.07, 0.05, listMat, 0, 1.98, q * (w + 0.015));
      build.box(L, 0.1, 0.05, listMat, 0, 1.18, q * (w + 0.015));
    }
    if (!isLuggage) {
      for (const q of [-1, 1]) {
        build.box(L - 9, 0.07, 0.07, blackMat, 0, 0.42, q * 0.9);
        for (const e of [-1, 1]) {
          const l = Math.hypot(2.2, 0.6);
          build.box(l, 0.07, 0.07, blackMat, e * (halfLength - 4.5 - 1.0), 0.66, q * 0.9, 0, 0, e * 0.27);
        }
        for (const X of [-1.4, 1.4]) build.box(0.08, 0.55, 0.08, blackMat, X, 0.42, q * 0.9);
      }
      build.box(2, 0.4, 0.7, blackMat, 0.6, 0.55, 0);
    }
    const n = isLuggage ? 0 : type == 'B' ? 7 : 9,
      L2 = L - 4.2;
    for (const q of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const X = -L2 / 2 + ((i + 0.5) * L2) / n;
        build.box(1.12, 1.14, 0.05, listMat, X, 2.03, q * (w + 0.012));
        for (const k of [-0.265, 0.265]) {
          build.box(0.46, 0.98, 0.04, windowMaterial(), X + k, 2.11, q * (w + 0.03));
          build.box(0.46, 0.03, 0.05, listMat, X + k, 2.82, q * (w + 0.035));
        }
      }
      if (!isLuggage)
        for (const e of [-1, 1]) {
          const X = e * (halfLength - 1.05);
          build.box(0.86, 2.08, 0.06, listMat, X, 1.22, q * (w + 0.005));
          build.box(0.72, 1.98, 0.05, mat, X, 1.27, q * (w + 0.02));
          build.box(0.46, 0.85, 0.04, windowMaterial(), X, 2.2, q * (w + 0.04));
          for (const k of [-0.5, 0.5]) build.box(0.04, 1.1, 0.05, metalMat, X + k, 1.45, q * (w + 0.06));
          for (const i of [0, 1])
            build.box(0.8, 0.04, 0.28, blackMat, X, 0.55 + i * 0.36, q * (w - 0.02 + (1 - i) * 0.12));
        }
      else {
        build.box(2.1, 2.08, 0.07, listMat, -0.3, 1.26, q * (w + 0.02));
        build.box(1.9, 1.95, 0.06, mat, -0.3, 1.32, q * (w + 0.045));
        for (const k of [-1.2, 0.6]) build.box(0.05, 2, 0.05, blackMat, k, 1.3, q * (w + 0.08));
        for (const X of [-halfLength + 1.1, halfLength - 1.2]) {
          build.box(0.72, 0.7, 0.05, listMat, X, 2.3, q * (w + 0.012));
          build.box(0.58, 0.56, 0.04, windowMaterial(), X, 2.37, q * (w + 0.03));
        }
        build.box(4.6, 0.05, 0.05, blackMat, 0.4, 3.36, q * (w + 0.08));
      }
      const roofMat = canvasTexture(512, 64, (c, W, h) => {
          c.clearRect(0, 0, W, h);
          c.fillStyle = '#e2d2a6';
          c.font = '600 40px Arial,sans-serif';
          c.textBaseline = 'middle';
          c.textAlign = 'center';
          c.fillText(isLuggage ? 'N S B' : 'N S B        2', W / 2, h / 2);
        }),
        tm = standardMaterial({ map: roofMat, transparent: true, depthWrite: false });
      tm.userData.isGlass = 1;
      build.add(
        new THREE.PlaneGeometry(2.6, 0.32),
        tm,
        isLuggage ? 2.9 : 0,
        1.62,
        q * (w + 0.03),
        0,
        q > 0 ? 0 : Math.PI,
      );
    }
    for (const e of [-1, 1]) {
      build.box(0.1, 2.1, 0.95, listMat, e * (halfLength + 0.03), 1.24, 0);
      build.box(0.05, 0.8, 0.5, windowMaterial(), e * (halfLength + 0.09), 2.25, 0);
      build.box(0.5, 0.06, 1.1, blackMat, e * (halfLength + 0.25), 1.14, 0);
    }
    for (let i = 0; i < (isLuggage ? 2 : Math.round(L / 2.4)); i++) {
      const X = -halfLength + 1.4 + (i * (L - 2.8)) / ((isLuggage ? 2 : Math.round(L / 2.4)) - 1);
      build.add(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), blackMat, X, 3.98, i % 2 ? 0.45 : -0.45);
      build.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12), blackMat, X, 4.12, i % 2 ? 0.45 : -0.45);
    }
    build.obstruct(0, 0, halfLength + 0.4, 1.75);
    build.finish();
  };
  const trainBoxes = [];
  {
    const q = RAILWAY.at(locomotiveAt);
    trainBoxes.push([q[0], q[1], q[3], 13, 3, q[2] + 0.4, 4.2]);
  }
  let s = locomotiveAt - 6.6;
  for (const [L, carType] of [
    [9.4, 'F'],
    [17, 'C'],
    [17, 'B'],
  ]) {
    addWoodenCar(s - L / 2 - 0.55, L, carType);
    {
      const q = RAILWAY.at(s - L / 2 - 0.55);
      trainBoxes.push([q[0], q[1], q[3], L, 3.1, q[2] + 0.4, 4.1]);
    }
    s -= L + 1.1;
  }
  window.togboks = trainBoxes;
}
