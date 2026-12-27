/**
 * @file Bloom: bright, warm surfaces leak a little light over their edges.
 */

/**
 * Glow: bright, warm surfaces (windows, the sun) leak a little light over their edges.
 *
 * @param {THREE.WebGLRenderer} webgl - renderer
 */
export function createBloom(webgl) {
  let T = null,
    cloudNoise,
    grain,
    C,
    D,
    b = 0,
    h = 0;
  const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    overlay = new THREE.Scene(),
    plane = new THREE.PlaneGeometry(2, 2),
    quad = new THREE.Mesh(plane);
  quad.frustumCulled = false;
  overlay.add(quad);
  const screenMaterial = (f, u, x = {}) =>
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'varying vec2 v;' + f,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      ...x,
    });
  const brightPass = screenMaterial(
      `
  uniform sampler2D t;
  uniform vec2 d;
  vec3 g(vec2 p) {
    vec3 c = texture2D(t, p).rgb;
    float w = smoothstep(.32, .52, c.r - c.b) * smoothstep(.80, .96, c.r) * smoothstep(.45, .7, c.g);
    return c * w * vec3(1., .82, .5) + max(vec3(0.), c - .965) * 2.;
  }
  void main() {
    gl_FragColor =
      vec4((g(v + d * vec2(-1., -1.)) + g(v + d * vec2(1., -1.)) + g(v + d * vec2(-1., 1.))
      + g(v + d)) * .25, 1.);
  }
`,
      { t: { value: null }, d: { value: new THREE.Vector2() } },
    ),
    blurPass = screenMaterial(
      `
  uniform sampler2D t;
  uniform vec2 d;
  void main() {
    vec3 c = texture2D(t, v).rgb * .196;
    c += (texture2D(t, v + d * 1.41).rgb + texture2D(t, v - d * 1.41).rgb) * .297;
    c += (texture2D(t, v + d * 3.29).rgb + texture2D(t, v - d * 3.29).rgb) * .0945;
    c += (texture2D(t, v + d * 5.2).rgb + texture2D(t, v - d * 5.2).rgb) * .0104;
    gl_FragColor = vec4(c, 1.);
  }
`,
      { t: { value: null }, d: { value: new THREE.Vector2() } },
    ),
    composite = screenMaterial(
      `
  uniform sampler2D a;
  uniform sampler2D b;
  void main() {
    gl_FragColor = vec4(texture2D(a, v).rgb * .50 + texture2D(b, v).rgb * .75, 1.);
  }
`,
      { a: { value: null }, b: { value: null } },
      { blending: THREE.AdditiveBlending, transparent: true },
    ),
    s0 = new THREE.Vector2(),
    o0 = new THREE.Vector2();
  const drawPass = (m, mat) => {
    quad.material = mat;
    webgl.setRenderTarget(m);
    webgl.render(overlay, flatCamera);
  };
  return () => {
    webgl.getDrawingBufferSize(s0);
    if (s0.x != b || s0.y != h) {
      b = s0.x;
      h = s0.y;
      if (T) {
        T.dispose();
        for (const t of [cloudNoise, grain, C, D]) t.dispose();
      }
      T = new THREE.DataTexture(new Uint8Array(b * h * 3), b, h, THREE.RGBFormat);
      T.unpackAlignment = 1;
      T.minFilter = T.magFilter = THREE.LinearFilter;
      T.needsUpdate = true;
      const t = (k) =>
        new THREE.WebGLRenderTarget(Math.max(1, (b / k) | 0), Math.max(1, (h / k) | 0), {
          depthBuffer: false,
        });
      cloudNoise = t(4);
      grain = t(4);
      C = t(12);
      D = t(12);
    }
    webgl.copyFramebufferToTexture(o0, T);
    const sk = webgl.shadowMap.autoUpdate;
    webgl.shadowMap.autoUpdate = false;
    brightPass.uniforms.t.value = T;
    brightPass.uniforms.d.value.set(1 / b, 1 / h);
    drawPass(cloudNoise, brightPass);
    const u = blurPass.uniforms,
      blur = (x, y, k) => {
        u.t.value = x.texture;
        u.d.value.set(k / y.width, 0);
        drawPass(y, blurPass);
        u.t.value = y.texture;
        u.d.value.set(0, k / x.height);
        drawPass(x, blurPass);
      };
    blur(cloudNoise, grain, 1);
    u.t.value = cloudNoise.texture;
    u.d.value.set(1 / C.width, 0);
    drawPass(D, blurPass);
    u.t.value = D.texture;
    u.d.value.set(0, 1 / C.height);
    drawPass(C, blurPass);
    blur(C, D, 1.6);
    composite.uniforms.a.value = cloudNoise.texture;
    composite.uniforms.b.value = C.texture;
    const ac = webgl.autoClear;
    webgl.autoClear = false;
    drawPass(null, composite);
    webgl.autoClear = ac;
    webgl.shadowMap.autoUpdate = sk;
  };
}
