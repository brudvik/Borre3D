/**
 * @file Cars from the years around 1960, with lacquer, chrome and seats. The shapes are in car-shapes.js. They are
 * general shapes, not certain makes.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { patchMaterial } from '../shading/patch-material.js';
import { drawPanels, fitBumper, fitGrille, fitLamps } from './car-fittings.js';
import { edgeArch, fitFreeWings, fitInside, fitWheels } from './car-running-gear.js';
import { CAR_SHAPES } from './car-shapes.js';
import { bendBody, bendCabin } from './car-surfaces.js';

/** Lamps that are lit when it is dark. */
export const headlights = standardMaterial({
  color: linearColour('#d9d6c8'),
  roughness: 0.2,
  emissive: linearColour('#ffe2a8'),
  emissiveIntensity: 0,
});

/** The shapes of saloons. The last figures of the colour decide which one a car gets. */
const SALOON_KINDS = ['boot', 'beetle', 'slope'];

/**
 * The colour of the lacquer below its clear coat, which adds light of its own.
 *
 * @param {string} colour - CSS colour
 */
export function lacquerColour(colour) {
  const deep = linearColour(colour);
  const { h, s, l } = deep.getHSL({});
  return l > 0.95 ? deep : deep.setHSL(h, Math.min(1, s * 1.3), l * 0.6);
}

/** Lacquer by colour. */
const lacquers = new Map();

/**
 * Cellulose lacquer with a polished surface: a dull colour below, and a clear coat that mirrors the sky.
 *
 * @param {string} colour - CSS colour
 */
export function carLacquer(colour) {
  if (!lacquers.has(colour))
    lacquers.set(
      colour,
      patchMaterial(
        new THREE.MeshPhysicalMaterial({
          color: lacquerColour(colour),
          roughness: 0.6,
          metalness: 0,
          envMapIntensity: 0.75,
          clearcoat: 0.85,
          clearcoatRoughness: 0.05,
          side: THREE.DoubleSide,
        }),
      ),
    );
  return lacquers.get(colour);
}

/** Sheets that have been bent, by shape. They are copied for each car. */
const bentShapes = new Map();

/**
 * The sheets of one shape.
 *
 * @param {string} kind - from CAR_SHAPES
 */
function sheetsOf(kind) {
  if (!bentShapes.has(kind))
    bentShapes.set(kind, { body: bendBody(CAR_SHAPES[kind]), cabin: bendCabin(CAR_SHAPES[kind].cabin) });
  return bentShapes.get(kind);
}

/** What does not follow the colour of the car. */
const trimPaints = () => ({
  glass: paint('#1d2a2c', {
    roughness: 0.04,
    metalness: 0,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  }),
  chrome: paint('#9b9d9e', { roughness: 0.12, metalness: 0.95, envMapIntensity: 1 }),
  rubber: paint('#1c1b1b', { roughness: 0.85 }),
  under: paint('#121212'),
  gap: paint('#141312', { roughness: 1, side: 2 }),
  red: paint('#8c1712', { roughness: 0.18 }),
  plate: paint('#eceadf', { roughness: 0.5 }),
  letters: paint('#1c1b19'),
  ivory: carLacquer('#e2dcc6'),
  headlights,
});

/** Seats in different cars. */
const SEATS = ['#6b3a2e', '#4b4a44', '#7c6a4c', '#3f4c55'];

/**
 * Builds a car. The front points along x, and it stands on the ground at 0.
 *
 * @param {string} type - `van` or `car`
 * @param {string} colour - CSS colour
 * @param {?THREE.Group} group - where to put it; leave it out to use `build`
 * @param {Object} [build] - from createBuilder, for cars that never move
 */
export function buildCar(type, colour, group, build) {
  build ??= createBuilder(0, 0, 0, 0);
  const number = parseInt(colour.slice(5), 16);
  const kind = type == 'van' ? 'van' : SALOON_KINDS[number % 3];
  const shape = CAR_SHAPES[kind];
  const { body, cabin } = sheetsOf(kind);
  const lacquer = carLacquer(colour);
  const paints = { ...trimPaints(), lacquer, seat: paint(SEATS[number % 4], { roughness: 0.6 }) };
  const put = (geometry, material) => build.add(geometry.clone(), material, 0, 0, 0);
  put(body.sheet, lacquer);
  for (const cap of body.caps) put(cap, lacquer);
  put(cabin.posts, lacquer);
  // some cars had a roof in ivory
  put(cabin.roof, shape.roofPaint && number % 4 == 1 ? paints.ivory : lacquer);
  for (const { glass, corners, line } of cabin.panes) {
    put(glass, paints.glass);
    put(corners, lacquer);
    put(line, kind == 'beetle' || kind == 'van' ? paints.rubber : paints.chrome);
  }
  const [rear, nose] = body.ends;
  const wide = (x) => Math.abs(body.at(x, 0.62)[2]);
  const [long, broad] = shape.freeWings ? [2.5, 0.8] : [nose - rear - 0.5, 2 * wide(0) - 0.42];
  build.box(long, 0.4, broad, paints.under, (nose + rear) / 2, 0.25, 0);
  // the floor lets no light in between the wheels
  build.box(shape.wheels[1] - shape.wheels[0] - 0.84, 0.03, 2 * wide(0) - 0.05, paints.under, 0.02, 0.29, 0);
  const tracks = shape.wheels.map((hub) => (shape.freeWings ? 0.665 : wide(hub) - 0.105));
  fitWheels(build, shape, tracks, paints);
  if (shape.freeWings) fitFreeWings(build, shape, paints);
  else for (const hub of shape.wheels) edgeArch(build, hub, wide(hub) - 0.012, lacquer);
  fitLamps(
    build,
    shape.freeWings
      ? { front: [1.69, 0.66, 0.6], back: [-1.72, 0.66, 0.62], size: 0.085 }
      : {
          front: [nose - 0.03, type == 'van' ? 0.78 : 0.7, wide(nose - 0.1) - 0.13],
          back: [rear - 0.005, 0.66, wide(rear) - 0.09],
          size: 0.092,
        },
    paints,
  );
  fitBumper(build, nose, shape.freeWings ? 0.7 : wide(nose - 0.3), paints);
  fitBumper(build, rear, shape.freeWings ? 0.7 : wide(rear + 0.3), paints);
  if (shape.grille) fitGrille(build, shape.grille, nose, paints);
  drawPanels(build, shape, body, paints);
  fitInside(build, shape.cabin, type == 'van' ? 4 : 2, paints);
  if (group) build.finish(group);
}
