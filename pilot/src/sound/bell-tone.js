/**
 * @file The tone of a small bell with an electric hammer, made by calculation.
 */

/** The tones of a small bowl of steel: how many times higher than the lowest, how strong, and seconds until faint. */
const PARTIALS = [
  [1, 0.55, 0.5],
  [2.02, 0.3, 0.62],
  [2.74, 1, 0.4],
  [5.2, 0.55, 0.22],
  [8.1, 0.28, 0.11],
  [11.6, 0.14, 0.06],
];

/** Length of a stroke in seconds. */
const STROKE_LENGTH = 1.1;

/**
 * One stroke of the bell.
 *
 * @param {number} rate - samples in a second
 * @param {number} pitch - the lowest tone in hertz
 * @returns {Float32Array} the samples, from -1 to 1
 */
export function bellStroke(rate, pitch) {
  const samples = new Float32Array(Math.round(rate * STROKE_LENGTH));
  let loudest = 0;
  for (let i = 0; i < samples.length; i++) {
    const time = i / rate;
    let value = 0;
    for (const [ratio, strength, fade] of PARTIALS)
      value += strength * Math.exp((-4 * time) / fade) * Math.sin(2 * Math.PI * pitch * ratio * time);
    // the hammer touches the bowl for a moment, and the end is silent
    samples[i] = value * Math.min(1, time / 0.0012) * Math.min(1, (STROKE_LENGTH - time) / 0.05);
    loudest = Math.max(loudest, Math.abs(samples[i]));
  }
  return samples.map((value) => value / loudest);
}
