/**
 * @file What is behind the windows of a school around 1960: a classroom with a blackboard, desks and chairs.
 *
 * The room is imagined, and follows what was usual: the light falls from the left of the pupils, so the blackboard
 * hangs on the wall to the left of someone who looks in. The desks are for two, with chairs of plywood on steel tubes.
 */
import { CURTAIN_GLSL, GLASS_OPTIONS, PANE_GLSL } from './glass.js';

/** Colours of what hangs on the walls. `u` is metres from the blackboard, and `z` from the windows. */
const WALLS_GLSL = `
  vec3 classroomWall(float y) {
    vec3 paint = mix(vec3(.30, .37, .29), vec3(.68, .64, .50), step(1.25, y));
    return mix(paint, vec3(.16, .10, .06), max(step(y, .10), step(abs(y - 1.25), .02)));
  }
  vec3 blackboardWall(float y, float z) {
    vec3 c = classroomWall(y);
    vec2 q = vec2(z - DEEP * .52, y - 1.52);
    vec2 a = abs(q);
    c = mix(c, vec3(.30, .19, .10), step(a.x, 1.96) * step(a.y, .66));
    float board = step(a.x, 1.90) * step(a.y, .60);
    // three leaves, with writing in chalk on two of them
    float line = floor(q.y / .12);
    float text = step(.55, fract(q.y / .12)) * step(.42, texture2D(noiseMap, vec2(q.x * .9, line * .137)).r)
      * step(.4, fract(q.x * 17. + sin(q.x * 41.) * .4)) * step(abs(q.y), .42) * step(q.x, .5) * step(-1.7, q.x);
    vec3 slate = vec3(.028, .045, .038) + vec3(.03) * texture2D(noiseMap, q * .4).r + text * .22;
    c = mix(c, mix(slate, vec3(.20, .13, .07), step(abs(a.x - .95), .012)), board);
    c = mix(c, vec3(.34, .22, .12), step(a.x, 1.96) * step(abs(q.y + .68), .025));
    // a map on a roller by the windows
    vec2 m = vec2(z - .72, y - 1.62);
    float land = step(.5, texture2D(noiseMap, m * .55 + .21).r + .14 * sin(m.x * 6.));
    c = mix(c, mix(vec3(.34, .50, .56), vec3(.55, .52, .28), land), step(abs(m.x), .40) * step(abs(m.y), .55));
    return mix(c, vec3(.10, .07, .05), step(abs(m.x), .43) * step(abs(abs(m.y) - .56), .015));
  }
  vec3 corridorWall(float y, float u, float size) {
    vec3 c = classroomWall(y);
    c = mix(c, vec3(.42, .29, .16), step(abs(u - size + .95), .47) * step(y, 2.06));
    // posters in a row
    float k = floor(u / 1.55), x = fract(u / 1.55) * 1.55 - .78;
    float hang = step(abs(x), .30) * step(abs(y - 1.78), .38) * step(u, size - 1.9) * step(1.4, u);
    vec3 sheet = vec3(.66, .62, .48) * (.55 + .6 * texture2D(noiseMap, vec2(x + k * .37, y) * .12).g);
    return mix(c, sheet, hang);
  }
  vec3 rearWall(float y, float z) {
    vec3 c = classroomWall(y);
    float shelf = step(abs(z - DEEP * .5), 1.5) * step(y, 1.85);
    vec3 cupboard = vec3(.38, .25, .13) * mix(1., .4, step(abs(fract((z - DEEP * .5) / .75) - .5), .012));
    return mix(c, cupboard, shelf);
  }
`;

/**
 * Sets the room when the window belongs to it. A later room wins over an earlier one.
 *
 * @param {string} axis - as in `lookIn`
 * @param {number[]} room - start and end along the wall
 */
const pickRoom = (axis, [from, to]) =>
  `    if (vPlace.${axis} >= ${from.toFixed(2)}) { first = ${from.toFixed(2)}; last = ${to.toFixed(2)}; }`;

/**
 * Sets the height of the floor when the window is above it.
 *
 * @param {number} floor - metres
 */
const pickFloor = (floor) => `    if (vPlace.y > ${floor.toFixed(2)}) base = ${floor.toFixed(2)};`;

/**
 * Finds what the eye meets in the room.
 *
 * @param {string} axis - `x` or `z`: the direction of the wall with the windows, in the coordinates of the building
 * @param {number[][]} rooms - start and end of each room along the wall, from the lowest
 * @param {number[]} floors - height of each floor, from the lowest
 */
const lookIn = (axis, rooms, floors) => `
  vec3 roomBehind(vec3 eye, float lamp) {
    vec3 into = -normalize(vWorldNormal);
    vec3 right = normalize(cross(into, vec3(0., 1., 0.)) + vec3(1e-4, 0., 0.));
    vec3 view = vec3(dot(eye, right), eye.y, max(dot(eye, into), .02));
    float side = ${axis == 'x' ? 'vPlace.z > 0. ? 1. : -1.' : 'vPlace.x > 0. ? -1. : 1.'};
    float along = vPlace.${axis} * side, first = 0., last = 0.;
${rooms.map((room) => pickRoom(axis, room)).join('\n')}
    float size = last - first;
    float base = ${floors[0].toFixed(2)};
${floors.slice(1).map(pickFloor).join('\n')}
    // u from the blackboard, y from the floor and z from the windows
    vec3 o = vec3(along - (side > 0. ? first : -last), vPlace.y - base, 0.);
    vec3 d = view;
    d.x = abs(d.x) < 1e-3 ? 1e-3 : d.x;
    d.y = abs(d.y) < 1e-3 ? 1e-3 : d.y;
    float t = DEEP / d.z;
    vec3 p = o + d * t, c = corridorWall(p.y, p.x, size), glow = vec3(0.);
    float te = ((d.x > 0. ? size : 0.) - o.x) / d.x;
    if (te < t) {
      t = te;
      p = o + d * t;
      c = d.x > 0. ? rearWall(p.y, p.z) : blackboardWall(p.y, p.z);
    }
    float tf = ((d.y > 0. ? CEILING : 0.) - o.y) / d.y;
    if (tf < t) {
      t = tf;
      p = o + d * t;
      c = d.y > 0. ? vec3(.74, .73, .68) : vec3(.24, .13, .08) * (.85 + .3 * texture2D(noiseMap, p.xz * .3).r);
    }
    // the desk of the teacher
    for (int i = 0; i < 3; i++) {
      float tk = i == 0 ? (.78 - o.y) / d.y : i == 1 ? (1.75 - o.x) / d.x : (DEEP * .5 - o.z) / d.z;
      vec3 q = o + d * tk;
      bool onDesk = q.y < .785 && q.x > 1.05 && q.x < 1.755 && abs(q.z - DEEP * .5 - .7) < .705;
      if (tk > 0. && tk < t && onDesk) {
        t = tk;
        c = vec3(.36, .23, .12) * (i == 0 ? 1.25 : .8);
      }
    }
    // tops of the desks and seats of the chairs
    for (int i = 0; i < 2; i++) {
      float th = ((i == 0 ? .72 : .44) - o.y) / d.y;
      vec3 q = o + d * th;
      if (th < 0. || th > t || q.x < FIRST_ROW || q.x > size - .8 || q.z > DEEP - .7) continue;
      float row = fract((q.x - FIRST_ROW) / ROW) * ROW, across = fract((q.z - .6) / PAIR) * PAIR;
      if (q.z < .6) continue;
      bool isTop = i == 0 && row < .50 && across < 1.2;
      bool isSeat = i == 1 && row > .60 && row < .96 && abs(abs(across - .6) - .29) < .19;
      if (isTop || isSeat) {
        t = th;
        c = isTop ? vec3(.56, .40, .22) : vec3(.44, .29, .15);
        // a book or a sheet of paper here and there
        vec2 cell = vec2(floor((q.x - FIRST_ROW) / ROW), floor((q.z - .6) / PAIR) * 2. + step(.6, across));
        float lies = step(.45, fract(sin(dot(cell, vec2(12.9, 78.2))) * 437.5));
        float sheet = lies * step(abs(row - .27), .13) * step(abs(abs(across - .6) - .3), .1);
        c = mix(c, vec3(.74, .72, .64), isTop ? sheet : 0.);
      }
    }
    // the front of each desk, the backs of the chairs, and the steel tubes below them
    for (int i = 0; i < 18; i++) {
      float row = floor(float(i) * .5), back = mod(float(i), 2.);
      float at = FIRST_ROW + row * ROW + (back > .5 ? .97 : .04);
      if (at > size - .8) break;
      float tb = (at - o.x) / d.x;
      vec3 q = o + d * tb;
      if (tb < 0. || tb > t || q.z < .6 || q.z > DEEP - .7 || q.y > .85) continue;
      float across = fract((q.z - .6) / PAIR) * PAIR, chair = abs(abs(across - .6) - .29);
      bool wood = back > .5 ? q.y > .60 && q.y < .82 && chair < .19 : q.y > .58 && q.y < .72 && across < 1.2;
      bool steel = back > .5 ? abs(chair - .17) < .013 : q.y < .6 && abs(abs(across - .6) - .56) < .016;
      if (wood || steel) {
        t = tb;
        c = wood ? vec3(.47, .31, .16) : vec3(.22, .24, .24);
      }
    }
    // four globes of white glass
    for (int i = 0; i < 4; i++) {
      vec3 m = vec3(size * (i < 2 ? .3 : .7), CEILING - .55, DEEP * (mod(float(i), 2.) < .5 ? .28 : .72)) - o;
      float near = dot(m, d) / dot(d, d);
      vec3 q = d * near - m;
      if (near > 0. && near < t && dot(q, q) < .026) {
        t = near;
        c = vec3(.85, .84, .78);
        glow = vec3(1., .80, .52) * lamp;
      }
    }
    p = o + d * t;
    vec3 light = vec3(1., .70, .40) * lamp * .7 + vec3(.88, .95, 1.) * daylight * (.13 + .42 / (1. + p.z * p.z * .22));
    c = hangCurtains(c * light + glow, view, lamp);
    vec2 rim = vec2(paneSize.x * .5 - abs(paneAt.x), min(paneAt.y, paneSize.y - paneAt.y));
    return c * mix(.45, 1., smoothstep(0., .07, min(rim.x, rim.y)));
  }
`;

/**
 * Options for patchMaterial: glass in front of a row of classrooms.
 *
 * @param {Object} plan - `axis`, `rooms` and `floors` as in `lookIn`, and how `deep` and how `high` the rooms are, in
 *   metres
 */
export const classroomGlassOptions = ({ axis, rooms, floors, deep, high = 3 }) => ({
  ...GLASS_OPTIONS,
  fragmentHead: `${PANE_GLSL}${CURTAIN_GLSL}
  const float DEEP = ${deep.toFixed(2)};
  const float CEILING = ${high.toFixed(2)};
  const float FIRST_ROW = 2.5;
  const float ROW = 1.2;
  const float PAIR = 1.85;
${WALLS_GLSL}${lookIn(axis, rooms, floors)}`,
});
