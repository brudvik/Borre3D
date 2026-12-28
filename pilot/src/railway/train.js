/**
 * @file The train: an El 1 with two coaches and a guard's van.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { bareGlass } from '../core/window-glass.js';
import { buildCoach } from './coach.js';
import { buildLocomotive } from './locomotive.js';
import { arch, extrudeProfile } from './vehicle-parts.js';
import { buildWheels } from './wheels.js';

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
 * @returns {Object} what moving-train.js moves: the vehicles with the locomotive first, half the length of the coaches,
 *   the distance from their middle to the locomotive, and functions that turn the wheels and set the headlights
 */
export function buildTrain(insulatorMat) {
  const darkSteel = paint('#2b2a27', { metalness: 0.3, roughness: 0.6 }),
    blackMat = paint('#23221f'),
    metalMat = paint('#8f8d86', { metalness: 0.6, roughness: 0.35 });

  const vehicles = [];
  const axles = [];
  // a new group for each vehicle; the middle of a coach is this far from the middle of all coaches, towards Horten
  const addVehicle = (offset, length, height) => {
    const group = new THREE.Group();
    scene.add(group);
    vehicles.push({ group, offset, length, height });
    return group;
  };
  const addWheels = (build, X, R) =>
    axles.push({ vehicle: vehicles.length - 1, group: vehicles[vehicles.length - 1].group, X, R });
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

  const cabGlass = bareGlass();
  const group = addVehicle(0, 13, 4.2);
  const setHeadlights = buildLocomotive({
    group,
    addWheels,
    blackMat,
    metalMat,
    darkSteel,
    addBuffers,
    insulatorMat,
    cabGlass,
  });

  const trim = paint('#4a251c'),
    roof = paint('#77766f', { roughness: 0.8 }),
    [boards, vanBoards] = [woodenBoards('#6a3728'), woodenBoards('#643a30')];
  const half = TRAIN_SET.reduce((sum, { length }) => sum + length + COUPLING, -COUPLING) / 2;
  let end = half;
  for (const type of TRAIN_SET) {
    const { length, pairs } = type;
    const coach = addVehicle(end - length / 2, length, 4.1);
    const build = createBuilder(0, 0, 0, 0);
    for (const e of [-1, 1]) {
      addBuffers(build, e * (length / 2 + 0.02));
      if (!pairs) addWheels(build, e * 2.9, 0.5);
      else {
        const X = e * (length / 2 - 3);
        for (const k of [-1.1, 1.1]) addWheels(build, X + k, 0.48);
        build.box(3, 0.22, 1.9, blackMat, X, 0.42, 0);
        for (const q of [-1, 1]) build.box(2.7, 0.16, 0.08, blackMat, X, 0.52, q * 0.98);
      }
    }
    const materials = { trim, roof, blackMat, metalMat, boards: pairs ? boards : vanBoards };
    if (pairs)
      Object.assign(vehicles[vehicles.length - 1], buildCoach(coach, type, materials), {
        pairs,
        passage: type.passage,
      });
    else addVan(build, length, { ...materials, glass: cabGlass });
    addLettering(build, pairs ? 'N S B        2' : 'N S B', pairs ? 0 : 2.9);
    build.finish(coach);
    end -= length + COUPLING;
  }
  return { vehicles, half, reach: half + 7.15, setHeadlights, turnWheels: buildWheels(axles, darkSteel) };
}

/** Metres between two coaches. */
const COUPLING = 1.1;

/**
 * The coaches from the end towards Horten: length, pairs of windows, and the end where one can walk on to the next. The
 * guard's van has no windows.
 */
const TRAIN_SET = [
  { length: 9.4, pairs: 0 },
  { length: 17, pairs: 9, passage: -1 },
  { length: 17, pairs: 7, passage: 1 },
];

/**
 * The guard's van.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} length - its length
 * @param {Object} materials - boards, trim, roof, blackMat and glass
 */
function addVan(build, length, { boards, trim, roof, blackMat, glass }) {
  const [half, w] = [length / 2, 1.5];
  build.box(length, 0.26, 2.5, blackMat, 0, 0.98, 0);
  build.box(length, 2.28, 2 * w, boards, 0, 1.2, 0);
  extrudeProfile(build, arch(w + 0.08, 3.46, 3.98), -half - 0.12, half + 0.12, roof);
  for (const q of [-1, 1]) {
    build.box(length + 0.2, 0.09, 0.05, trim, 0, 3.42, q * (w + 0.06));
    for (const [Y, height] of [
      [1.98, 0.07],
      [1.18, 0.1],
    ])
      build.box(length, height, 0.05, trim, 0, Y, q * (w + 0.015));
    build.box(2.1, 2.08, 0.07, trim, -0.3, 1.26, q * (w + 0.02));
    build.box(1.9, 1.95, 0.06, boards, -0.3, 1.32, q * (w + 0.045));
    for (const k of [-1.2, 0.6]) build.box(0.05, 2, 0.05, blackMat, k, 1.3, q * (w + 0.08));
    for (const X of [-half + 1.1, half - 1.2]) {
      build.box(0.72, 0.7, 0.05, trim, X, 2.3, q * (w + 0.012));
      build.box(0.58, 0.56, 0.04, glass, X, 2.37, q * (w + 0.03));
    }
    build.box(4.6, 0.05, 0.05, blackMat, 0.4, 3.36, q * (w + 0.08));
  }
  for (const e of [-1, 1]) {
    build.box(0.1, 2.1, 0.95, trim, e * (half + 0.03), 1.24, 0);
    build.box(0.05, 0.8, 0.5, glass, e * (half + 0.09), 2.25, 0);
    build.box(0.5, 0.06, 1.1, blackMat, e * (half + 0.25), 1.14, 0);
    build.add(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), blackMat, e * (half - 1.4), 3.98, e * 0.45);
    build.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12), blackMat, e * (half - 1.4), 4.12, e * 0.45);
  }
}

/**
 * The letters of the railway on both sides of a coach.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} text - the letters, and the class
 * @param {number} X - where they are
 */
function addLettering(build, text, X) {
  const map = canvasTexture(512, 64, (c, W, h) => {
    c.clearRect(0, 0, W, h);
    c.fillStyle = '#e2d2a6';
    c.font = '600 40px Arial,sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillText(text, W / 2, h / 2);
  });
  const material = standardMaterial({ map, transparent: true, depthWrite: false });
  material.userData.isGlass = 1;
  for (const q of [-1, 1])
    build.add(new THREE.PlaneGeometry(2.6, 0.32), material, X, 1.62, q * 1.53, 0, q > 0 ? 0 : Math.PI);
}
