/**
 * @file The church and school on Bastøy, BASTOY-002, by the architect Christian Fürst, from about 1900: classrooms on
 * the ground floor, the church above them, and a gymnasium in the low wing.
 *
 * The outside follows Widerøe's photos of 1947, 1951, 1965 and 1970, the laser scan, and photos in Statsbygg's
 * protection plan. The rooms follow the floor plan and photos there.
 */
import { clearGlass } from '../core/clear-glass.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { addFloor } from '../core/storeys.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { raiseBellTower } from './bell-tower.js';
import { furnishChurchHall } from './church-hall-furniture.js';
import { CHURCH_HALL, buildChurchHall } from './church-hall.js';
import { buildCornerPorch, porchPlace, porchWalls } from './corner-porch.js';
import { furnishGymHall, gymLook, gymWalls } from './gym-hall.js';
import {
  BELL_TOWER,
  CORRIDOR_DOOR,
  GYM_HALL,
  LINK_WING,
  LONG_HOUSE,
  SCHOOL_PLINTH,
  schoolChurchPlace,
} from './school-church-plan.js';
import { raiseLongHouse } from './school-church-walls.js';
import { WING_LOOK, coverSchoolChurch } from './school-church-roofs.js';
import { raiseCellarHut, raiseGymHall, raiseLinkWing } from './school-church-wings.js';
import { SCHOOL_ROOMS, schoolWalls } from './school-rooms-plan.js';
import { furnishSchoolRooms } from './school-rooms.js';
import { raiseSteppedGables } from './stepped-gables.js';

/** Colours on the ground floor: ochre below and pale above, with brown doors. */
const SCHOOL_LOOK = { panel: '#c08d4d', paint: '#e6e0d2', trim: '#8d6a44', door: '#7a4a2c', dado: 1.55 };

/**
 * Lets the visitor walk up some stairs outside, which rise towards a door.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} middle - the middle of the stairs
 * @param {number[]} half - half their length and width
 * @param {boolean} risesNorth - towards higher X
 */
function outerStairs({ toGround, angle, base }, middle, half, risesNorth) {
  const heights = risesNorth ? [base - SCHOOL_PLINTH, base] : [base, base - SCHOOL_PLINTH];
  addFloor({ at: toGround(...middle), angle, half, heights, along: 'x' });
}

/**
 * Stops the visitor where there are no open rooms.
 *
 * @param {Object} house - from createOpenHouse
 */
function closeRooms({ outer, base }) {
  const { x0, half } = LONG_HOUSE;
  const { corridor, classroom } = SCHOOL_ROOMS;
  const [a, b] = [x0, classroom.x0];
  outer.obstruct(
    (a + b) / 2,
    (corridor.z0 - half) / 2,
    (b - a) / 2 + 0.2,
    (corridor.z0 + half) / 2,
    base - 2,
    base + 2.2,
  );
  const link = LINK_WING;
  outer.obstruct(18, (link.z0 + link.z1) / 2, 3.45, (link.z1 - link.z0) / 2 - 0.2);
  outer.obstruct(BELL_TOWER.x, BELL_TOWER.z - BELL_TOWER.half, 3, 0.4);
}

/**
 * Builds the church and school.
 */
export function buildSchoolChurch() {
  if (!isStanding('BASTOY-002')) return;
  const place = schoolChurchPlace();
  const wood = { hasOwnFront: true, frame: paint('#33423a') };
  const always = () => true;
  const clear = clearGlass(0.4);
  const open = (name, at, look) => createOpenHouse(name, at, { ...wood, clear, ...look }, always);
  const school = open('bastoy-skole', place, { ...SCHOOL_LOOK, height: LONG_HOUSE.ceiling });
  const church = open('bastoy-kirke', place, { ...SCHOOL_LOOK, floor: CHURCH_HALL.floor, height: 7.5 });
  const gym = open('bastoy-gymsal', place, gymLook());
  const porch = open('bastoy-skole', porchPlace(place), { ...SCHOOL_LOOK, height: 4.3 });
  const { outer, look } = school;
  const { glass } = look;
  const { classroom } = SCHOOL_ROOMS;
  raiseLongHouse(outer, {
    church: glass,
    east: () => glass,
    west: (u) => (u > classroom.x0 ? glass : null),
  });
  raiseSteppedGables(outer, glass, WING_LOOK.slate);
  raiseBellTower(outer, WING_LOOK.slate, glass);
  raiseLinkWing(outer, glass);
  raiseGymHall(outer, glass);
  raiseCellarHut(outer);
  coverSchoolChurch(outer);
  school.walls(schoolWalls());
  furnishSchoolRooms(school);
  buildChurchHall(church);
  furnishChurchHall(church);
  gym.walls(gymWalls());
  furnishGymHall(gym);
  porch.walls(porchWalls());
  buildCornerPorch(porch, WING_LOOK.slate);
  outerStairs(school, [LONG_HOUSE.x0 - 0.95, CORRIDOR_DOOR.u], [0.95, 0.9], true);
  outerStairs(gym, [GYM_HALL.x0 - 0.85, GYM_HALL.z0 + GYM_HALL.bay * 2.5], [0.85, 0.9], true);
  closeRooms(school);
  for (const house of [school, church, gym, porch]) house.finish();
}
