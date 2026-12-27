/**
 * @file It gets darker after sunset, and changing the time does not leak textures.
 */
export default async function ({ pilot, wait, check }) {
  const context = document.createElement('canvas').getContext('2d');
  context.canvas.width = 64;
  context.canvas.height = 36;
  /** Mean brightness of the ground in the picture. */
  const brightness = () =>
    new Promise((done) =>
      requestAnimationFrame(() => {
        context.drawImage(document.querySelector('#view'), 0, 0, 64, 36);
        const pixels = context.getImageData(0, 26, 64, 8).data;
        let sum = 0;
        for (let i = 0; i < pixels.length; i += 4) sum += pixels[i] + pixels[i + 1] + pixels[i + 2];
        done((sum / pixels.length) * (4 / 3));
      }),
    );
  const at = async (hours) => {
    pilot.setTimeOfDay(hours, true);
    await wait(300);
    return brightness();
  };
  const day = await at(13);
  const evening = await at(20);
  const night = await at(0);
  const values = [day, evening, night].map((value) => value.toFixed(0)).join(', ');
  check('day, evening and night get darker', day > evening && evening > night, values);
  const before = pilot.info.memory.textures;
  for (let i = 0; i < 48; i++) {
    pilot.setTimeOfDay(i / 2, true);
    await new Promise((done) => requestAnimationFrame(done));
  }
  check(
    'no new textures',
    pilot.info.memory.textures <= before + 2,
    `${before}, ${pilot.info.memory.textures}`,
  );
}
