/**
 * @file The train: an El 1 with two coaches and a guard's van.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { bareGlass } from '../core/window-glass.js';
import { buildCoach } from './coach.js';
import { addCoupling, addTailLamps, COACH_WHEEL, TRUCK } from './coach-frame.js';
import { addVan, GUARDS_VAN } from './guards-van.js';
import { buildLocomotive } from './locomotive.js';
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
 *   the distance from their middle to the locomotive, and functions that turn the wheels and set the lamps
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
  const addWheels = (X, R, kind = 'rolling') =>
    axles.push({ vehicle: vehicles.length - 1, group: vehicles[vehicles.length - 1].group, X, R, kind });
  const cabGlass = bareGlass();
  const group = addVehicle(0, 13, 4.2);
  const locomotive = buildLocomotive(group, addWheels, { blackMat, metalMat, darkSteel, insulatorMat });
  Object.assign(vehicles[0], { inside: locomotive.inside, glass: locomotive.glass });

  const steel = paint('#4b4a45', { metalness: 0.4, roughness: 0.5 }),
    trim = paint('#4a251c'),
    roof = paint('#77766f', { roughness: 0.8 }),
    [boards, vanBoards] = [woodenBoards('#6a3728'), woodenBoards('#643a30')];
  const half = TRAIN_SET.reduce((sum, { length }) => sum + length + COUPLING, -COUPLING) / 2;
  let end = half;
  const tails = {};
  for (const type of TRAIN_SET) {
    const { length, pairs } = type;
    const coach = addVehicle(end - length / 2, length, 4.1);
    const build = createBuilder(0, 0, 0, 0);
    for (const e of [-1, 1]) {
      build.box(0.14, 0.34, 2.5, blackMat, e * (length / 2 - 0.02), 0.86, 0);
      addCoupling(build, e, length / 2 + 0.05, { blackMat, metalMat });
      if (!pairs) addWheels(e * GUARDS_VAN.axle, GUARDS_VAN.wheel);
      else for (const k of [-1, 1]) addWheels(e * (length / 2 - TRUCK.fromEnd) + k * TRUCK.half, COACH_WHEEL);
    }
    // the free end of the van, and of the last coach
    if (!pairs || type.passage > 0) {
      const way = pairs ? -1 : 1;
      tails[way] = addTailLamps(build, way * (length / 2));
    }
    const materials = { trim, roof, blackMat, metalMat, steel, boards: pairs ? boards : vanBoards };
    if (pairs)
      Object.assign(vehicles[vehicles.length - 1], buildCoach(coach, type, materials), {
        pairs,
        passage: type.passage,
      });
    else addVan(build, length, { ...materials, glass: cabGlass });
    addLettering(build, pairs ? 'N S B        2' : 'N S B', pairs ? -3.4 : 2.9);
    build.finish(coach);
    end -= length + COUPLING;
  }
  const turnWheels = buildWheels(axles);
  return {
    vehicles,
    half,
    reach: half + 7.15,
    setHeadlights: locomotive.setHeadlights,
    // red at the end that is last, when the locomotive is in front
    setTailLamps: (direction) => {
      for (const way of [-1, 1]) tails[way].emissiveIntensity = way == direction ? 0 : 1.4;
    },
    turnWheels: (rolled) => {
      turnWheels(rolled);
      locomotive.moveRods(rolled[0]);
    },
  };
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
