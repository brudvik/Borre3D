/**
 * @file Start-up: builds the world, opens the address the visitor asked for, and starts drawing.
 */
import { norwegianTime } from './core/norwegian-time.js';
import { handAngles } from './railway/station-clock.js';
import { canContribute, initContribute } from './contribute/contribute.js';
import { byId } from './core/helpers.js';
import { endLoading } from './core/loading-screen.js';
import { obstacles } from './core/meshes.js';
import { prepareGraphics } from './core/prepare-graphics.js';
import { buildNearbyHouses, builtTiles } from './houses/nearby-houses.js';
import { herds } from './life/livestock.js';
import { renderer, scene, view } from './core/stage.js';
import { state } from './core/state.js';
import { groundHeight } from './core/terrain.js';
import { goToHouse, initHousePicking, selectHouse } from './hud/house-card.js';
import { findHouse, pickHouse } from './hud/house-picking.js';
import { initGraphicsSwitch } from './hud/graphics-quality.js';
import { setTimeOfDay, timeOfDay } from './hud/time-of-day.js';
import { initHud, initPlayButton, initToolbar } from './hud/toolbar.js';
import { initJoystick } from './input/joystick.js';
import { initKeyboard } from './input/keyboard.js';
import { initPointerInput } from './input/pointer.js';
import { crossingBells } from './sound/crossing-bell.js';
import { mainLineTrain } from './railway/main-line-train.js';
import { train } from './railway/moving-train.js';
import { renderFrame } from './render-loop.js';
import { ambience } from './sound/ambience.js';
import { harbourSounds } from './sound/harbour-sound.js';
import { strokesLeft } from './sound/church-bell.js';
import { surfaceAt } from './sound/ground-surface.js';
import { initSound } from './sound/sound-engine.js';
import { ferry } from './ferry/ferry.js';
import { initFerryRide } from './ferry/ferry-riding.js';
import { initFerryWaiting } from './ferry/ferry-waiting.js';
import { initCutterRide } from './boats/cutter-riding.js';
import { initMotorBoatRide } from './boats/motor-boat-riding.js';
import { motorBoat } from './boats/motor-boat.js';
import { cutter } from './boats/school-cutter.js';
import { bus } from './bus/moving-bus.js';
import { cars } from './traffic/traffic.js';
import { gait } from './visitor/gait.js';
import { HOUSES, isFree } from './visitor/collision.js';
import { setFlying, toggleFlight } from './visitor/flight.js';
import { keys } from './visitor/movement.js';
import { PLACES, goToPlace } from './visitor/places.js';
import { weather } from './weather/conditions.js';
import { drops } from './weather/rain.js';
import { initWeather, setWeather } from './weather/weather.js';
import { resizeView, showPhoto } from './visitor/view.js';
import { buildWorld } from './world.js';

/** Time of day when the model opens, in hours. */
const START_TIME = 16.5;

/**
 * Opens the address after `#`: the aerial photo, a free position (`@x,y,direction,pitch,height`), a house number
 * (`BORRE-009`) or the name of a place.
 *
 * @param {string} address - the text after `#`
 */
function openAddress(address) {
  if (address == 'flyfoto') showPhoto(true);
  else if (address[0] == '@') {
    const [x, y, direction, pitch, height] = address.slice(1).split(',').map(Number);
    PLACES.here = [x, y, direction, pitch || 0, height];
    goToPlace('here');
  } else if (findHouse(address)) goToHouse(findHouse(address));
  else goToPlace(address in PLACES ? address : 'krysset');
}

/**
 * Sets the clock from `?kl=` in the address, or to the default time.
 */
function openTime() {
  const hours = parseFloat(new URLSearchParams(location.search).get('kl'));
  setTimeOfDay(hours >= 0 && hours <= 24 ? hours : START_TIME, true);
}

/**
 * Puts the visitor on the ground at a point. Used by the browser tests.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} direction - compass direction in degrees
 * @param {number} [pitch] - view up or down in degrees
 */
function standAt(x, y, direction, pitch = 0) {
  state.orbiting = false;
  state.hover = 0;
  setFlying(false, true);
  state.x = x;
  state.y = y;
  state.yaw = (-direction * Math.PI) / 180;
  state.pitch = (pitch * Math.PI) / 180;
}

/**
 * Refreshes a card that was opened before the server had answered, so that it gets the button for sending in.
 */
function refreshCard() {
  const card = byId('house-card');
  if (canContribute && !card.hidden) selectHouse(findHouse(card.dataset.house));
}

/**
 * Covers the model with a message, and a button that loads the page again.
 *
 * @param {string} message - what happened
 */
function offerReload(message) {
  document.getElementById('loading')?.remove();
  const box = document.createElement('div');
  box.id = 'loading';
  box.innerHTML = `<div>${message} <button>Last inn på nytt</button></div>`;
  box.querySelector('button').onclick = () => location.reload();
  document.body.append(box);
}

/**
 * Explains what happened if the browser takes the graphics memory back, which phones do when they need it.
 */
function watchGraphicsMemory() {
  view.addEventListener('webglcontextlost', () => {
    // the shapes were only on the graphics card, so nothing can be drawn again before the page is loaded
    state.ready = false;
    offerReload('Mobilen trengte minnet til noe annet.');
  });
}

/**
 * Opens the model at the right place and time, once the world is built.
 */
async function openModel() {
  openAddress(location.hash.slice(1));
  openTime();
  initWeather();
  buildNearbyHouses(new THREE.Vector3(state.x, 0, -state.y), Infinity);
  await prepareGraphics(0.36);
  state.ready = true;
  // the first frame takes longer than the others
  requestAnimationFrame(() => requestAnimationFrame(endLoading));
  setTimeout(() => (byId('hint').style.opacity = 0), 14000);
  window.pilot = testApi;
}

/** What the browser tests may use. */
const testApi = {
  scene,
  state,
  obstacles,
  houses: HOUSES,
  places: PLACES,
  keys,
  info: renderer.info,
  selectHouse,
  builtTiles,
  goToHouse,
  goToPlace,
  pickHouse,
  groundHeight,
  isFree,
  toggleFlight,
  setTimeOfDay,
  standAt,
  timeOfDay: () => timeOfDay,
  gait,
  train,
  mainLineTrain,
  crossingBells,
  cars,
  bus,
  ferry,
  cutter,
  motorBoat,
  strokesLeft,
  ambience,
  harbourSounds,
  surfaceAt,
  weather,
  setWeather,
  isRaining: () => drops.visible,
  herds,
  stationClock: () => handAngles(norwegianTime()),
};

initPointerInput();
initKeyboard();
initJoystick();
initToolbar();
initPlayButton();
initSound();
initFerryRide();
initFerryWaiting();
initCutterRide();
initMotorBoatRide();
initHud();
initGraphicsSwitch();
initHousePicking();
watchGraphicsMemory();
initContribute().then(refreshCard);
resizeView();
buildWorld()
  .then(openModel)
  .catch((error) => {
    console.error(error);
    offerReload('Modellen kunne ikke åpnes.');
  });
requestAnimationFrame(renderFrame);
