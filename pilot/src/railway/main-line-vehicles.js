/**
 * @file The vehicles of the train on the main line: an El 11 with three steel coaches. How many there were is assumed.
 */
import { paint } from '../core/materials.js';
import { scene } from '../core/stage.js';
import { buildEl11, EL11_HALF } from './el11.js';
import { buildSteelCoach, STEEL_COACH, steelCoachPaints } from './steel-coach.js';

/** Number of coaches, and metres between two vehicles. */
const [COACH_COUNT, COACH_GAP] = [3, 1];

/**
 * Builds the vehicles.
 *
 * @param {THREE.Material} insulatorMat - material of the insulators
 * @returns {{vehicles: Object[], axles: Object[], lamps: Object}} the vehicles with the locomotive first, each with its
 *   `group`, `length`, `height` and `offset`, the metres behind the locomotive; the axles for buildWheels; and the
 *   glass of the lamps on the locomotive, by end
 */
export function buildMainLineVehicles(insulatorMat) {
  const materials = {
    blackMat: paint('#23221f'),
    metalMat: paint('#8f8d86', { metalness: 0.6, roughness: 0.35 }),
    steel: paint('#4b4a45', { metalness: 0.4, roughness: 0.5 }),
    insulatorMat,
  };
  const [vehicles, axles] = [[], []];
  const addVehicle = (offset, length, height) => {
    const group = new THREE.Group();
    scene.add(group);
    const vehicle = vehicles.push({ group, offset, length, height }) - 1;
    return [group, (X, R) => axles.push({ vehicle, group, X, R, kind: 'rolling' })];
  };
  const { lamps } = buildEl11(...addVehicle(0, 13.4, 4.3), materials);
  const coachPaints = steelCoachPaints(materials);
  for (let i = 0; i < COACH_COUNT; i++) {
    const offset = EL11_HALF + 0.55 + STEEL_COACH.length / 2 + i * (STEEL_COACH.length + COACH_GAP);
    const isLast = i == COACH_COUNT - 1;
    const tail = buildSteelCoach(...addVehicle(offset, STEEL_COACH.length, 4.05), coachPaints, isLast);
    if (tail) tail.emissiveIntensity = 1.4;
  }
  return { vehicles, axles, lamps };
}
