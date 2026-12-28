/**
 * @file What is behind the windows of the train: a saloon with benches in the coaches, and bare walls elsewhere.
 *
 * The saloon follows photos of wooden local coaches (litra Co4c, 1951 and 1954, Norsk Jernbanemuseum). They are black
 * and white, so the colours are assumed.
 */
import { PANE_GLSL, GLASS_OPTIONS } from './glass.js';

/** The direction of the eye seen from the window. Vehicles stand upright, so it is found without derivatives. */
const DIRECTION_GLSL = `
  vec3 intoTrain(vec3 eye) {
    vec3 into = -normalize(vWorldNormal);
    vec3 right = normalize(cross(into, vec3(0., 1., 0.)) + vec3(1e-4, 0., 0.));
    return vec3(dot(eye, right), eye.y, max(dot(eye, into), .02));
  }
`;

/** A cab, a vestibule or a guard's van: painted walls, a ceiling and nothing else. */
const BARE_GLSL = `
  vec3 roomBehind(vec3 eye, float lamp) {
    vec3 d = intoTrain(eye);
    float wall = 1.8 / d.z;
    float roof = ((d.y > 0. ? 1.2 : -.95) - paneAt.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y);
    vec3 p = vec3(paneAt, 0.) + d * min(wall, roof);
    vec3 c = roof < wall ? (d.y > 0. ? vec3(.60, .59, .53) : vec3(.12, .06, .04))
      : mix(vec3(.17, .09, .05), vec3(.46, .43, .35), step(0., p.y));
    vec3 q = p - vec3(0., 1., .9);
    return c * (vec3(1., .60, .28) * lamp * (.25 + .8 / (1. + dot(q, q)))
      + vec3(.80, .92, 1.) * daylight * .22 / (1. + p.z * p.z * .5));
  }
`;

/**
 * The saloon of a coach: benches on both sides of an aisle, racks above the windows, and an arched ceiling. Heights are
 * from the lower edge of the windows.
 *
 * @param {number} pitch - metres from one pair of windows to the next
 * @param {number} end - metres from the middle of the coach to the end wall of the saloon
 * @param {number} sill - height of the lower edge of the windows
 */
const saloon = (pitch, end, sill) => `
  const float PITCH = ${pitch.toFixed(4)};
  const float SALOON_END = ${end.toFixed(3)};
  const float SILL = ${sill.toFixed(3)};
  const float WIDTH = 2.9;
  /** Is there a bench this far across the coach? Three seats on one side of the aisle, and two on the other. */
  float isBench(float z, float side) {
    float across = side > 0. ? z : WIDTH - z;
    return step(.04, across) * step(across, 1.36) + step(1.90, across) * step(across, WIDTH - .04);
  }
  float archAt(float z) { return 1.24 + .46 * sin(clamp(z / WIDTH, 0., 1.) * 3.1416); }
  vec3 roomBehind(vec3 eye, float lamp) {
    float side = vPlace.z > 0. ? 1. : -1.;
    vec3 d = intoTrain(eye);
    d.x = abs(d.x) < 1e-3 ? 1e-3 : d.x;
    d.y = abs(d.y) < 1e-3 ? 1e-3 : d.y;
    vec3 o = vec3(vPlace.x * side, vPlace.y - SILL, 0.);
    float fine = 1. - smoothstep(10., 30., distance(vWorld, cameraPosition));
    vec3 wood = vec3(.16, .075, .035), paint = vec3(.55, .52, .43), hide = vec3(.17, .070, .035);
    vec3 metal = vec3(.50, .50, .47);
    // the wall opposite, with its windows, and the end walls
    float t = WIDTH / d.z, tx = (SALOON_END * sign(d.x) - o.x) / d.x;
    vec3 p = o + d * t, c, glow = vec3(0.);
    float x = abs(p.x - PITCH * floor(p.x / PITCH + .5));
    c = mix(wood, paint, step(-.06, p.y));
    c = mix(c, wood, step(x, .57) * step(-.06, p.y) * step(p.y, 1.04));
    float pane = step(.035, x) * step(x, .50) * step(0., p.y) * step(p.y, .98);
    glow = pane * daylight * mix(vec3(.10, .15, .06), vec3(.50, .60, .70), smoothstep(-.02, .06, d.y));
    c *= 1. - .9 * pane;
    if (tx > 0. && tx < t) {
      t = tx;
      p = o + d * t;
      c = mix(wood, paint, step(-.06, p.y) * step(p.y, 1.2));
      c = mix(c, wood * .5, step(abs(p.z - 1.6), .32));
      glow = vec3(0.);
    }
    // the ceiling is an arch, found in a few steps; the floor and the seats are flat
    if (d.y > 0.) {
      float ty = (1.4 - o.y) / d.y;
      for (int i = 0; i < 3; i++) ty = (archAt(o.z + d.z * ty) - o.y) / d.y;
      if (ty < t) {
        t = ty;
        p = o + d * t;
        float rib = abs(fract(p.x / PITCH) - .5) * PITCH;
        c = vec3(.66, .65, .60) * mix(1., .62, step(rib, .02) * fine);
        vec2 globe = vec2(p.x - PITCH * floor(p.x / PITCH + .5), p.z - WIDTH * .5);
        glow = vec3(1., .72, .40) * lamp * 1.6 * (1. - smoothstep(.08, .13, length(globe)));
      }
      // rods of the luggage racks
      float tr = (1.08 - o.y) / d.y;
      vec3 r = o + d * tr;
      if (tr > 0. && tr < t && min(r.z, WIDTH - r.z) < .40) {
        float rod = mix(.4, step(fract(r.z * 16.), .4), fine);
        c = mix(c, metal, rod);
        glow *= 1. - rod;
      }
    } else {
      float seat = (-.46 - o.y) / d.y, ground = (-.91 - o.y) / d.y;
      vec3 q = o + d * seat;
      if (seat < t && isBench(q.z, side) > .5) {
        t = seat;
        c = hide;
        glow = vec3(0.);
      } else if (ground < t) {
        t = ground;
        c = vec3(.13, .045, .030);
        glow = vec3(0.);
      }
    }
    // backs of the benches, two for each pair of windows
    float gap = PITCH * .5, way = sign(d.x);
    float k = (floor(o.x / gap - .5) + (way > 0. ? 1. : 0.) + .5) * gap;
    for (int i = 0; i < 6; i++) {
      float tb = (k - o.x) / d.x;
      if (tb > t) break;
      vec3 q = o + d * tb;
      if (q.y < .20 && tb > 0. && abs(k) < SALOON_END && isBench(q.z, side) > .5) {
        t = tb;
        float across = side > 0. ? q.z : WIDTH - q.z;
        // a metal frame along the top, and a handle by the aisle
        float edge = max(step(.175, q.y), step(abs(across - 1.63), .30) * step(.02, q.y));
        c = mix(hide * (.85 + .3 * smoothstep(-.4, .2, q.y)), metal, edge * fine);
        glow = vec3(0.);
        break;
      }
      k += gap * way;
    }
    p = o + d * t;
    // a lamp for each pair of windows, and daylight from both sides
    vec3 q = p - vec3(PITCH * floor(p.x / PITCH + .5), 1.45, WIDTH * .5);
    float side2 = min(p.z, WIDTH - p.z);
    vec3 light = vec3(1., .62, .30) * lamp * (.30 + 1.1 / (1. + 1.4 * dot(q, q)))
      + vec3(.86, .94, 1.) * daylight * (.20 + .22 / (1. + side2 * side2 * 2.));
    vec2 rim = vec2(paneSize.x * .5 - abs(paneAt.x), min(paneAt.y, paneSize.y - paneAt.y));
    return (c * light + glow) * mix(.45, 1., smoothstep(0., .05, min(rim.x, rim.y)));
  }
`;

/** Options for patchMaterial: glass with no furniture behind it. */
export const BARE_GLASS_OPTIONS = { ...GLASS_OPTIONS, fragmentHead: PANE_GLSL + DIRECTION_GLSL + BARE_GLSL };

/**
 * Options for patchMaterial: glass in the side of a coach. Its long side must lie along the x axis, middle at 0.
 *
 * @param {number} pitch - metres from one pair of windows to the next
 * @param {number} end - metres from the middle of the coach to the end wall of the saloon
 * @param {number} sill - height of the lower edge of the windows
 */
export const coachGlassOptions = (pitch, end, sill) => ({
  ...GLASS_OPTIONS,
  fragmentHead: PANE_GLSL + DIRECTION_GLSL + saloon(pitch, end, sill),
});
