/**
 * @file What is heard now and then by the sea: gulls that cry where they fly, and ropes that creak where boats lie.
 */
import { state } from '../core/state.js';
import { BERTHS, besideBerth } from '../ferry/berths.js';
import { ferry } from '../ferry/ferry.js';
import { AFLOAT } from '../landmarks/harbour-berths.js';
import { gulls } from '../life/birds.js';
import { weather } from '../weather/conditions.js';
import { placeInSpace, SPEED_OF_SOUND } from './place-in-space.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Seconds for each cry or creak in the recordings, as in `pipeline/harbour_sound.py`. */
const SLOT = 5;

/** The farthest a gull, a boat and a ship are heard, in metres. */
const HEARD = { gull: 230, boat: 24, ship: 70 };

/** How many cries and creaks there have been. Used by the tests. */
export const harbourSounds = { cries: 0, creaks: 0 };

/** Seconds until the next cry and the next creak. */
const wait = { cry: 2, creak: 1 };

/** The slot that was played last, by recording, so that the same one is not heard twice in a row. */
const lastSlot = {};

/** One of the things in a list. */
const anyOf = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * Plays one slot of a recording from a place.
 *
 * @param {string} name - name of the recording
 * @param {number[]} place - metres east, north and up
 * @param {number} reach - metres to where it is half as strong
 * @param {number} strength - how loud it is close by
 */
function playFrom(name, [x, y, z], reach, strength) {
  const sound = soundOutput();
  const buffer = sound && recording(sound.context, name);
  if (!buffer) return;
  const { context } = sound;
  const count = Math.floor(buffer.duration / SLOT + 0.1);
  const slot = ((lastSlot[name] ?? 0) + 1 + Math.floor(Math.random() * (count - 1))) % count;
  lastSlot[name] = slot;
  const source = context.createBufferSource();
  source.buffer = buffer;
  // no two cries or creaks are quite alike
  source.playbackRate.value = 0.94 + Math.random() * 0.12;
  const way = placeInSpace(sound, reach);
  source.connect(way.input);
  const distance = way.move(new THREE.Vector3(x, z, -y), state.isIndoors ? strength * 0.2 : strength);
  source.start(context.currentTime + distance / SPEED_OF_SOUND, slot * SLOT, SLOT - 0.1);
}

/** The gulls that are near enough to be heard. */
const gullsHeard = () => gulls.filter(([x, y]) => Math.hypot(x - state.x, y - state.y) < HEARD.gull);

/** Ropes that are near enough to be heard, each with its recording, its place, its reach and its strength. */
function ropesHeard() {
  const isNear = ([x, y], reach) => Math.hypot(x - state.x, y - state.y) < reach;
  const boats = AFLOAT.filter((boat) => isNear(boat, HEARD.boat));
  const ships = BERTHS.filter((_, i) => ferry.status.some((one) => one && !one.isSailing && one.berth == i))
    .map((berth) => besideBerth(berth, 14, 8))
    .filter((place) => isNear(place, HEARD.ship));
  return [
    ...boats.map(([x, y]) => ['ropes-boat', [x, y, 1.2], 7, 0.22]),
    ...ships.map(([x, y]) => ['ropes-ship', [x, y, 2.4], 16, 0.3]),
  ];
}

/**
 * Lets the gulls cry and the ropes creak for one frame. The boats pull harder at their ropes when it blows.
 *
 * @param {number} dt - time step in seconds
 */
export function updateHarbourSound(dt) {
  if (state.photoMode) return;
  wait.cry -= dt;
  if (wait.cry <= 0) {
    const near = gullsHeard();
    wait.cry = near.length ? 5 + Math.random() * 13 : 1;
    if (near.length) {
      harbourSounds.cries++;
      playFrom('gulls', anyOf(near), 45, 0.4);
    }
  }
  wait.creak -= dt;
  if (wait.creak > 0) return;
  const ropes = ropesHeard();
  const calm = Math.max(0, 1 - weather.wind / 16);
  wait.creak = ropes.length ? 2.5 + Math.random() * (4 + 9 * calm) : 1;
  if (!ropes.length) return;
  harbourSounds.creaks++;
  playFrom(...anyOf(ropes));
}
