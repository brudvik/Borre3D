/**
 * @file Borre church inside, as it was after the restoration in 1928. The church is always open, and the lamps are lit
 * when it gets dark.
 */
import { smoothstep } from '../../core/helpers.js';
import { sunLight } from '../../core/stage.js';
import { state } from '../../core/state.js';
import { timeOfDay } from '../../hud/time-of-day.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { churchUniforms } from '../../shading/church-light.js';
import { sharedUniforms, skyUniforms, sunDirection } from '../../shading/uniforms.js';
import { weather } from '../../weather/conditions.js';
import { hangAngel, hangShip } from './church-angel.js';
import { furnishChancel } from './church-chancel.js';
import { buildChurchGallery } from './church-gallery.js';
import { buildInnerWindows } from './church-glass.js';
import { candleFlame, hangBorreCross, hangChurchLamps } from './church-lamps.js';
import { setFlames } from './church-chandelier.js';
import { buildChurchOrgan } from './church-organ.js';
import { buildChurchPews } from './church-pews.js';
import { churchPlace, insideChurch } from './church-plan.js';
import { buildChurchPorch } from './church-porch.js';
import { buildChurchStove, buildPulpit } from './church-pulpit.js';
import { buildSacristy } from './church-sacristy.js';
import {
  blockChurchWalls,
  buildChancelCeiling,
  buildChurchWalls,
  buildNaveCeiling,
  layChurchFloors,
} from './church-shell.js';

/** Metres from the middle of the church when what is inside is drawn. */
const SEEN_WITHIN = 30;

/** The rooms, and the glass in their windows. */
let church = null;

/**
 * Builds the rooms of the church.
 *
 * @param {THREE.Texture} glassMap - picture of the stained glass
 */
export function buildChurchRooms(glassMap) {
  const house = createOpenHouse('kirken', churchPlace(), { door: '#3b2b24' }, () => true);
  house.isShown = () => Math.hypot(state.x - churchPlace()[0], state.y - churchPlace()[1]) < SEEN_WITHIN;
  const build = house.inner;
  buildChurchWalls(build);
  layChurchFloors(house);
  buildNaveCeiling(build);
  buildChancelCeiling(build);
  buildChurchPorch(house);
  buildChurchGallery(house);
  buildChurchOrgan(house);
  buildChurchPews(house);
  buildPulpit(house);
  buildChurchStove(house);
  furnishChancel(house, candleFlame(build));
  hangAngel(build);
  hangShip(build);
  hangBorreCross(build);
  hangChurchLamps(build);
  buildSacristy(house);
  blockChurchWalls(house);
  const glass = buildInnerWindows(house, glassMap);
  house.finish();
  house.inside.updateMatrixWorld(true);
  churchUniforms.uChurch.value.copy(house.inside.matrixWorld).invert();
  churchUniforms.uGlass.value = glassMap;
  church = { house, glass };
}

/** How much the lamps give now: a little by day, all in the evening, and less late at night, for the moon. */
function lampLevel() {
  const daylight = sharedUniforms.daylight.value;
  const evening =
    timeOfDay > 12 ? 1 - smoothstep(22, 23, timeOfDay) : 1 - (1 - smoothstep(4.5, 5.5, timeOfDay));
  return 0.3 + (0.12 + 0.58 * evening) * (1 - daylight);
}

/**
 * Lets the light in the church follow the sun, the moon and the weather. Once for each frame.
 */
export function updateChurchLight() {
  if (!church?.house.inside.visible) return;
  const daylight = sharedUniforms.daylight.value;
  const isMoon = skyUniforms.sunDir.value.y < -0.0436;
  const level = lampLevel();
  setFlames(1.2 + 3.2 * level);
  const { uPaneLight, uLampLight, uBounce, uSunIn, uSunBoost, uBeam, uChurch } = churchUniforms;
  uSunIn.value.copy(sunDirection).transformDirection(uChurch.value);
  const comesIn = Math.max(0, uSunIn.value.z);
  const sky = weather.sky * daylight;
  uPaneLight.value.setRGB(1.25 * sky + 0.015, 1.4 * sky + 0.022, 1.5 * sky + 0.042);
  uLampLight.value.setRGB(1, 0.6, 0.29).multiplyScalar(1.7 * level);
  uBounce.value.setRGB(1, 0.72, 0.45).multiplyScalar(0.17 * level);
  uBounce.value.r += 0.135 * sky + 0.006;
  uBounce.value.g += 0.138 * sky + 0.008;
  uBounce.value.b += 0.14 * sky + 0.014;
  const { color, intensity } = sunLight;
  // sunlight on the floor lights up the rest of the room
  for (const part of ['r', 'g', 'b'])
    uBounce.value[part] += color[part] * intensity * comesIn * (isMoon ? 0.05 : 0.045);
  uSunBoost.value = isMoon ? 2.6 : 1.5;
  uBeam.value.copy(color).multiplyScalar(intensity * (isMoon ? 0.125 : 0.16));
  const glow = 0.95 * sky;
  church.glass.emissive.setRGB(glow + 0.05, glow + 0.075, glow + 0.13);
}

/**
 * What the shadow map covers when the visitor is in the church, so that the edges of the light are sharp.
 *
 * @returns {?{middle: THREE.Vector3, reach: number}} nothing when the visitor is elsewhere
 */
export function churchShadowView() {
  if (!church || !insideChurch(state.x, state.y)) return null;
  const { house } = church;
  return { middle: house.inside.localToWorld(new THREE.Vector3(3.5, 2.5, 0)), reach: 17.5 };
}
