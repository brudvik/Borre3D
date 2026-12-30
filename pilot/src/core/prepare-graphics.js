/**
 * @file Prepares the graphics card before the model is shown. Making its programs is what takes longest on most
 * machines. The browser makes many at the same time as long as nobody asks about them, so all are ordered first, and
 * three.js is told what is in them when they are done.
 */
import { compactGeometry } from './compact-geometry.js';
import { announceStep } from './loading-screen.js';
import { camera, renderer, scene } from './stage.js';

/** Milliseconds of work before the loading screen is drawn again. */
const WORK_TIME = 90;

/** How many objects are prepared at a time. For each time, three.js looks for lamps in the whole scene. */
const BATCH = 40;

/** The text on the loading screen. */
const LIGHTING_STEP = 'Tenner lys og kaster skygger …';

/**
 * One object for each program the graphics card may need: for every material, with and without many copies.
 */
function objectsToPrepare() {
  const found = new Map();
  scene.traverse((object) => {
    for (const material of [object.material ?? []].flat())
      found.set(`${material.uuid} ${!!object.isInstancedMesh}`, object);
  });
  return [...new Set(found.values())];
}

/**
 * Orders the programs of some objects. three.js asks for the uniforms at once, and the browser would have to finish
 * the program to answer. It is told that there are none, and `readUniforms` corrects that later.
 *
 * @param {WebGLRenderingContext} gl - the context
 * @param {THREE.Object3D[]} objects - from objectsToPrepare
 */
function orderPrograms(gl, objects) {
  const ask = gl.getProgramParameter;
  gl.getProgramParameter = (program, name) => (name == gl.ACTIVE_UNIFORMS ? 0 : ask.call(gl, program, name));
  // three.js prepares all that is found by going through the scene, so it is only shown these
  scene.traverse = (visit) => objects.forEach(visit);
  try {
    renderer.compile(scene, camera);
  } finally {
    delete scene.traverse;
    delete gl.getProgramParameter;
  }
}

/**
 * Tells three.js which uniforms the finished programs have, and reports programs that could not be made.
 *
 * @param {WebGLRenderingContext} gl - the context
 * @param {THREE.Object3D[]} objects - from objectsToPrepare
 */
function readUniforms(gl, objects) {
  for (const made of renderer.info.programs) {
    if (!gl.getProgramParameter(made.program, gl.LINK_STATUS))
      console.error(`The program ${made.name} could not be made: ${gl.getProgramInfoLog(made.program)}`);
    const known = made.getUniforms();
    Object.assign(known, new known.constructor(gl, made.program));
  }
  for (const material of new Set(objects.flatMap((object) => object.material))) {
    const prepared = renderer.properties.get(material);
    if (!prepared.currentProgram) continue;
    const { seq, constructor } = prepared.currentProgram.getUniforms();
    prepared.uniformsList = constructor.seqWithValue(seq, prepared.uniforms);
  }
}

/**
 * Makes all programs.
 *
 * @param {number} from - how much of the building was done before, 0..1
 */
export async function prepareGraphics(from) {
  compactGeometry();
  const gl = renderer.getContext();
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const show = (part) => announceStep(LIGHTING_STEP, from + (0.98 - from) * part);
  const objects = objectsToPrepare();
  const isChecking = renderer.debug.checkShaderErrors;
  renderer.debug.checkShaderErrors = false;
  let started = 0;
  for (let i = 0; i < objects.length; i += BATCH) {
    if (performance.now() - started > WORK_TIME) {
      await show((0.3 * i) / objects.length);
      started = performance.now();
    }
    orderPrograms(gl, objects.slice(i, i + BATCH));
  }
  renderer.debug.checkShaderErrors = isChecking;
  const isDone = ({ program }) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
  const { programs } = renderer.info;
  for (let done = 0; parallel && done < programs.length && !gl.isContextLost();) {
    done = programs.filter(isDone).length;
    await show(0.3 + (0.7 * done) / programs.length);
  }
  if (!gl.isContextLost()) readUniforms(gl, objects);
}
