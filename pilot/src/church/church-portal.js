/**
 * @file The west door of Borre church: a niche with a frame of red-brown granite, the lamb with its banner over the
 * cornice, two stars, and a lantern. The dark stones of the arch, which are bare today, are under plaster in 1950.
 *
 * Drawn after close photographs from 2026. A photo from 1950 (Riksantikvaren, A078-0004) and a slide from 1964 (Olden,
 * PA_AMO_1_115) show the same things between the branches.
 */
import { lightOutdoorLamp } from '../core/outdoor-lamps.js';
import { figureShape } from '../monuments/cast-figures.js';
import { carvedStar, fromTheWest, withGrain } from './carved-faces.js';
import { hangLantern } from './church-lantern.js';
import { buildSideLeaves } from './oak-door.js';
import { CORNICE_HIGH, layCornice, layFootAndStep, redGranite, setDoorFrame } from './portal-stones.js';
import { churchPlace, PORTAL_NICHE } from './rooms/church-plan.js';
import { OUTER_DOOR } from './rooms/church-porch.js';
import { flatWall, nicheOutline, rectangle, reveal } from './rooms/church-shapes.js';

/** The face of the west wall. */
const WEST_FACE = -15.9;

/**
 * Builds the niche with everything in it. The leaf that opens belongs to the rooms inside.
 *
 * @param {Object} build - builder from createBuilder, standing where the church stands
 * @param {THREE.Material} plaster - of the walls
 */
export function buildPortal(build, plaster) {
  const { Z, half, low, top } = OUTER_DOOR;
  const { back, spring } = PORTAL_NICHE;
  const niche = nicheOutline(PORTAL_NICHE);
  build.add(reveal('g', WEST_FACE, niche, back, niche), plaster, 0, 0, 0);
  build.add(flatWall('g', back, niche, [rectangle(Z - half, Z + half, low, top)]), plaster, 0, 0, 0);
  const front = fromTheWest(build, back, Z);
  const deep = back - WEST_FACE;
  setDoorFrame(front, { half, low, top });
  layCornice(front, { half: PORTAL_NICHE.half, y: spring - CORNICE_HIGH, deep });
  layFootAndStep(front, { half: PORTAL_NICHE.half, low, deep });
  // the leaves stand a little way in from the frame
  buildSideLeaves(fromTheWest(build, back + 0.08, Z), half, low, top - low - 0.02);
  front.add(withGrain(figureShape('lamb-frame'), 0.9), redGranite, 0, spring + 0.006, 0);
  for (const e of [-1, 1]) {
    const disc = new THREE.CylinderGeometry(0.074, 0.082, 0.03, 24).rotateX(Math.PI / 2);
    front.add(disc, redGranite, e * 0.735, spring + 0.22, 0.015);
    front.add(carvedStar(0.078, 0.026), redGranite, e * 0.735, spring + 0.22, 0.031);
  }
  const [, up, out] = hangLantern(front, 0, 4.92, deep);
  const [x, y, ground, angle] = churchPlace();
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const X = WEST_FACE - out;
  lightOutdoorLamp([x + cos * X + sin * Z, y + sin * X - cos * Z, ground + up]);
}
