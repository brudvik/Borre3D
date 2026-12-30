/**
 * @file The fountain in the pond in Lystlunden: drops that rise in a jet and are carried to one side as they fall.
 *
 * The height and the shape are from a colour photo of 1958 by Normann. The place is the white dot in the aerial photo
 * of 18 May 1964.
 */
import { linearColour } from '../core/materials.js';
import { scene } from '../core/stage.js';
import { state } from '../core/state.js';

/** Metres east and north, and height of the water. */
const JET = { at: [1831.5, 3927.5], level: 3.12, high: 5.4 };

/** Drops in the air. */
const JET_DROPS = 1500;

/** Metres that a drop gains in speed each second. */
const FALL = 9.81;

/** The drops: three numbers for each, metres from the mouth of the jet. */
const places = new Float32Array(JET_DROPS * 3);

/** What is special for each drop: when it leaves, how fast, and which way. */
const flights = [];

/** The drops in the scene. */
let spray = null;

/** A soft, round drop. */
function dropPicture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const c = canvas.getContext('2d');
  const glow = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Turns the fountain on.
 *
 * @param {Function} random - from createRandom
 */
export function startPondFountain(random) {
  for (let i = 0; i < JET_DROPS; i++) {
    const speed = Math.sqrt(2 * FALL * JET.high) * (0.78 + 0.22 * random() ** 0.6);
    const turn = random() * Math.PI * 2;
    const spread = 0.42 * random();
    flights.push([random(), speed, Math.cos(turn) * spread, Math.sin(turn) * spread]);
  }
  const drops = new THREE.BufferGeometry();
  drops.setAttribute('position', new THREE.BufferAttribute(places, 3));
  spray = new THREE.Points(
    drops,
    new THREE.PointsMaterial({
      ...{ size: 0.13, map: dropPicture(), transparent: true, opacity: 0.55, depthWrite: false },
      color: linearColour('#f4f8fa'),
    }),
  );
  spray.position.set(JET.at[0], JET.level, -JET.at[1]);
  spray.frustumCulled = false;
  scene.add(spray);
}

/**
 * Moves the drops while the visitor is near enough to see them.
 *
 * @param {number} time - seconds
 */
export function runPondFountain(time) {
  spray.visible = Math.hypot(state.x - JET.at[0], state.y - JET.at[1]) < 400;
  if (!spray.visible) return;
  flights.forEach(([start, speed, east, north], i) => {
    const whole = (2 * speed) / FALL;
    const gone = (time + start * whole) % whole;
    // the wind takes the drops when they slow down
    const drift = 0.22 * gone * gone;
    places[i * 3] = east * gone + drift;
    places[i * 3 + 1] = speed * gone - (FALL / 2) * gone * gone;
    places[i * 3 + 2] = -(north * gone + drift * 0.3);
  });
  spray.geometry.attributes.position.needsUpdate = true;
}
