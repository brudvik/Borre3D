/**
 * @file Soft shade where surfaces meet: below eaves, in corners, under cars and benches, and where a wall meets the
 * ground. Less of the sky reaches such places.
 *
 * The frame is drawn to a texture together with its depth. For each point, some points around it are looked up, both
 * very near and some metres away, and those that rise above its surface take away light. This is done at half the size
 * of the screen, smoothed without crossing edges, and laid over the picture.
 */

import { MIRROR_GLSL, aimMirror, mirrorUniforms } from './mirror.js';

/** Points that are looked up around each point. */
const LOOKUPS = { desktop: 18, mobile: 9 };

/** Draws one triangle strip over the whole target. */
const FLAT_VERTEX = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';

/** Distances from the camera, and how they are kept in two colours. */
const DISTANCE_GLSL = `
  varying vec2 v;
  uniform sampler2D depthMap;
  // half the width and height of the view one metre away, and the near and far plane
  uniform vec4 lens;
  float distanceAt(vec2 p) {
    return lens.z * lens.w / (lens.w - texture2D(depthMap, p).r * (lens.w - lens.z));
  }
  vec2 pack(float d) {
    float k = clamp(log2(d * 10.) / 18., 0., 1.) * 255.;
    return vec2(floor(k) / 255., fract(k));
  }
  float unpack(vec2 k) {
    return exp2((k.x * 255. + k.y) / 255. * 18.) / 10.;
  }
`;

/** How much light is taken from each point. */
const SHADE_GLSL = `
  ${DISTANCE_GLSL}
  uniform vec2 pixel;
  vec3 place(vec2 p, float d) {
    return vec3((p * 2. - 1.) * lens.xy * d, -d);
  }
  // the middle of a pixel in the picture. A point between two pixels would get the depth of either of them
  vec2 middle(vec2 p) {
    return (floor(p / pixel) + .5) * pixel;
  }
  void main() {
    vec2 c = middle(v);
    float d = distanceAt(c);
    float fade = 1. - smoothstep(110., 320., d);
    if (fade <= 0.) {
      gl_FragColor = vec4(1., pack(d), 1.);
      return;
    }
    vec3 P = place(c, d);
    // the surface is found from the neighbour that is nearest in depth, so that edges stay sharp
    vec2 px = vec2(pixel.x, 0.), py = vec2(0., pixel.y);
    float l = distanceAt(c - px), r = distanceAt(c + px), b = distanceAt(c - py), t = distanceAt(c + py);
    vec3 X = abs(l - d) < abs(r - d) ? P - place(c - px, l) : place(c + px, r) - P;
    vec3 Y = abs(b - d) < abs(t - d) ? P - place(c - py, b) : place(c + py, t) - P;
    vec3 N = normalize(cross(X, Y));
    float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
    float lost = 0., bias = .008 + .0013 * d;
    for (int i = 0; i < LOOKUPS; i++) {
      float k = (float(i) + .5) / float(LOOKUPS), a = float(i) * 2.39996 + turn;
      float turnOf = mod(float(i), 3.), reach = turnOf < .5 ? .45 : turnOf < 1.5 ? 1.7 : 5.5;
      float wide = min(reach / (2. * lens.y * d), .3) * sqrt(k);
      vec2 q = middle(c + vec2(cos(a) * lens.y / lens.x, sin(a)) * wide);
      if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) continue;
      vec3 w = place(q, distanceAt(q)) - P;
      float vv = dot(w, w), near = max(0., 1. - vv / (reach * reach));
      lost += near * max(0., dot(w, N) - bias) / sqrt(vv + .0004);
    }
    gl_FragColor = vec4(max(.16, exp(-4.4 * lost * fade / float(LOOKUPS))), pack(d), 1.);
  }
`;

/** Smooths along one direction and follows the slope of the surface, but not between things at different distances. */
const SMOOTH_GLSL = `
  ${DISTANCE_GLSL}
  uniform sampler2D shadeMap;
  uniform vec2 along;
  void main() {
    vec4 c = texture2D(shadeMap, v);
    float d = unpack(c.gb), sum = c.r, all = 1.;
    float before = d - unpack(texture2D(shadeMap, v - along).gb), after = unpack(texture2D(shadeMap, v + along).gb) - d;
    float slope = abs(before) < abs(after) ? before : after;
    for (int i = -4; i <= 4; i++) {
      if (i == 0) continue;
      vec4 s = texture2D(shadeMap, v + along * float(i));
      float k = exp(-float(i * i) * .11) * max(0., 1. - abs(unpack(s.gb) - d - slope * float(i)) / (.02 * d + .06));
      sum += s.r * k;
      all += k;
    }
    gl_FragColor = vec4(sum / all, c.gb, 1.);
  }
`;

/** Lays the shade over the picture. Surfaces in full sun lose less, for their light does not come from the sky. */
const LAY_GLSL = `
  ${DISTANCE_GLSL}
  uniform sampler2D shadeMap;
  uniform sampler2D picture;
  uniform vec2 halfSize;
  uniform vec2 haze;
  ${MIRROR_GLSL}
  void main() {
    float d = distanceAt(v), sum = 0., all = 0.;
    vec2 p = v * halfSize - .5, i = floor(p), f = p - i;
    for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
      vec2 o = vec2(float(x), float(y));
      vec4 s = texture2D(shadeMap, (i + o + .5) / halfSize);
      vec2 w = mix(1. - f, f, o);
      float k = (w.x * w.y + .001) * (max(0., 1. - abs(unpack(s.gb) - d) / (.03 * d + .08)) + .0005);
      sum += s.r * k;
      all += k;
    }
    vec3 c = texture2D(picture, v).rgb;
    float shade = mix(sum / all, 1., smoothstep(haze.x, haze.y, d));
    shade = mix(shade, 1., smoothstep(.7, 1., max(c.r, c.g)) * .25);
    // light comes through leaves and grass
    shade = mix(shade, 1., smoothstep(1.04, 1.3, (c.g + .02) / (max(c.r, c.b) + .02)) * .62);
    c *= mix(vec3(shade), vec3(1.), vec3(0., .02, .07) * (1. - shade));
    gl_FragColor = vec4(mirrored(c, d), 1.);
  }
`;

/**
 * Makes the drawing of frames with shade in the corners.
 *
 * @param {THREE.WebGLRenderer} webgl - renderer
 * @param {boolean} isLight - fewer lookups, for phones and tablets
 * @returns {?function(THREE.Scene, THREE.Camera): void} draws a frame; null when the browser cannot do it
 */
export function createCornerShade(webgl, isLight) {
  if (!webgl.capabilities.isWebGL2) return null;
  const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const flatScene = new THREE.Scene().add(quad);
  const lens = { value: new THREE.Vector4() };
  const depthMap = { value: null };
  const flatPass = (fragmentShader, uniforms) =>
    new THREE.ShaderMaterial({
      uniforms: { lens, depthMap, ...uniforms },
      defines: { LOOKUPS: isLight ? LOOKUPS.mobile : LOOKUPS.desktop },
      vertexShader: FLAT_VERTEX,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
  const shadePass = flatPass(SHADE_GLSL, { pixel: { value: new THREE.Vector2() } });
  const smoothPass = flatPass(SMOOTH_GLSL, {
    shadeMap: { value: null },
    along: { value: new THREE.Vector2() },
  });
  const layPass = flatPass(LAY_GLSL, {
    ...mirrorUniforms,
    shadeMap: { value: null },
    picture: { value: null },
    halfSize: { value: new THREE.Vector2() },
    haze: { value: new THREE.Vector2() },
  });
  const size = new THREE.Vector2();
  let frame = null;
  let halves = [];

  /** Makes the textures again when the window has a new size. */
  const resize = () => {
    webgl.getDrawingBufferSize(size);
    if (frame?.width == size.x && frame.height == size.y) return;
    for (const old of [frame, ...halves]) old?.dispose();
    frame = new THREE.WebGLMultisampleRenderTarget(size.x, size.y, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      encoding: THREE.sRGBEncoding,
    });
    frame.depthTexture = new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType);
    const nearest = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
    halves = [0, 1].map(
      () => new THREE.WebGLRenderTarget(Math.ceil(size.x / 2), Math.ceil(size.y / 2), nearest),
    );
  };

  /** Runs one pass over the whole target. */
  const draw = (target, material) => {
    quad.material = material;
    webgl.setRenderTarget(target);
    webgl.render(flatScene, flatCamera);
  };

  return (scene, camera) => {
    resize();
    webgl.setRenderTarget(frame);
    webgl.render(scene, camera);
    const high = Math.tan((camera.fov * Math.PI) / 360) / camera.zoom;
    lens.value.set(high * camera.aspect, high, camera.near, camera.far);
    depthMap.value = frame.depthTexture;
    shadePass.uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    draw(halves[0], shadePass);
    const [{ width, height }] = halves;
    const { shadeMap, along } = smoothPass.uniforms;
    shadeMap.value = halves[0].texture;
    along.value.set(1 / width, 0);
    draw(halves[1], smoothPass);
    shadeMap.value = halves[1].texture;
    along.value.set(0, 1 / height);
    draw(halves[0], smoothPass);
    const { uniforms } = layPass;
    uniforms.shadeMap.value = halves[0].texture;
    uniforms.picture.value = frame.texture;
    uniforms.halfSize.value.set(width, height);
    uniforms.haze.value.set(scene.fog.near, scene.fog.far);
    aimMirror(camera);
    draw(null, layPass);
  };
}
