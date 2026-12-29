/**
 * @file The model is fast enough at the heaviest places.
 */
export default async function ({ wait, check }) {
  const MINIMUM = 30;
  for (const place of [
    'haugene',
    'krysset',
    'herredshuset',
    'glassmaleri',
    'kirkerommet',
    'borreparken',
    'steinbrygga',
    'borrevannet',
    'aasgaardstrand',
    'havna',
    'havneplassen',
    'fotballbanen',
    'torget',
    'storgata',
  ]) {
    document.querySelector(`[data-place=${place}]`).click();
    await wait(300);
    const start = performance.now();
    let frames = 0;
    await new Promise((done) => {
      const count = () => {
        frames++;
        if (performance.now() - start < 2000) requestAnimationFrame(count);
        else done();
      };
      count();
    });
    const rate = (frames / (performance.now() - start)) * 1000;
    check(place, rate >= MINIMUM, `${rate.toFixed(0)} frames per second`);
  }
}
