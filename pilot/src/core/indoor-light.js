/**
 * @file Colours for things indoors. Lamps give them a warm glow when it is dark outside and the room is in use.
 */
import { linearColour, standardMaterial } from './materials.js';

/** How much daylight reaches the walls of a room without help from the lamps. */
const DAY_GLOW = 0.1;

/** How much the lamps give at night. */
const LAMP_GLOW = 0.52;

/** A group of rooms with lamps that are lit together: its materials, its globes, and whether the lamps are lit. */
const rooms = new Map();

/**
 * The materials of the rooms with this name.
 *
 * @param {string} name - name of the rooms
 */
function roomMaterials(name) {
  if (!rooms.has(name)) rooms.set(name, { cache: new Map(), globes: [], isLit: true, shown: null });
  return rooms.get(name);
}

/**
 * Paint for things in a room.
 *
 * @param {string} name - name of the rooms, which share their lamps
 * @param {string} colour - CSS colour
 * @param {Object} [options] - settings for the material
 */
export function indoorPaint(name, colour, options = {}) {
  const { cache } = roomMaterials(name);
  const key = colour + JSON.stringify(options);
  if (!cache.has(key))
    cache.set(key, lampLit(standardMaterial({ color: linearColour(colour), glows: 1, ...options })));
  return cache.get(key);
}

/**
 * Lets a material glow like something in lamplight. Needs a colour, or a picture that is also set as `emissiveMap`.
 *
 * @param {THREE.Material} material - material
 */
function lampLit(material) {
  material.emissive.copy(material.color).multiply(new THREE.Color(1, 0.84, 0.62));
  material.emissiveIntensity = DAY_GLOW;
  // time-of-day.js leaves it alone
  material.userData.followsRoom = true;
  return material;
}

/**
 * A picture in a room, such as a notice or the dial of a clock.
 *
 * @param {string} name - name of the rooms, which share their lamps
 * @param {THREE.Texture} map - the picture
 */
export function indoorPicture(name, map) {
  const material = lampLit(standardMaterial({ map, emissiveMap: map, roughness: 0.8, glows: 1 }));
  roomMaterials(name).cache.set(material, material);
  return material;
}

/**
 * Glass of a lamp in a room.
 *
 * @param {string} name - name of the rooms, which share their lamps
 */
export function lampGlobe(name) {
  const { globes } = roomMaterials(name);
  if (!globes.length) {
    globes.push(
      standardMaterial({ color: linearColour('#f4efe0'), emissive: linearColour('#ffdfa8'), glows: 1 }),
    );
    globes[0].userData.followsRoom = true;
  }
  return globes[0];
}

/**
 * Turns the lamps of some rooms on or off. They only light when it is dark outside.
 *
 * @param {string} name - name of the rooms
 * @param {boolean} isLit - are the lamps in use?
 */
export function switchLamps(name, isLit) {
  roomMaterials(name).isLit = isLit;
}

/**
 * Follows the daylight for one frame.
 *
 * @param {number} daylight - 0 at night and 1 by day
 */
export function updateIndoorLight(daylight) {
  for (const room of rooms.values()) {
    const lamps = room.isLit ? 1 - daylight : 0;
    const level = Math.round((DAY_GLOW * daylight + LAMP_GLOW * lamps) * 100) / 100;
    if (level == room.shown) continue;
    room.shown = level;
    for (const material of room.cache.values()) material.emissiveIntensity = level;
    for (const globe of room.globes) globe.emissiveIntensity = 0.1 + 1.7 * lamps;
  }
}
