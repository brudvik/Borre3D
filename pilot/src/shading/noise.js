/**
 * @file The noise texture behind clouds, water, gravel and plaster.
 */
import { sharedUniforms } from './uniforms.js';

createNoiseTexture();

/**
 * Creates seamless noise, evenly spread over 0..1: red = cloud shapes, green = fine grain.
 */
function createNoiseTexture() {
  let f = 4242;
  const r = () => (f = (f * 16807) % 2147483647) / 2147483647,
    N = 256,
    layer = (c0, n) => {
      const a = new Float32Array(N * N);
      let v = 1;
      for (let o = 0, c = c0; o < n; o++, c *= 2, v *= 0.55) {
        const g = Float32Array.from({ length: c * c }, r);
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++) {
            let u = (x / N) * c,
              w = (y / N) * c;
            const i = u | 0,
              j = w | 0;
            u -= i;
            w -= j;
            u = u * u * (3 - 2 * u);
            w = w * w * (3 - 2 * w);
            const G = (p, quad) => g[(quad % c) * c + (p % c)];
            a[y * N + x] +=
              v *
              ((G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - w) +
                (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * w);
          }
      }
      const s = Array.from(a.keys()).sort((p, quad) => a[p] - a[quad]);
      const b = new Uint8Array(N * N);
      s.forEach((k, i) => (b[k] = (i / (N * N)) * 255));
      return b;
    },
    cloudNoise = layer(4, 5),
    grain = layer(32, 3),
    d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) d.set([cloudNoise[i], grain[i], 0, 255], i * 4);
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  sharedUniforms.noiseMap.value = t;
}
