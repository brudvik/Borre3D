/**
 * @file Draws all cars and lorries on the ferries and the quays. Those of one kind are drawn at once.
 */
import { linearColour, standardMaterial } from '../core/materials.js';
import { scene } from '../core/stage.js';
import { headlights } from '../outdoors/car-model.js';
import { VEHICLE_SIZE, vehicleShape } from './lorry-model.js';

/** The most vehicles of one kind that are drawn. */
const MOST = 40;

/** The meshes of each kind of vehicle, and how many are shown in this frame. */
const pool = {};

/** Where a vehicle is put. */
const vehicleDummy = new THREE.Object3D();

/** Colours that were asked for, in linear light. */
const vehicleTints = new Map();

/** Builds the shapes. */
export function buildVehiclePool() {
  const paints = {
    tinted: standardMaterial({ vertexColors: true, roughness: 0.34, envMapIntensity: 0.8 }),
    shiny: standardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.45, envMapIntensity: 1 }),
    dull: standardMaterial({ vertexColors: true, roughness: 0.9 }),
    lamps: headlights,
  };
  for (const type of Object.keys(VEHICLE_SIZE)) {
    const shape = vehicleShape(type);
    const meshes = Object.keys(paints).map((name) => {
      const mesh = new THREE.InstancedMesh(shape[name], paints[name], MOST);
      mesh.castShadow = name != 'lamps';
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      if (name == 'tinted')
        mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3).fill(1), 3);
      scene.add(mesh);
      return mesh;
    });
    pool[type] = { meshes, shown: 0 };
  }
}

/** Starts a new frame with no vehicles. */
export function clearVehicles() {
  for (const kind of Object.values(pool)) kind.shown = 0;
}

/**
 * Shows a vehicle in this frame.
 *
 * @param {Object} vehicle - its `type` and `colour`
 * @param {Object} pose - `x`, `y`, `z`, `angle` and `tilt`, how much the front is lifted, in radians
 */
export function showVehicle({ type, colour }, { x, y, z, angle, tilt }) {
  const kind = pool[type];
  if (kind.shown == MOST) return;
  vehicleDummy.position.set(x, z, -y);
  vehicleDummy.rotation.set(0, angle, tilt);
  vehicleDummy.updateMatrix();
  if (!vehicleTints.has(colour)) vehicleTints.set(colour, linearColour(colour));
  for (const mesh of kind.meshes) mesh.setMatrixAt(kind.shown, vehicleDummy.matrix);
  kind.meshes[0].setColorAt(kind.shown, vehicleTints.get(colour));
  kind.shown++;
}

/** Ends the frame, and sends the places to the graphics card. */
export function flushVehicles() {
  for (const { meshes, shown } of Object.values(pool))
    for (const mesh of meshes) {
      mesh.count = shown;
      mesh.visible = shown > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
}
