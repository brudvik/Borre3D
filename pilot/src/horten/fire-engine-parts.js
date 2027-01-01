/**
 * @file Parts that the fire engines in Horten share: wheels, wings, lamps, panes, ladders, hoses and lettering.
 *
 * Every function takes the builder of one engine. Its front points along x, and it stands on the ground at 0.
 */
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { carLacquer, headlights } from '../outdoors/car-model.js';

/** The materials of the engines. That they were red is assumed, for the photos are grey. */
export const ENGINE = {
  red: carLacquer('#a3201a'),
  glass: paint('#2b363b', { roughness: 0.1, metalness: 0.3, envMapIntensity: 1.1 }),
  chrome: paint('#b9b9b4', { roughness: 0.2, metalness: 0.85, envMapIntensity: 1 }),
  brass: paint('#a98a45', { roughness: 0.35, metalness: 0.75, envMapIntensity: 1 }),
  rubber: paint('#1c1b1b', { roughness: 0.85 }),
  under: paint('#151414'),
  steel: paint('#a3a7a6', { roughness: 0.45, metalness: 0.5 }),
  wood: paint('#b48d55', { roughness: 0.6 }),
  canvas: paint('#c9bd9c', { roughness: 0.9 }),
  blue: paint('#27549c', { roughness: 0.15, envMapIntensity: 1 }),
  plate: paint('#eceadf', { roughness: 0.5 }),
  tail: paint('#8c1712', { roughness: 0.18 }),
};

/**
 * A wheel with a red rim and a cap of chrome.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - its hub along the engine
 * @param {number} Z - its middle across the engine
 * @param {number} radius - metres
 * @param {number} [wide] - metres, more for a pair of wheels
 */
export function fitEngineWheel(build, X, Z, radius, wide = 0.22) {
  const side = Math.sign(Z);
  const tyre = new THREE.CylinderGeometry(radius, radius, wide, 28);
  build.add(tyre, ENGINE.rubber, X, radius, Z, Math.PI / 2);
  const shoulder = new THREE.TorusGeometry(radius - 0.05, 0.05, 8, 28);
  build.add(shoulder, ENGINE.rubber, X, radius, Z + side * (wide / 2 - 0.01));
  const rim = new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, wide + 0.02, 24);
  build.add(rim, ENGINE.red, X, radius, Z, Math.PI / 2);
  const cap = new THREE.SphereGeometry(radius * 0.26, 14, 8).scale(1, 1, 0.5);
  build.add(cap, ENGINE.chrome, X, radius, Z + side * (wide / 2 + 0.01));
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI) / 3;
    const [u, v] = [Math.cos(turn) * radius * 0.43, Math.sin(turn) * radius * 0.43];
    build.add(
      new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6).rotateX(Math.PI / 2),
      ENGINE.chrome,
      X + u,
      radius + v,
      Z + side * (wide / 2 + 0.015),
    );
  }
}

/**
 * A round wing over a wheel.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - the hub of the wheel
 * @param {number} Z - its middle across the engine
 * @param {number} radius - of the wheel
 * @param {number} [thick] - how round the wing is, in metres
 */
export function fitWing(build, X, Z, radius, thick = 0.16) {
  const arch = new THREE.TorusGeometry(radius + 0.06, thick, 10, 22, Math.PI * 1.02).scale(1, 1, 1.15);
  build.add(arch, ENGINE.red, X, radius + 0.02, Z);
}

/**
 * A round lamp that looks forward, in a ring of chrome.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, Y and Z of the glass
 * @param {number} [size] - radius in metres
 * @param {THREE.Material} [shell] - of the case
 */
export function fitHeadlamp(build, [X, Y, Z], size = 0.12, shell = ENGINE.chrome) {
  const pod = new THREE.SphereGeometry(size, 16, 10).scale(1.3, 1, 1);
  build.add(pod, shell, X - size * 0.5, Y, Z);
  const lens = new THREE.SphereGeometry(size * 0.94, 16, 5, 0, 2 * Math.PI, 0, Math.PI / 2).scale(1, 0.3, 1);
  build.add(lens.rotateZ(-Math.PI / 2), headlights, X + size * 0.62, Y, Z);
  const ring = new THREE.TorusGeometry(size * 0.92, 0.014, 6, 20).rotateY(Math.PI / 2);
  build.add(ring, ENGINE.chrome, X + size * 0.6, Y, Z);
}

/**
 * The blue lamp on the roof.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - along the engine
 * @param {number} roof - its height
 */
export function fitBlueLamp(build, X, roof) {
  build.add(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 16), ENGINE.chrome, X, roof + 0.02, 0);
  build.add(new THREE.CylinderGeometry(0.075, 0.085, 0.13, 16), ENGINE.blue, X, roof + 0.1, 0);
  build.add(new THREE.SphereGeometry(0.075, 14, 8), ENGINE.blue, X, roof + 0.165, 0);
}

/**
 * A ladder that lies on a roof, with rails of wood and rungs.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} span - from and to along the engine
 * @param {number} Y - height of its lower edge
 * @param {number} Z - its middle across the engine
 * @param {number} [wide] - metres
 */
export function layLadder(build, [from, to], Y, Z, wide = 0.42) {
  const middle = (from + to) / 2;
  for (const side of [-1, 1])
    build.box(to - from, 0.085, 0.035, ENGINE.wood, middle, Y, Z + (side * wide) / 2);
  const count = Math.round((to - from) / 0.3);
  for (let i = 0; i < count; i++)
    build.box(0.03, 0.03, wide, ENGINE.wood, from + (i + 0.5) * 0.3, Y + 0.03, Z);
}

/**
 * A hose that is rolled up, with its coupling.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, Y and Z of its middle
 * @param {number} [radius] - metres
 * @param {number} [thick] - width of the hose
 * @param {{canvas: THREE.Material, brass: THREE.Material}} [look] - materials, others for a hose in a room
 */
export function layHoseRoll(build, [X, Y, Z], radius = 0.2, thick = 0.08, look = ENGINE) {
  build.add(new THREE.CylinderGeometry(radius, radius, thick, 20).rotateX(Math.PI / 2), look.canvas, X, Y, Z);
  for (const r of [0.92, 0.62, 0.34])
    for (const side of [-1, 1])
      build.add(new THREE.TorusGeometry(radius * r, 0.012, 4, 20), look.canvas, X, Y, Z + (side * thick) / 2);
  build.add(
    new THREE.CylinderGeometry(0.035, 0.035, thick + 0.03, 10).rotateX(Math.PI / 2),
    look.brass,
    X,
    Y,
    Z,
  );
}

/**
 * A dark line around a door, with a handle of chrome, on both sides of the engine.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} door - from, to, lower and upper edge
 * @param {number} out - half the width of the body
 */
export function drawEngineDoor(build, [from, to, low, high], out) {
  const middle = (from + to) / 2;
  for (const side of [-1, 1]) {
    const Z = side * out;
    for (const X of [from, to]) build.box(0.014, high - low, 0.012, ENGINE.under, X, low, Z);
    for (const Y of [low, high]) build.box(to - from, 0.014, 0.012, ENGINE.under, middle, Y, Z);
    build.box(0.14, 0.025, 0.05, ENGINE.chrome, from + 0.14, low + (high - low) * 0.52, Z + side * 0.02);
  }
}

/**
 * Panes along both sides of a body, each in a thin frame.
 *
 * @param {Object} build - from createBuilder
 * @param {number[][]} panes - from, to, lower and upper edge
 * @param {number} out - half the width of the body
 */
export function fitSidePanes(build, panes, out) {
  for (const [from, to, low, high] of panes)
    for (const side of [-1, 1]) {
      const [X, wide] = [(from + to) / 2, to - from];
      build.box(wide + 0.05, high - low + 0.05, 0.012, ENGINE.rubber, X, low - 0.025, side * (out + 0.001));
      build.box(wide, high - low, 0.014, ENGINE.glass, X, low, side * (out + 0.006));
    }
}

/**
 * A windscreen in two parts that leans back.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X and Y of its middle
 * @param {number[]} size - height, and half the width
 * @param {number} lean - radians
 */
export function fitWindscreen(build, [X, Y], [high, half], lean) {
  for (const side of [-1, 1]) {
    const Z = side * (half / 2 + 0.02);
    build.box(0.02, high + 0.06, half + 0.05, ENGINE.rubber, X, Y - high / 2 - 0.03, Z, 0, 0, lean);
    build.box(0.03, high, half, ENGINE.glass, X + 0.005, Y - high / 2, Z, 0, 0, lean);
  }
}

/**
 * A bumper with a plate for the number. The number is left out, since it is not known.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - its front
 * @param {number} half - half its width
 * @param {THREE.Material} metal - of the bumper
 */
export function fitEngineBumper(build, X, half, metal) {
  build.box(0.06, 0.15, 2 * half, metal, X, 0.48, 0);
  for (const side of [-1, 1]) {
    build.box(0.3, 0.15, 0.05, metal, X - 0.13, 0.48, side * half, 0, -side * 0.35, 0);
    build.box(0.5, 0.08, 0.08, ENGINE.under, X - 0.25, 0.5, side * 0.38);
  }
  build.box(0.015, 0.12, 0.46, ENGINE.plate, X + 0.05, 0.5, -half * 0.55);
}

/** Lettering by text. */
const engineWords = new Map();

/**
 * White lettering on both sides.
 *
 * @param {Object} build - from createBuilder
 * @param {string} text - the words
 * @param {number[]} place - X and Y of the middle
 * @param {number[]} size - width and height
 * @param {number} out - how far out from the middle of the engine
 */
export function letterEngine(build, text, [X, Y], [wide, high], out) {
  if (!engineWords.has(text)) {
    const font = '700 58px Arial,sans-serif';
    const map = signTexture(text, '#8f1b15', '#efe9da', Math.round((96 * wide) / high), 96, font);
    engineWords.set(text, standardMaterial({ map, roughness: 0.4 }));
  }
  for (const side of [-1, 1])
    build.add(
      new THREE.PlaneGeometry(wide, high),
      engineWords.get(text),
      X,
      Y,
      side * out,
      0,
      side < 0 ? Math.PI : 0,
    );
}
