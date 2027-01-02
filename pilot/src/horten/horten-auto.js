/**
 * @file The garage of Horten Auto behind Storgata 74 (HORTEN-212): the hatch of the loft, and the lamps that shone on
 * the sign. The gates and the sign are in `data/horten/212.json`.
 *
 * Measured in a printed photo of the 1950s, where the gable stands behind the Shell station.
 */
import { paint } from '../core/materials.js';
import { lightOutdoorLamp, outdoorLampGlass } from '../core/outdoor-lamps.js';
import { drawingBoard } from '../houses/front-board.js';
import { startHouse } from './drawn-house.js';

/** Where the two lamps hang over the sign, in metres from the left. */
const SIGN_LAMPS = [2.7, 5.9];

/** Dresses the gable towards Storgata. */
export function dressHortenAuto() {
  const house = startHouse('HORTEN-212');
  const {
    build,
    box: [x, y, angle, , , base],
  } = house;
  const board = drawingBoard(house, 'g-1');
  const [frame, dark] = [paint('#d8d3c4'), paint('#33302c')];
  board.box(4.6, 5.55, 3.75, 5.35, 0.05, frame, 0.01);
  board.box(4.68, 5.47, 3.83, 5.27, 0.05, dark, 0.03);
  board.box(5.06, 5.09, 3.83, 5.27, 0.05, frame, 0.04);
  const iron = paint('#4c4f50', { metalness: 0.3 });
  for (const at of SIGN_LAMPS) {
    board.box(at - 0.02, at + 0.02, 3.98, 4.02, 0.55, iron, 0.27);
    const [X, Y, Z] = board.point(at, 3.93, 0.55);
    build.add(new THREE.ConeGeometry(0.17, 0.16, 18, 1, true), paint('#5b5f5f', { side: 2 }), X, Y, Z);
    build.add(new THREE.SphereGeometry(0.06, 12, 8), outdoorLampGlass(), X, Y - 0.05, Z);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    lightOutdoorLamp([x + cos * X + sin * Z, y + sin * X - cos * Z, base + Y - 0.1], 0.6);
  }
}
