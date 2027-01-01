/**
 * @file The two hangars of Horten Flyfabrikk at Møringa, which the visitor can enter.
 *
 * Overhauls of the Albatross and the Sikorsky H-19 were the work there in 1964 (Borreminne 1993, pp. 20–21). Where
 * the aircraft stood is assumed.
 */
import { groundHeight } from '../../core/terrain.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { hangStart } from './first-aeroplane.js';
import { standFlyingBoat } from './flying-boat.js';
import { HANGARS, HANGAR_ARCH, hangarRoofAt, hangarLooks } from './hangar-plan.js';
import { buildHangarRooms } from './hangar-rooms.js';
import { buildHangarShell } from './hangar-shell.js';
import { furnishHangar } from './hangar-things.js';
import { standHelicopter } from './helicopter.js';

/** Towards the doors. */
const OUT = Math.PI / 2;

/** What is in each hangar: the platforms as X, Z, turn and height, and the small tractor. */
const LAYOUTS = [
  {
    platforms: [
      [-7.2, -3.6, 0, 1.9],
      [-14.6, 2.5, OUT, 2.4],
    ],
    tug: [-15.5, -12.2, OUT],
  },
  {
    platforms: [
      [-6.6, -2.6, 0, 2.6],
      [4.9, 3.4, Math.PI, 2.6],
    ],
    tug: [-16, -11.5, OUT],
  },
];

/**
 * Fills the southern hangar: two helicopters, and «Start» under the roof.
 *
 * @param {Object} house - from createOpenHouse
 */
function fillSouthHangar(house) {
  standHelicopter(house, [-10.5, 2, OUT], { isStripped: true });
  standHelicopter(house, [11, 3, OUT]);
  const X = 1.5;
  hangStart(house, [X, -4, OUT, 7.6], hangarRoofAt(X, HANGAR_ARCH.thick + 1.1));
}

/**
 * Builds the hangars.
 */
export function buildHangars() {
  HANGARS.forEach((hangar, i) => {
    const {
      at: [x, y],
      angle,
      deep,
      name,
    } = hangar;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const around = [-20, -10, 0, 10, 20].flatMap((X) =>
      [-deep, 0, deep].map((Z) => groundHeight(x + cos * X + sin * Z, y + sin * X - cos * Z)),
    );
    const level = Math.max(...around) + 0.06;
    const settings = { door: '#e6e3d8', trim: '#6b5a40', dado: 1.2, height: HANGAR_ARCH.spring, floor: 0 };
    const house = createOpenHouse(name, [x, y, level, angle], settings, () => true);
    const looks = { ...hangarLooks(hangar), clear: house.look.glass };
    buildHangarShell(house.outer, hangar, looks);
    buildHangarRooms(house, hangar);
    furnishHangar(house, deep, LAYOUTS[i]);
    if (i) standFlyingBoat(house, [-0.6, -0.5, OUT]);
    else fillSouthHangar(house);
    house.finish();
  });
}
