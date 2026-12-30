/**
 * @file The outside of the new hall, HORTEN-375: brick and gates below grey sheets towards the street, light sheets on
 * the other sides, and the gable with yellow and pink stripes.
 *
 * Colours and details are from Widerøe's colour photo 136525 of 14 July 1964. The gable towards the south and the side
 * towards the gardens are also seen in 192450 of 10 June 1969 (National Library of Norway, public domain).
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { openWall, openWindow } from '../core/open-walls.js';
import { addAirBox, addLongSkylight, addRoofPipe, hangTiltingGate, slabWithHoles } from './hall-parts.js';
import {
  FASCIA_FOOT,
  HALL_GATE,
  HALL_GATES,
  HALL_SKYLIGHTS,
  HALL_WINDOWS,
  NEW_HALL,
} from './new-hall-plan.js';

/** The surfaces outside. */
export const HALL_LOOK = {
  brick: paint('#80494a', { kind: 6 }),
  sheets: paint('#a7b3b6', { roughness: 0.7 }),
  ribs: paint('#98a5a9', { roughness: 0.7 }),
  pale: paint('#c9cdca', { roughness: 0.75 }),
  white: paint('#e8e6dd'),
  yellow: paint('#d9b13a'),
  wood: paint('#a3987c', { kind: 1 }),
  dark: paint('#3a3230'),
  plinth: paint('#4f5c66', { kind: 5 }),
  newFelt: paint('#5e666c', { kind: 5, roughness: 1 }),
  oldFelt: paint('#8b8d8c', { kind: 5, roughness: 1 }),
  zinc: paint('#9aa7aa', { roughness: 0.6, metalness: 0.2, side: 2 }),
  glass: paint('#d8d0a6', { transparent: true, opacity: 0.62, roughness: 0.35, side: 2, depthWrite: false }),
  darkGlass: paint('#2f3b40', { roughness: 0.12 }),
};

/** How far below the floor the walls go. */
const HALL_DEEP = -0.7;

/**
 * Two bands of soot that the smoke from the pipes left on the light roof.
 *
 * @param {Object} build - builder from createBuilder
 */
function sootOnRoof(build) {
  const map = canvasTexture(256, 256, (c) => {
    const shade = c.createRadialGradient(128, 128, 6, 128, 128, 126);
    shade.addColorStop(0, 'rgba(38,32,34,.72)');
    shade.addColorStop(0.35, 'rgba(48,42,44,.34)');
    shade.addColorStop(1, 'rgba(60,54,54,0)');
    c.fillStyle = shade;
    c.fillRect(0, 0, 256, 256);
  });
  const soot = standardMaterial({ map, transparent: true, depthWrite: false, roughness: 1 });
  for (const [X, Z] of [
    [-4.7, -1.4],
    [-25, -0.9],
  ])
    build.add(new THREE.PlaneGeometry(6.5, 5), soot, X, NEW_HALL.top + 0.012, Z, -Math.PI / 2);
}

/**
 * The front: brick with gates and windows, and grey sheets with ribs above.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} clear - glass that one can see through from near by
 */
function raiseFront(build, clear) {
  const { brick, sheets, ribs, white, yellow, wood, dark, darkGlass } = HALL_LOOK;
  const { long, wide, top, joint } = NEW_HALL;
  const { width, height } = HALL_GATE;
  const at = -wide - 0.03;
  const holes = [
    ...HALL_GATES.map(({ at: X }) => [X - width / 2, X + width / 2, 0, height]),
    ...HALL_WINDOWS.filter(({ isRoom }) => !isRoom).map((w) => [
      w.at - w.width / 2,
      w.at + w.width / 2,
      w.y0,
      w.y1,
    ]),
  ];
  const line = { side: 'l', at, from: -long, to: long, bottom: HALL_DEEP, top: FASCIA_FOOT };
  openWall(build, { ...line, openings: holes }, [{ material: brick, thickness: 0.1, offset: 0 }]);
  build.box(2 * long + 0.3, top - FASCIA_FOOT, 0.12, sheets, 0, FASCIA_FOOT, at - 0.08);
  for (let X = -long; X <= long; X += 0.42)
    build.box(0.05, top - FASCIA_FOOT - 0.06, 0.03, ribs, X, FASCIA_FOOT + 0.02, at - 0.15);
  build.box(2 * long + 0.5, 0.12, 0.3, dark, 0, top - 0.02, at - 0.02);
  build.box(2 * long + 0.3, 0.08, 0.2, white, 0, FASCIA_FOOT - 0.06, at - 0.06);
  for (const X of [-long + 0.02, joint, long - 0.02])
    build.box(0.24, top + 0.6, 0.12, white, X, -0.6, at - 0.1);
  for (const gate of HALL_GATES)
    hangTiltingGate(
      build,
      [gate.at, at - 0.05],
      { width, height, out: -1, isOpen: gate.isOpen },
      { wood, trim: gate.isOpen ? paint('#cfc7ae') : paint('#b7ab8c'), dark, glass: darkGlass },
    );
  for (const { at: X, width: w, y0, y1, columns, crossBars, isRoom } of HALL_WINDOWS) {
    const look = { trim: white, columns, crossBars, depth: 0.1, sill: false };
    openWindow(
      build,
      'l',
      [X - w / 2, X + w / 2, y0, y1],
      at - 0.05,
      -1,
      isRoom ? look : { ...look, glass: clear },
    );
    if (isRoom && y0 > 2) build.box(w + 0.1, y0 - 2.1, 0.05, yellow, X, 2.02, at - 0.07);
  }
  // the white doors among the yellow panels
  build.box(1, 2.1, 0.08, white, 12.75, 0, at - 0.04);
  build.box(0.8, 1.9, 0.09, yellow, 12.75, 0.05, at - 0.05);
}

/**
 * The gable towards the south: three fields of stripes between white bands, and a crane that swings out from the wall.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseStripedGable(build) {
  const { white, plinth, dark } = HALL_LOOK;
  const { long, wide, top } = NEW_HALL;
  const X = -long - 0.03;
  const [yellow, pink] = [paint('#d5c98a', { kind: 5 }), paint('#c9a29a', { kind: 5 })];
  build.box(0.1, 6.8, 2 * wide + 0.12, white, X, HALL_DEEP, 0);
  build.box(0.14, 0.75 - HALL_DEEP, 2 * wide + 0.14, plinth, X, HALL_DEEP, 0);
  const field = (2 * wide - 0.3) / 3;
  const band = (top - 0.95) / 4;
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 4; k++)
      build.box(
        0.03,
        band - 0.24,
        field - 0.28,
        k % 2 ? yellow : pink,
        X - 0.05,
        0.88 + k * band,
        (i - 1) * field,
      );
  build.box(0.3, 0.12, 2 * wide + 0.3, dark, X + 0.06, top - 0.02, 0);
  // the arm turns on a post, with a stay to its end
  const rust = paint('#7a3f34', { roughness: 0.8 });
  const Z = 11.2;
  build.box(0.12, 5.2, 0.12, rust, X - 0.2, 0, Z);
  build.box(3.4, 0.16, 0.1, rust, X - 1.8, 5.05, Z);
  build.box(3.6, 0.05, 0.05, rust, X - 1.65, 3.9, Z, 0, 0, -0.62);
  build.box(0.02, 1.6, 0.02, dark, X - 3.2, 3.45, Z);
  build.box(0.1, 0.2, 0.06, dark, X - 3.2, 3.25, Z);
}

/**
 * The outside of the whole hall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} clear - glass that one can see through from near by
 */
export function raiseNewHall(build, clear) {
  const { pale, ribs, newFelt, oldFelt, zinc, glass, dark, plinth } = HALL_LOOK;
  const { long, wide, top, joint, ceiling } = NEW_HALL;
  raiseFront(build, clear);
  raiseStripedGable(build);
  build.box(2 * long, top - HALL_DEEP, 0.1, pale, 0, HALL_DEEP, wide + 0.03);
  build.box(0.1, top - HALL_DEEP, 2 * wide, pale, long + 0.03, HALL_DEEP, 0);
  for (let X = -long; X <= long; X += 0.84) build.box(0.04, top, 0.03, ribs, X, 0, wide + 0.09);
  for (let Z = -wide; Z <= wide; Z += 0.84) build.box(0.03, top, 0.04, ribs, long + 0.09, 0, Z);
  build.box(2 * long + 0.06, 0.4, 0.13, plinth, 0, -0.2, wide + 0.04);
  build.box(2 * long + 0.4, 0.14, 0.3, zinc, 0, top - 0.03, wide);
  build.box(0.3, 0.14, 2 * wide + 0.2, zinc, long, top - 0.03, 0);
  const holes = HALL_SKYLIGHTS;
  slabWithHoles(build, newFelt, [joint, long, -wide, wide], [ceiling + 0.06, top], holes);
  slabWithHoles(build, oldFelt, [-long, joint, -wide, wide], [ceiling + 0.06, top], holes);
  build.box(0.24, 0.1, 2 * wide, zinc, joint, top - 0.02, 0);
  for (const place of holes) addLongSkylight(build, place, top, { glass, frame: zinc });
  sootOnRoof(build);
  for (const [X, Z, w, h] of [
    [22.9, -0.4, 0.9, 1.5],
    [-5.3, -4.9, 0.95, 1.5],
    [-7.2, -4.7, 0.8, 0.55],
    [-25.3, -4.7, 0.95, 1.5],
    [-27.2, -4.5, 0.8, 0.55],
    [-4.7, 8.2, 0.95, 1.5],
    [-24.5, 8.2, 0.95, 1.5],
  ])
    addAirBox(build, [X, Z, top], [w, h], zinc);
  for (const [X, Z, r, h] of [
    [24.9, 1, 0.13, 2.1],
    [-5, -1.8, 0.24, 1.6],
    [-3.7, -1.9, 0.26, 0.7],
    [-25.4, -1.5, 0.24, 1.6],
    [-24.1, -1.6, 0.26, 0.7],
  ])
    addRoofPipe(build, [X, Z, top], [r, h], h > 1 ? zinc : dark);
}
