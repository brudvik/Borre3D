/**
 * @file The chassis that the factory at Tveiten got from Scania-Vabis, Volvo and Leyland, and the frame of the floor
 * that was welded on it.
 *
 * Widerøe's photos of 17 September 1956 and 14 July 1964 (National Library of Norway, public domain) show rows of bare
 * chassis in the yard. Their measures and colours are estimated, and are not those of one certain make.
 */

/** Measures in metres of VBK's buses, in the form that bus-shapes.js takes. Estimated from photos of model 1958. */
export const COACH = {
  half: 5.2,
  side: 1.25,
  corner: { front: 4.7, back: -4.75 },
  skirt: 0.42,
  belt: 1.42,
  eaves: 2.42,
  roof: 2.95,
  floor: 0.92,
  window: { sill: 1.5, top: 2.3 },
  door: { from: 3.68, to: 4.5, sill: 0.46, top: 2.3 },
  axles: { front: 2.6, back: -2.7 },
  wheel: 0.5,
  roundness: 0.4,
};

/**
 * A straight bar between two points.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the bar
 * @param {number[]} from - X, Y and Z
 * @param {number[]} to - X, Y and Z
 * @param {number} [thick] - metres
 */
export function barBetween(build, material, from, to, thick = 0.035) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const geometry = new THREE.BoxGeometry(thick, thick, a.distanceTo(b));
  const turn = new THREE.Matrix4().lookAt(b, a, new THREE.Vector3(0.02, 1, 0.01));
  geometry.applyMatrix4(turn.setPosition(a.add(b).multiplyScalar(0.5)));
  build.add(geometry, material, 0, 0, 0);
}

/**
 * Two wheels, or four on the driving axle.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {number} X - where the axle is
 * @param {boolean} isDouble - two tyres on each side
 */
function fitCoachWheels({ build, paint }, X, isDouble) {
  const tyre = paint('#1b1b1a', { roughness: 0.95 });
  const rim = paint('#8c9391', { roughness: 0.55 });
  const disc = (radius, depth, material, Z) =>
    build.add(
      new THREE.CylinderGeometry(radius, radius, depth, 20),
      material,
      X,
      COACH.wheel,
      Z,
      Math.PI / 2,
    );
  for (const side of [-1, 1]) {
    for (const Z of isDouble ? [1.03, 0.74] : [1.03]) disc(COACH.wheel, 0.25, tyre, side * Z);
    disc(0.29, 0.02, rim, side * 1.165);
    disc(0.1, 0.09, rim, side * 1.18);
  }
}

/**
 * A chassis as it came from the maker: two long rails, axles, engine, radiator and steering wheel.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {{isDriven: boolean}} [look] - with a box to sit on, for those that were driven here on the road
 */
export function addCoachChassis(work, { isDriven = false } = {}) {
  const { build, paint } = work;
  const { axles, wheel } = COACH;
  const frame = paint('#3d4542', { roughness: 0.7 });
  const engine = paint('#5c7568', { roughness: 0.6 });
  const dark = paint('#232524', { roughness: 0.8 });
  for (const side of [-1, 1]) {
    build.box(9.5, 0.2, 0.07, frame, -0.2, 0.6, side * 0.42);
    for (const X of [axles.front, axles.back]) build.box(1.25, 0.07, 0.08, dark, X, 0.5, side * 0.52);
  }
  for (const X of [-4.8, -3.6, -1.9, -0.6, 0.8, 1.9, 3.2, 4.4])
    build.box(0.09, 0.14, 0.84, frame, X, 0.63, 0);
  for (const X of [axles.front, axles.back]) build.box(0.12, 0.13, 1.9, dark, X, wheel - 0.06, 0);
  build.add(new THREE.SphereGeometry(0.21, 14, 10), dark, axles.back, wheel, 0);
  barBetween(build, dark, [axles.back, wheel, 0], [3, 0.72, 0], 0.075);
  fitCoachWheels(work, axles.front, false);
  fitCoachWheels(work, axles.back, true);
  // engine with gearbox, radiator, tank and battery
  build.box(1.05, 0.5, 0.46, engine, 3.75, 0.62, 0);
  build.box(0.9, 0.14, 0.3, paint('#7a837c', { roughness: 0.5 }), 3.75, 1.12, 0);
  build.box(0.6, 0.3, 0.32, engine, 2.95, 0.6, 0);
  build.box(0.1, 0.62, 0.66, dark, 4.42, 0.62, 0);
  build.box(1, 0.34, 0.46, dark, -0.9, 0.46, -0.75);
  build.box(0.42, 0.26, 0.4, dark, 0.7, 0.5, 0.72);
  // the steering wheel stands up in the air
  barBetween(build, dark, [4.35, 0.78, -0.72], [3.98, 1.62, -0.72], 0.045);
  const wheelRing = new THREE.TorusGeometry(0.24, 0.018, 6, 24);
  build.add(wheelRing, dark, 3.97, 1.63, -0.72, 0, Math.PI / 2, 0);
  if (!isDriven) return;
  build.box(0.4, 0.38, 0.46, paint('#a58a5c'), 3.45, 0.82, -0.72);
}

/**
 * The frame of the floor: bars across the chassis, sills along both sides and, if wanted, plywood on it.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {{plywood: number}} [look] - how much of the floor is laid, from 0 to 1, counted from the back
 */
export function addCoachFloor({ build, paint }, { plywood = 0 } = {}) {
  const { floor, half, side, axles, wheel } = COACH;
  const steel = paint('#8e9495', { metalness: 0.35, roughness: 0.5 });
  const count = 12;
  for (let i = 0; i <= count; i++) {
    const X = -half + 0.25 + (i / count) * (2 * half - 0.5);
    if ([axles.front, axles.back].some((axle) => Math.abs(axle - X) < 0.3)) continue;
    build.box(0.06, 0.07, 2 * side - 0.1, steel, X, floor - 0.1, 0);
    for (const e of [-1, 1]) barBetween(build, steel, [X, 0.66, e * 0.46], [X, floor - 0.1, e * 1.1], 0.04);
  }
  for (const e of [-1, 1]) {
    build.box(2 * half - 0.5, 0.09, 0.05, steel, 0, floor - 0.1, e * (side - 0.05));
    for (const axle of [axles.front, axles.back])
      build.box(1.3, 0.03, 0.42, steel, axle, wheel * 2 + 0.08, e * 1.02);
  }
  if (!plywood) return;
  const long = (2 * half - 0.6) * plywood;
  build.box(
    long,
    0.025,
    2 * side - 0.12,
    paint('#b08e5e', { roughness: 0.85 }),
    -half + 0.3 + long / 2,
    floor,
    0,
  );
}
