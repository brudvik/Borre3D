/**
 * @file Mutable state shared between modules.
 */

/**
 * State that several modules change. ES imports are read-only, so shared values live on this object.
 */
export const state = {
  /** Seed of the random generator. */
  randomSeed: 11,
  /** Render target of the current environment map. */
  environmentTarget: null,
  /** The two grass carpets: village and park. */
  grassFields: null,
  /** Close-up of the Start memorial. */
  startMemorialMap: null,
  /** Height above eye level in metres, while flying or landing. */
  hover: 0,
  /** True while the visitor flies. */
  flying: false,
  /** Height of the eyes above sea level while flying. */
  flightHeight: 0,
  /** Height the flight glides towards. */
  flightTarget: 0,
  /** Flight speed east, north and up. */
  velocity: [0, 0, 0],
  /** Walking speed east and north, in metres per second. */
  walkVelocity: [0, 0],
  /** True while the visitor is in one of the houses that are open. */
  isIndoors: false,
  /** Centre of the overview, metres east. */
  orbitX: -30,
  /** Centre of the overview, metres north. */
  orbitY: -10,
  /** Visitor's position, metres east. */
  x: 22,
  /** Visitor's position, metres north. */
  y: -24,
  /** Direction of view in radians, counter-clockwise from north. */
  yaw: 0,
  /** View up or down in radians. */
  pitch: 0,
  /** True while the place is seen from the air. */
  orbiting: false,
  /** Angle of the overview camera. */
  orbitAngle: 2.3,
  /** Distance to the overview camera. */
  orbitDistance: 150,
  /** True while the aerial photo is compared with the model. */
  photoMode: false,
  /** Height of the eyes above sea level. */
  eyeHeight: 1.7,
  /** Height of what the feet stand on, or null in the air and in a vehicle. */
  feet: null,
  /** Where a visitor who rides in a vehicle is, or null. */
  passenger: null,
  /** Height of the eyes while stepping down from a vehicle, or null. */
  stepDown: null,
  /** True while the day passes by itself. */
  timeRunning: false,
  /** True when the world is built. */
  ready: false,
  /** Measures the first frames, to find slow machines. */
  frameProbe: { n: 0, t: 0 },
  /** Where and when the pointer went down. */
  pressed: null,
};
