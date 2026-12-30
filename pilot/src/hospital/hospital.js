/**
 * @file Horten sykehus on the south slope of Braarudåsen, HORTEN-377, by the architects Eilif and Arnstein
 * Arneberg. It opened on 23 April 1954. The visitor can walk through all five floors.
 */
import { clearGlass } from '../core/clear-glass.js';
import { isStanding } from '../core/period.js';
import { state } from '../core/state.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { buildHospitalEntrances } from './hospital-entrances.js';
import { fitOpenings } from './hospital-fittings.js';
import {
  HOSPITAL_FLOORS,
  HOSPITAL_PLACE,
  MAIN_BLOCK,
  NORTH_WING,
  ROOM_HEIGHT,
  WEST_WING,
} from './hospital-plan.js';
import { furnishHospital } from './hospital-rooms.js';
import { HOSPITAL_SKIN, buildHospitalShell } from './hospital-shell.js';
import { buildHospitalStairs, hangLiftDoor, layHospitalFloors } from './hospital-stairs.js';
import { dressWindows } from './hospital-windows.js';
import { hospitalWalls } from './hospital-walls.js';

/** Colours inside. That they were light and matched is told in 1954; which they were is assumed. */
const HOSPITAL_LOOK = { panel: '#cfd8c8', paint: '#edeadf', trim: '#d9d2bd', door: '#a87b4f', dado: 1.35 };

/** Metres above and below a floor where the visitor sees that storey: elsewhere, and near the stairs. */
const SEES_FLOOR = { rooms: 1.65, stairs: 3.5 };

/**
 * Does the visitor see this storey? From outside through the windows, and inside only their own floor.
 *
 * @param {Object} house - the storey
 */
function isFloorShown({ look, toLocal, base }) {
  const [X, Z] = toLocal(state.x, state.y);
  const isIn = ({ x0, x1, z0, z1 }) => X > x0 + 0.3 && X < x1 - 0.3 && Z > z0 + 0.3 && Z < z1 - 0.3;
  if (state.flying || ![MAIN_BLOCK, WEST_WING, NORTH_WING].some(isIn)) return true;
  const feet = state.eyeHeight - 1.7 - base;
  const isByStairs = X > -2 && X < 7 && Z < -5.5;
  return Math.abs(feet - look.floor) < (isByStairs ? SEES_FLOOR.stairs : SEES_FLOOR.rooms);
}

/**
 * Builds the hospital with its rooms.
 */
export function buildHospital() {
  if (!isStanding('HORTEN-377')) return;
  const clear = clearGlass(0.5);
  const [x, y, , angle] = HOSPITAL_PLACE;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toLocal = (east, north) => [
    (east - x) * cos + (north - y) * sin,
    (east - x) * sin - (north - y) * cos,
  ];
  const materials = { wall: HOSPITAL_SKIN.plaster, frame: HOSPITAL_SKIN.brown, clear };
  const storeys = HOSPITAL_FLOORS.map((floor, number) => {
    const look = { ...HOSPITAL_LOOK, ...materials, floor, height: floor + ROOM_HEIGHT, number };
    const house = createOpenHouse('horten-sykehus', HOSPITAL_PLACE, look, () => true);
    house.toLocal = toLocal;
    house.isShown = () => isFloorShown(house);
    const walls = hospitalWalls(number);
    house.walls(walls);
    dressWindows(house, walls);
    fitOpenings(house, walls);
    hangLiftDoor(house);
    return house;
  });
  layHospitalFloors(storeys);
  buildHospitalStairs(storeys);
  buildHospitalShell(storeys);
  buildHospitalEntrances(storeys);
  furnishHospital(storeys);
  for (const house of storeys) house.finish();
}
