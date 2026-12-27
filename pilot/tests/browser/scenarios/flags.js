/**
 * @file The flags near the visitor move in the wind.
 */
export default async function ({ pilot, wait, check }) {
  pilot.standAt(-222, -283, 340, 14);
  const cloths = [];
  pilot.scene.traverse((object) => {
    const position = object.isMesh && object.geometry.attributes.position;
    if (position && position.count == 161) cloths.push(position);
  });
  const corners = () => cloths.map((cloth) => cloth.getZ(157).toFixed(3));
  const before = corners();
  await wait(1200);
  const after = corners();
  const moving = after.filter((value, i) => value != before[i]).length;
  check('flags are hoisted', cloths.length > 0, cloths.length);
  check('flags move', moving > 0, moving);
}
