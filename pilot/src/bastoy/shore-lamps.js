/**
 * @file The lights for the ships, on Bastøy and Østenskjær. After dark they shine over the fjord, and go out for a
 * moment at fixed times, so that a skipper knows which light is seen.
 */
import { scene, camera } from '../core/stage.js';
import { canvasTexture } from '../core/materials.js';
import { sharedUniforms } from '../shading/uniforms.js';

/** The lamps are lit when there is less daylight than this. */
const LAMPS_LIT = 0.55;

/** How far in front of the lens the glow is drawn, so that the lantern does not hide it, in metres. */
const GLOW_AHEAD = 1.6;

/** All the lamps: the glow, where it is, how many seconds one round takes, and when it is dark. */
const shoreLamps = [];

/** Seconds since the start. */
let lampClock = 0;

/**
 * Lights a lamp for the ships.
 *
 * @param {Object} lamp - `at` in metres east and north and above the sea, `round` in seconds, and `dark`, with pairs
 *   of when it goes out and for how long
 */
export function lightShoreLamp({ at: [x, y, z], round, dark }) {
  const map = canvasTexture(64, 64, (c) => {
    const glow = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.14, 'rgba(255,244,214,.9)');
    glow.addColorStop(0.35, 'rgba(255,226,170,.22)');
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, 64, 64);
  });
  const material = new THREE.SpriteMaterial({
    ...{ map, transparent: true, depthWrite: false, fog: false },
    blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Sprite(material);
  glow.visible = false;
  scene.add(glow);
  shoreLamps.push({ glow, place: new THREE.Vector3(x, z, -y), round, dark });
}

/**
 * Shows the lamps for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateShoreLamps(dt) {
  lampClock += dt;
  const strength = Math.min(1, Math.max(0, (LAMPS_LIT - sharedUniforms.daylight.value) * 4));
  for (const { glow, place, round, dark } of shoreLamps) {
    const now = lampClock % round;
    glow.visible = strength > 0 && !dark.some(([from, long]) => now >= from && now < from + long);
    if (!glow.visible) continue;
    const towards = camera.position.clone().sub(place);
    const away = towards.length();
    glow.position
      .copy(place)
      .addScaledVector(towards.normalize(), Math.min(GLOW_AHEAD + away * 0.05, away * 0.5));
    glow.scale.setScalar(Math.max(2.4, away * 0.034));
    glow.material.opacity = strength;
  }
}
